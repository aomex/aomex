import { describe, expect, test } from 'vitest';
import { OpenAPI, compose, rule, schema } from '@aomex/common';
import { routers, Router, X_SKIP_ENVELOPE } from '@aomex/web';
import { TestWebApp } from '../../web/src/testing';
import { mockServer } from '../../web/test/fixture/mock-server';
import supertest from 'supertest';
import { message } from '../src';
import { withWeb } from '../src/web';

const ns = {
  nested: {
    demo: {
      nested: {
        User: {
          fields: {
            id: { type: 'string', id: 1 },
            name: { type: 'string', id: 2 },
          },
        },
      },
    },
  },
};

interface User {
  id?: string;
  name?: string;
}

describe('withWeb', () => {
  test('解码 body 到 ctx.protobuf', async () => {
    const User = withWeb(message<User>(ns, 'demo.User'));
    const buf = User.encode({ id: '9', name: 'bob' });
    const router = new Router();
    router.post('/u', {
      mount: [User.web()],
      action: (ctx) => {
        ctx.send(ctx.protobuf);
      },
    });

    const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
    const res = await agent
      .post('/u')
      .set('content-type', 'application/protobuf')
      .send(buf)
      .expect(200);

    expect(res.body).toEqual({ id: '9', name: 'bob' });
  });

  test('错误 Content-Type → 415', async () => {
    const User = withWeb(message<User>(ns, 'demo.User'));
    const router = new Router();
    router.post('/u', {
      mount: [User.web()],
      action: (ctx) => ctx.send(ctx.protobuf),
    });
    const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
    await agent.post('/u').set('content-type', 'application/json').send('{}').expect(415);
  });

  test('send(encode(...)) 时中间件自动补 Content-Type', async () => {
    const User = withWeb(message<User>(ns, 'demo.User'));
    const reqBuf = User.encode({ id: '9', name: 'bob' });
    const router = new Router();
    router.post('/u', {
      mount: [User.web()],
      action: (ctx) => {
        ctx.send(User.encode({ id: ctx.protobuf.id, name: 'alice' }));
      },
    });

    const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
    const res = await agent
      .post('/u')
      .set('content-type', 'application/protobuf')
      .send(reqBuf)
      .buffer(true)
      .parse((response, cb) => {
        const chunks: Buffer[] = [];
        response.on('data', (chunk: Buffer) => chunks.push(chunk));
        response.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200)
      .expect('content-type', /application\/protobuf/);

    expect(await User.decode(res.body as Buffer)).toEqual({ id: '9', name: 'alice' });
  });

  test('schema 校验失败 → 400', async () => {
    const User = withWeb(
      message(ns, 'demo.User', schema({ id: rule.string(), name: rule.string() })),
    );
    const router = new Router();
    router.post('/u', {
      mount: [User.web()],
      action: (ctx) => ctx.send(ctx.protobuf),
    });
    const agent = supertest(new TestWebApp({ mount: [routers([router])] }).listen());
    // 空 protobuf 报文 → 默认空串，rule.string() 拒绝
    await agent
      .post('/u')
      .set('content-type', 'application/protobuf')
      .send(Buffer.alloc(0))
      .expect(400);
  });

  test('response() 自动 skipEnvelope 并声明 protobuf', async () => {
    const User = withWeb(message<User>(ns, 'demo.User'));
    const mw = User.response({ statusCode: 200 });

    const { ctx, res } = await mockServer((agent) => agent.get('/'));
    await compose([mw])(ctx, async () => {});
    expect([...ctx.response['skipEnvelopeStatuses']]).toEqual([200]);
    res.flush();

    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: { '/': { get: { responses: {} } } },
    };
    const methodItem = doc.paths['/']!.get!;
    mw['openapi']().onMethod?.(methodItem, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });

    expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([200]);
    expect(methodItem.responses?.[200]).toMatchObject({
      description: 'demo.User',
      content: {
        'application/protobuf': {
          schema: { type: 'string', format: 'byte' },
        },
      },
    });
  });
});
