import { TestWebApp } from '../../web/src/testing';
import { middleware, OpenAPI, rule } from '@aomex/common';
import { expect, test, vitest } from 'vitest';
import { formatError, response } from '@aomex/web';
import { Auth, AuthError } from '../src';
import { MockStrategy } from './mocks/mock-strategy';
import supertest from 'supertest';

const blankDoc = (): OpenAPI.Document => ({
  openapi: '',
  info: { title: '', version: '' },
  paths: { '/': { get: { responses: {} } } },
});

const optsFor = (doc: OpenAPI.Document) => ({
  document: doc,
  pathName: '/',
  pathItem: doc.paths['/']!,
  methodName: 'get' as const,
});
test('返回策略实例', () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  expect(auth.strategy('mock')).toBe(strategy);
  // @ts-expect-error
  expect(auth.strategy('xx')).toBeUndefined();
});

test('认证返回对象', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => {
    return { foo: 'bar' };
  });
  const app = new TestWebApp({
    mount: [
      auth.authenticate('mock'),
      middleware.web((ctx) => {
        // @ts-expect-error
        ctx.send(ctx.auth.mock);
      }),
    ],
  });

  await supertest(app.listen())
    .get('/')
    .expect(200, JSON.stringify({ foo: 'bar' }));
});

test('认证返回字符串', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });

  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => {
    return 'foo-bar';
  });
  const app = new TestWebApp({
    mount: [
      auth.authenticate('mock'),
      middleware.web((ctx) => {
        // @ts-expect-error
        ctx.send(ctx.auth.mock);
      }),
    ],
  });

  await supertest(app.listen()).get('/').expect(200, 'foo-bar');
});

test('认证返回false', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => false);
  const app = new TestWebApp({
    mount: [auth.authenticate('mock')],
  });

  await supertest(app.listen()).get('/').expect(401);
});

test('认证抛出异常', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  vitest
    .spyOn(strategy, 'authenticate')
    .mockImplementationOnce(() => {
      throw new Error('abcde');
    })
    .mockImplementationOnce(() => {
      throw new AuthError('abcde');
    })
    // @ts-expect-error
    .mockImplementationOnce(() => {
      return new AuthError('ijk');
    });
  const app = new TestWebApp({
    mount: [auth.authenticate('mock')],
  });

  await supertest(app.listen()).get('/').expect(500);
  await supertest(app.listen()).get('/').expect(401, 'abcde');
  await supertest(app.listen()).get('/').expect(401, 'ijk');
});

test('授权返回true', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => {
    return 'foo-bar';
  });
  vitest.spyOn(strategy, 'authorize').mockImplementation(() => true);
  const app = new TestWebApp({
    mount: [
      auth.authenticate('mock'),
      middleware.web((ctx) => {
        ctx.send('passed');
      }),
    ],
  });

  await supertest(app.listen()).get('/').expect('passed');
});

test('授权返回false', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => {
    return 'foo-bar';
  });
  vitest.spyOn(strategy, 'authorize').mockImplementation(() => false);
  const app = new TestWebApp({
    mount: [
      auth.authenticate('mock'),
      auth.authorize('mock'),
      middleware.web((ctx) => {
        ctx.send('passed');
      }),
    ],
  });

  await supertest(app.listen()).get('/').expect(403);
});

test('授权抛出异常', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => {
    return 'foo-bar';
  });
  vitest
    .spyOn(strategy, 'authorize')
    .mockImplementationOnce(() => {
      throw new Error('abcde');
    })
    .mockImplementationOnce(() => {
      throw new AuthError('abcde');
    })
    // @ts-expect-error
    .mockImplementationOnce(() => {
      return new AuthError('ijk');
    });
  const app = new TestWebApp({
    mount: [auth.authenticate('mock'), auth.authorize('mock')],
  });

  await supertest(app.listen()).get('/').expect(500);
  await supertest(app.listen()).get('/').expect(403, 'abcde');
  await supertest(app.listen()).get('/').expect(403, 'ijk');
});

test('认证加授权返回200', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  const md = auth.authenticate('mock');
  expect(md.authorize()).toBe(md);
  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => {
    return 'foo-bar';
  });
  // @ts-expect-error
  vitest.spyOn(auth, 'internalAuthorize').mockImplementation(async () => true);

  const app = new TestWebApp({
    mount: [
      md.authorize(),
      middleware.web((ctx) => {
        ctx.send('passed');
      }),
    ],
  });
  await supertest(app.listen()).get('/').expect(200, 'passed');
});

test('认证加授权返回403', async () => {
  const strategy = new MockStrategy();
  const auth = new Auth({ strategies: { mock: strategy } });
  const md = auth.authenticate('mock');
  expect(md.authorize()).toBe(md);
  // @ts-expect-error
  vitest.spyOn(strategy, 'authenticate').mockImplementation(() => {
    return 'foo-bar';
  });
  vitest
    .spyOn(auth, 'internalAuthorize')
    .mockImplementation(async (ctx) => void ctx.throw(403));

  const app = new TestWebApp({
    mount: [
      md.authorize(),
      middleware.web((ctx) => {
        ctx.send('passed');
      }),
    ],
  });
  await supertest(app.listen()).get('/').expect(403);
});

test('文档：authenticate 在 onMethod 挂 401', () => {
  const doc = blankDoc();
  const md = new Auth({
    strategies: { mock: new MockStrategy() },
  }).authenticate('mock');
  const openapi = md['openapi']();
  openapi.onMethod?.(doc.paths['/']!.get!, optsFor(doc));

  expect(doc.paths['/']!.get!.responses).toEqual({
    '401': { description: 'Unauthorized' },
  });
});

test('文档：有 formatError 时 401 借用错误壳', () => {
  const doc = blankDoc();
  const methodItem = doc.paths['/']!.get!;
  const opts = optsFor(doc);
  const err = formatError({
    content: { code: rule.string(), message: rule.string() },
    handler(e) {
      return { code: e.code ?? 'HTTP_ERROR', message: e.message };
    },
  });
  const md = new Auth({
    strategies: { mock: new MockStrategy() },
  }).authenticate('mock');

  err['openapi']().onMethod?.(methodItem, opts);
  md['openapi']().onMethod?.(methodItem, opts);
  err['openapi']().postMethod?.(methodItem, opts);

  expect(methodItem.responses['401']).toMatchObject({
    description: 'Unauthorized',
    content: {
      'application/json': {
        schema: {
          properties: {
            code: { type: 'string' },
            message: { type: 'string' },
          },
        },
      },
    },
  });
});

test('文档：用户已声明 401 时不覆盖', () => {
  const doc = blankDoc();
  const methodItem = doc.paths['/']!.get!;
  const opts = optsFor(doc);
  const res401 = response({
    statusCode: 401,
    description: '请先登录',
    content: { tip: rule.string() },
  });
  const md = new Auth({
    strategies: { mock: new MockStrategy() },
  }).authenticate('mock');

  res401['openapi']().onMethod?.(methodItem, opts);
  md['openapi']().onMethod?.(methodItem, opts);

  expect(methodItem.responses['401']).toMatchObject({
    description: '请先登录',
    content: {
      'application/json': {
        schema: {
          properties: { tip: { type: 'string' } },
        },
      },
    },
  });
});

test('文档：authenticate().authorize() 同时挂 401 与 403', () => {
  const doc = blankDoc();
  const md = new Auth({
    strategies: { mock: new MockStrategy() },
  })
    .authenticate('mock')
    .authorize();
  md['openapi']().onMethod?.(doc.paths['/']!.get!, optsFor(doc));

  expect(doc.paths['/']!.get!.responses).toEqual({
    '401': { description: 'Unauthorized' },
    '403': { description: 'Forbidden' },
  });
});

test('文档：独立 authorize 只挂 403', () => {
  const doc = blankDoc();
  const md = new Auth({
    strategies: { mock: new MockStrategy() },
  }).authorize('mock');
  md['openapi']().onMethod?.(doc.paths['/']!.get!, optsFor(doc));

  expect(doc.paths['/']!.get!.responses).toEqual({
    '403': { description: 'Forbidden' },
  });
});
