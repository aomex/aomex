import { middleware, rule } from '@aomex/common';
import { describe, expect, test, vi } from 'vitest';
import supertest from 'supertest';
import { formatError, response, WebSseResponseMiddleware } from '../../src';
import { createTestWebLogger, TestWebApp } from '../../src/testing';

describe('SSE 运行时校验', () => {
  test('合法事件写出，并剥掉 data 上未声明的键', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {
            ready: { ok: rule.boolean(), message: rule.string().optional() },
          },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({
            event: 'ready',
            data: { ok: true, extra: 'drop' },
          } as any);
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('event: ready');
    expect(res.text).toContain('data: {"ok":true}');
    expect(res.text).not.toContain('extra');
  });

  test('深度嵌套的 data 也会剥掉多余字段', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {
            ready: {
              user: {
                profile: {
                  name: rule.string(),
                  tags: rule.array({ id: rule.int() }),
                },
              },
            },
          },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({
            event: 'ready',
            data: {
              extra: true,
              user: {
                leak: 1,
                profile: {
                  name: 'neo',
                  secret: 'x',
                  tags: [{ id: 1, extra: true }],
                },
              },
            },
          } as any);
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain(
      'data: {"user":{"profile":{"name":"neo","tags":[{"id":1}]}}}',
    );
    expect(res.text).not.toContain('extra');
    expect(res.text).not.toContain('secret');
    expect(res.text).not.toContain('leak');
  });

  test('message 默认事件可省略 event', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'text/event-stream',
          emit: { message: rule.string() },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ data: 'plain' });
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('data: plain');
    expect(res.text).not.toContain('event:');
  });

  test('同一 emit 表可声明多个事件', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {
            ready: { ok: rule.boolean() },
            tick: { n: rule.number() },
          },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'ready', data: { ok: true } });
          await sse.emit({ event: 'tick', data: { n: 2 } });
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('data: {"ok":true}');
    expect(res.text).toContain('data: {"n":2}');
  });

  test('transform 后的 data 写入流', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {
            ready: rule.string().transform((value) => value.toUpperCase()),
          },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'ready', data: 'ok' });
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('data: OK');
  });

  test('异步 refine 通过后才写出', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {
            ready: rule.boolean().refine(async (value) => {
              await Promise.resolve();
              return value === true;
            }),
          },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'ready', data: true });
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('data: true');
  });

  test('校验失败不写出该事件并关闭连接', async () => {
    const logger = createTestWebLogger();
    const spy = vi.spyOn(logger, 'error');
    const app = new TestWebApp({
      logger,
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'ready', data: { ok: true } });
          await expect(
            sse.emit({ event: 'ready', data: { ok: 'bad' } } as any),
          ).rejects.toMatchObject({ statusCode: 500 });
          await sse.emit({ event: 'ready', data: { ok: true } });
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.type).toMatch(/event-stream/);
    expect(res.text).toContain('data: {"ok":true}');
    expect(res.text).not.toContain('bad');
    expect(res.text.match(/data: \{"ok":true\}/g)?.length).toBe(1);
    expect(spy).toHaveBeenCalled();
  });

  test('未声明的 event 关闭连接', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await expect(
            sse.emit({ event: 'ping', data: { ok: true } } as any),
          ).rejects.toMatchObject({ statusCode: 500 });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).not.toContain('ping');
    expect(res.text).not.toContain('ok');
  });

  test('未声明 message 时省略 event 视为非法', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await expect(sse.emit({ data: { ok: true } } as any)).rejects.toMatchObject({
            statusCode: 500,
          });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).not.toContain('data:');
  });

  test('response.sse 同样走校验', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.response.sse({ heartbeat: false });
          await expect(
            sse.emit({ event: 'ready', data: { ok: 1 } } as any),
          ).rejects.toMatchObject({ statusCode: 500 });
        }),
      ],
    });

    await supertest(app.listen()).get('/').expect(200);
  });

  test('emit: {} 时任何事件都校验失败并关闭连接', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {},
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          const pending = sse.emit({
            event: 'anything',
            data: { loose: true },
          } as any);
          pending satisfies Promise<void>;
          await expect(pending).rejects.toMatchObject({ statusCode: 500 });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).not.toContain('anything');
    expect(res.text).not.toContain('loose');
  });

  test('emit: {} 时省略 event 的默认 message 也不能写出', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {},
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.response.sse({ heartbeat: false });
          await expect(sse.emit({ data: 'plain' } as any)).rejects.toMatchObject({
            statusCode: 500,
          });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).not.toContain('plain');
  });

  test('emit: {} 时 stream 也不能写出', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {},
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await expect(
            sse.stream(async (push) => {
              await push({ event: 'tick', data: { n: 1 } } as any);
            }),
          ).rejects.toMatchObject({ statusCode: 500 });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).not.toContain('tick');
  });

  test('内部中间件省略 emit 时运行时不校验', async () => {
    const app = new TestWebApp({
      mount: [
        new WebSseResponseMiddleware({
          statusCode: 200,
          contentType: 'text/event-stream',
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'anything', data: { loose: true } });
          sse.close();
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('event: anything');
    expect(res.text).toContain('data: {"loose":true}');
  });

  test('stream 在声明 emit 时校验', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { tick: { n: rule.number() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.stream(async (push) => {
            await push({ event: 'tick', data: { n: 1 } });
            await push({ event: 'tick', data: { n: 2 } });
          });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('data: {"n":1}');
    expect(res.text).toContain('data: {"n":2}');
  });

  test('stream 中校验失败会中断并关闭', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { tick: { n: rule.number() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await expect(
            sse.stream(async (push) => {
              await push({ event: 'tick', data: { n: 1 } });
              await push({ event: 'tick', data: { n: 'x' } } as any);
              await push({ event: 'tick', data: { n: 2 } });
            }),
          ).rejects.toMatchObject({ statusCode: 500 });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).toContain('data: {"n":1}');
    expect(res.text).not.toContain('data: {"n":2}');
  });

  test('校验等待期间 close 后不再写出', async () => {
    let release!: () => void;
    const blocked = new Promise<void>((resolve) => {
      release = resolve;
    });
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: {
            ready: rule.boolean().refine(async () => {
              await blocked;
              return true;
            }),
          },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          const pending = sse.emit({ event: 'ready', data: true });
          sse.close();
          release();
          await pending;
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).not.toContain('data: true');
  });

  test('已关闭后再 emit 直接返回', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          sse.close();
          await sse.emit({ event: 'ready', data: { ok: true } });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/').expect(200);
    expect(res.text).not.toContain('ready');
  });

  test('close 之后 handler 再抛错，onError 不再 end', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'ready', data: { ok: true } });
          sse.close();
          throw new Error('after close');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('data: {"ok":true}');
    expect(res.text).not.toContain('after close');
  });

  test('成功 emit 后 handler 抛错不会把流改写成 JSON 500', async () => {
    const app = new TestWebApp({
      mount: [
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'ready', data: { ok: true } });
          throw new Error('after emit');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.type).toMatch(/event-stream/);
    expect(res.text).toContain('data: {"ok":true}');
    expect(res.text).not.toContain('after emit');
    expect(res.text).not.toContain('Internal Server Error');
  });

  test('校验失败时 formatError 不能改写已发出的 SSE 头', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            message: formatError.slot(rule.string(), () => 'fail'),
          },
        }),
        response({
          statusCode: 200,
          contentType: 'sse',
          emit: { ready: { ok: rule.boolean() } },
        }),
        middleware.web(async (ctx) => {
          const sse = ctx.sse({ heartbeat: false });
          await sse.emit({ event: 'ready', data: { ok: 'bad' } } as any);
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.type).toMatch(/event-stream/);
    expect(res.body).not.toEqual({ message: 'fail' });
    expect(res.text).not.toContain('bad');
  });
});
