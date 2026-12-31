import { Buffer } from 'node:buffer';
import { middleware, rule } from '@aomex/common';
import { describe, expect, test } from 'vitest';
import supertest from 'supertest';
import { formatError, response } from '../../src';
import { TestWebApp } from '../../src/testing';

describe('response 运行时校验', () => {
  test('剥离多余字段后写出', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { id: rule.int(), name: rule.string() },
        }),
        middleware.web((ctx) => {
          ctx.send({ id: 1, name: 'neo', password: 'secret' } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, name: 'neo' });
  });

  test('校验失败返回 500 且不暴露细节', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        middleware.web((ctx) => {
          ctx.send({ id: 'bad' } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(500);
    expect(res.type).toMatch(/text/);
    expect(res.text).not.toMatch(/id/);
    expect(res.text).not.toMatch(/bad/);
  });

  test('JSON 中的 Buffer / Date / bigint 按文档形态编码', async () => {
    const at = new Date('2020-01-02T03:04:05.000Z');
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: {
            bin: rule.buffer(),
            at: rule.date(),
            n: rule.bigint(),
          },
        }),
        middleware.web((ctx) => {
          ctx.send({ bin: Buffer.from('hi'), at, n: 9n } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      bin: Buffer.from('hi').toString('base64'),
      at: '2020-01-02T03:04:05.000Z',
      n: '9',
    });
  });

  test('空字符串可以响应', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { name: rule.string() },
        }),
        middleware.web((ctx) => {
          ctx.send({ name: '' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ name: '' });
  });

  test('未声明 content 时不校验', async () => {
    const app = new TestWebApp({
      mount: [
        response({ statusCode: 200 }),
        middleware.web((ctx) => {
          ctx.send(200);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
  });

  test('多状态码只校验命中的那份 content', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        response({
          statusCode: 201,
          content: { ok: rule.boolean() },
        }),
        middleware.web((ctx) => {
          if (ctx.request.query['created']) {
            ctx.send(201, { ok: true, extra: 1 } as any);
            return;
          }
          ctx.send({ id: 2, extra: 1 } as any);
        }),
      ],
    });

    const ok = await supertest(app.listen()).get('/');
    expect(ok.body).toEqual({ id: 2 });

    const created = await supertest(app.listen()).get('/?created=1');
    expect(created.status).toBe(201);
    expect(created.body).toEqual({ ok: true });
  });

  test('校验失败仍可被 formatError 格式化', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            message: formatError.slot(rule.string(), () => 'fail'),
          },
        }),
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        middleware.web((ctx) => {
          ctx.send({} as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ message: 'fail' });
  });

  test('直接赋 response.body 也会校验并剥离', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        middleware.web((ctx) => {
          ctx.response.body = { id: 4, extra: true } as any;
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 4 });
  });

  test('外层中间件在 next 之后能读到已校验的 body', async () => {
    let seen: unknown;
    const app = new TestWebApp({
      mount: [
        middleware.web(async (ctx, next) => {
          await next();
          seen = ctx.response.body;
        }),
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        middleware.web((ctx) => {
          ctx.send({ id: 5, extra: true } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(seen).toEqual({ id: 5 });
    expect(res.body).toEqual({ id: 5 });
  });

  test('顶层 Buffer 仍按二进制写出', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: rule.buffer(),
        }),
        middleware.web((ctx) => {
          ctx.send(Buffer.from('hi'));
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(Buffer.from(res.body).toString()).toBe('hi');
  });

  test('显式 send(200, body) 也会校验', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        middleware.web((ctx) => {
          ctx.send(200, { id: 3, extra: true } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 3 });
  });

  test('声明了 content 但未写入 body 时不因空响应变 500', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        middleware.web((ctx) => {
          ctx.send(200);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.status).not.toBe(500);
  });

  test('状态码与声明不一致时不按该份 content 校验', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { id: rule.int() },
        }),
        middleware.web((ctx) => {
          ctx.send(201, { id: 1, extra: true } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 1, extra: true });
  });

  test('嵌套数组、元组、组合器与附加字段也走严格校验', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: {
            rows: rule.array({ id: rule.int(), name: rule.string() }),
            pair: rule.tuple([rule.int(), rule.string()]),
            rest: rule.tuple([rule.string()]).rest(rule.int()),
            choice: rule.oneOf([rule.int(), rule.literal('x')]),
            bag: rule.object({ id: rule.int() }).additional({ value: rule.buffer() }),
          },
        }),
        middleware.web((ctx) => {
          ctx.send({
            rows: [{ id: 1, name: '', extra: true }],
            pair: [2, ''],
            rest: ['a', 3],
            choice: 'x',
            bag: { id: 4, blob: Buffer.from('a'), extra: 'nope' },
          } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      rows: [{ id: 1, name: '' }],
      pair: [2, ''],
      rest: ['a', 3],
      choice: 'x',
      bag: { id: 4, blob: Buffer.from('a').toString('base64') },
    });
  });

  test('深度嵌套对象与数组也会剥掉多余字段', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: {
            user: {
              profile: {
                name: rule.string(),
                tags: rule.array({ id: rule.int() }),
              },
            },
          },
        }),
        middleware.web((ctx) => {
          ctx.send({
            extra: true,
            user: {
              leak: 1,
              profile: {
                name: 'neo',
                secret: 'x',
                tags: [{ id: 1, extra: true }],
              },
            },
          } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      user: { profile: { name: 'neo', tags: [{ id: 1 }] } },
    });
  });

  test('JSON 中的 Uint8Array 按 Base64 写出', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          content: { bin: rule.uint8array() },
        }),
        middleware.web((ctx) => {
          ctx.send({ bin: new Uint8Array([1, 2]) } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ bin: Buffer.from([1, 2]).toString('base64') });
  });
});
