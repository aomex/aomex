import { middleware, OpenAPI, rule } from '@aomex/common';
import { describe, expect, test } from 'vitest';
import supertest from 'supertest';
import {
  HttpError,
  X_RESPONSE_FORMAT_DEFAULT,
  X_RESPONSE_FORMAT_UNDO,
  formatError,
  peekResponseFormat,
  responseFormatKey,
} from '../../src';
import { TestWebApp } from '../../src/testing';

const codeSlot = formatError.slot(rule.string(), (err) => err.code ?? 'HTTP_ERROR');

describe('formatError', () => {
  test('内侧格式优先于外侧', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            scope: formatError.slot(rule.string(), () => 'outer'),
          },
        }),
        formatError({
          content: {
            scope: formatError.slot(rule.string(), () => 'inner'),
            code: formatError.code,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, { code: 'MOD_ERR' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ scope: 'inner', code: 'MOD_ERR' });
  });

  test('挂在 mount 最外层即全局格式', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            scope: formatError.slot(rule.string(), () => 'global'),
            code: formatError.code,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(403, { code: 'DENIED' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ scope: 'global', code: 'DENIED' });
  });

  test('不同模块可挂不同格式', async () => {
    const admin = new TestWebApp({
      mount: [
        formatError({
          content: {
            api: formatError.slot(rule.string(), () => 'admin'),
            code: formatError.code,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(401, { code: 'ADMIN_AUTH' });
        }),
      ],
    });
    const pub = new TestWebApp({
      mount: [
        formatError({
          content: {
            api: formatError.slot(rule.string(), () => 'public'),
            error: formatError.code,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(401, { code: 'PUBLIC_AUTH' });
        }),
      ],
    });

    const adminRes = await supertest(admin.listen()).get('/');
    const pubRes = await supertest(pub.listen()).get('/');
    expect(adminRes.body).toEqual({ api: 'admin', code: 'ADMIN_AUTH' });
    expect(pubRes.body).toEqual({ api: 'public', error: 'PUBLIC_AUTH' });
  });

  test('写完响应后仍上抛，外侧中间件能 catch', async () => {
    let outerSawError = false;
    const app = new TestWebApp({
      mount: [
        middleware.web(async (_ctx, next) => {
          try {
            await next();
          } catch (e) {
            outerSawError = true;
            const err = e as { headers?: Record<string, string> };
            err.headers = { ...err.headers, 'x-outer': '1' };
            throw e;
          }
        }),
        formatError({
          content: { code: formatError.code },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, { code: 'BUBBLE' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(outerSawError).toBe(true);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ code: 'BUBBLE' });
    expect(res.headers['x-outer']).toBe('1');
  });

  test('未挂 formatError 时走默认纯文本', async () => {
    const app = new TestWebApp({
      mount: [
        middleware.web((ctx) => {
          ctx.throw(400, 'bad request detail');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.type).toMatch(/text/);
    expect(res.text).toBe('bad request detail');
  });

  test('statusCodes 只处理列表内状态', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          statusCodes: [400],
          content: {
            handled: formatError.slot(rule.boolean(), () => true),
            code: formatError.code,
          },
        }),
        middleware.web((ctx) => {
          if (ctx.request.query['t'] === '403') {
            ctx.throw(403, { code: 'NO' });
          }
          ctx.throw(400, { code: 'YES' });
        }),
      ],
    });

    const hit = await supertest(app.listen()).get('/').query({ t: '400' });
    expect(hit.status).toBe(400);
    expect(hit.body).toEqual({ handled: true, code: 'YES' });

    const miss = await supertest(app.listen()).get('/').query({ t: '403' });
    expect(miss.status).toBe(403);
    expect(miss.type).toMatch(/text/);
    expect(miss.body).not.toEqual(expect.objectContaining({ handled: true }));
  });

  test('嵌套 statusCodes：内侧 400、外侧 500 互不抢', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          statusCodes: [500],
          content: {
            scope: formatError.slot(rule.string(), () => 'outer'),
            code: formatError.code,
          },
        }),
        formatError({
          statusCodes: [400],
          content: {
            scope: formatError.slot(rule.string(), () => 'inner'),
            code: formatError.code,
          },
        }),
        middleware.web((ctx) => {
          if (ctx.request.query['t'] === '500') {
            ctx.throw(500, { code: 'SVR' });
          }
          ctx.throw(400, { code: 'CLI' });
        }),
      ],
    });

    const cli = await supertest(app.listen()).get('/').query({ t: '400' });
    expect(cli.status).toBe(400);
    expect(cli.body).toEqual({ scope: 'inner', code: 'CLI' });

    const svr = await supertest(app.listen()).get('/').query({ t: '500' });
    expect(svr.status).toBe(500);
    expect(svr.body).toEqual({ scope: 'outer', code: 'SVR' });
  });

  test('内侧已格式化后外侧 formatError 因 _errorHandled 直接上抛', async () => {
    let outerSlotCalled = false;
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            scope: formatError.slot(rule.string(), () => {
              outerSlotCalled = true;
              return 'outer';
            }),
            code: formatError.code,
          },
        }),
        formatError({
          content: {
            scope: formatError.slot(rule.string(), () => 'inner'),
            code: formatError.code,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, { code: 'HANDLED' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(outerSlotCalled).toBe(false);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ scope: 'inner', code: 'HANDLED' });
  });

  test('err.headers 写入响应', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: { code: formatError.code },
        }),
        middleware.web((ctx) => {
          ctx.throw(429, {
            code: 'RATE',
            headers: { 'retry-after': '30', 'x-limit': 100 },
          });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ code: 'RATE' });
    expect(res.headers['retry-after']).toBe('30');
    expect(res.headers['x-limit']).toBe('100');
  });

  test('err.headers 中 Set-Cookie 数组写入响应', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: { code: formatError.code },
        }),
        middleware.web((ctx) => {
          ctx.throw(403, {
            code: 'CSRF',
            headers: {
              'Set-Cookie': ['csrfToken=abc; Path=/', 'sid=1; Path=/; HttpOnly'],
            },
          });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ code: 'CSRF' });
    expect(res.headers['set-cookie']).toEqual([
      'csrfToken=abc; Path=/',
      'sid=1; Path=/; HttpOnly',
    ]);
  });

  test('未知状态码且未 expose 时 message 回退为 Error', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: { message: formatError.message },
        }),
        middleware.web((ctx) => {
          try {
            ctx.throw(400, 'secret', { expose: false });
          } catch (e) {
            const err = e as HttpError;
            (err as { statusCode: number }).statusCode = 599;
            throw err;
          }
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.body).toEqual({ message: 'Error' });
  });

  test('message 按 expose 净化', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            message: formatError.message,
            expose: formatError.expose,
          },
        }),
        middleware.web((ctx) => {
          if (ctx.request.query['t'] === 'expose') {
            ctx.throw(500, 'secret detail', { expose: true, code: 'X' });
          }
          ctx.throw(500, 'secret detail', { code: 'X' });
        }),
      ],
    });

    const hidden = await supertest(app.listen()).get('/');
    expect(hidden.status).toBe(500);
    expect(hidden.body).toEqual({
      message: 'Internal Server Error',
      expose: false,
    });

    const shown = await supertest(app.listen()).get('/').query({ t: 'expose' });
    expect(shown.status).toBe(500);
    expect(shown.body).toEqual({ message: 'secret detail', expose: true });
  });

  test('raw 为完整 HttpError，message 已净化', async () => {
    let rawMessage = '';
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            message: formatError.slot(rule.string(), (err) => {
              rawMessage = err.raw.message;
              return err.message;
            }),
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(500, 'secret detail');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(rawMessage).toBe('secret detail');
    expect(res.body).toEqual({ message: 'Internal Server Error' });
  });

  test('slot 可读取 ctx', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            path: formatError.slot(rule.string(), (_err, ctx) => ctx.request.pathname),
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/err-path');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ path: '/err-path' });
  });

  test('内置槽写出 statusCode', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            statusCode: formatError.statusCode,
            message: formatError.message,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(404, 'missing');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ statusCode: 404, message: 'missing' });
  });

  test('嵌套对象声明树', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            error: {
              code: codeSlot,
              message: formatError.message,
            },
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad', { code: 'BAD' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: { code: 'BAD', message: 'bad' } });
  });

  test('slot 抛错时外侧 formatError 能接手 500', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          statusCodes: [500],
          content: {
            scope: formatError.slot(rule.string(), () => 'outer'),
          },
        }),
        formatError({
          statusCodes: [400],
          content: {
            message: formatError.slot(rule.string(), () => {
              throw new Error('slot failed');
            }),
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ scope: 'outer' });
  });

  test('async slot 返回对齐的字段', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            code: formatError.slot(rule.string(), async (err) => {
              await Promise.resolve();
              return err.code ?? 'X';
            }),
            message: formatError.message,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad', { code: 'BAD' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ code: 'BAD', message: 'bad' });
  });

  test('根节点可以是 string / array 槽', async () => {
    const textApp = new TestWebApp({
      mount: [
        formatError({
          content: formatError.slot(rule.string(), (err) => err.message),
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'plain-err');
        }),
      ],
    });
    const arrApp = new TestWebApp({
      mount: [
        formatError({
          content: formatError.slot(rule.array(rule.string()), (err) => [
            err.code ?? 'X',
            err.message,
          ]),
        }),
        middleware.web((ctx) => {
          ctx.throw(422, 'nope', { code: 'INVALID' });
        }),
      ],
    });

    const text = await supertest(textApp.listen()).get('/');
    expect(text.status).toBe(400);
    expect(text.text).toBe('plain-err');

    const arr = await supertest(arrApp.listen()).get('/');
    expect(arr.status).toBe(422);
    expect(arr.body).toEqual(['INVALID', 'nope']);
  });

  test('根节点 statusCode 写成 text，不改 HTTP 状态', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: formatError.statusCode,
        }),
        middleware.web((ctx) => {
          ctx.throw(404, 'missing');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(404);
    expect(res.type).toMatch(/text\/plain/);
    expect(res.text).toBe('404');
  });

  test('根节点数字槽写成 text，不把数字当成状态码', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: formatError.slot(rule.int(), () => 1),
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.type).toMatch(/text\/plain/);
    expect(res.text).toBe('1');
  });

  test('根节点 expose 写成 text/plain', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: formatError.expose,
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.type).toMatch(/text\/plain/);
    expect(res.text).toBe('true');
  });

  test('根节点 code 有值时写成 text', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: formatError.code,
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad', { code: 'BAD' });
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.type).toMatch(/text\/plain/);
    expect(res.text).toBe('BAD');
  });

  test('根节点 code 未设置时写出空 body，状态码保持错误码', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: formatError.code,
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.type).toMatch(/text\/plain/);
    expect(res.text).toBe('');
  });

  test('对象里未设置的 code 从 JSON 省略', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            code: formatError.code,
            message: formatError.message,
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: 'bad' });
    expect(res.body).not.toHaveProperty('code');
  });
});

describe('formatError openapi', () => {
  test('省略 statusCodes 时只挂 default 约定键，不写 responses', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };

    const md = formatError({
      content: {
        code: formatError.code,
        message: formatError.message,
      },
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get' as const,
    };
    md['openapi']().onMethod?.(methodItem, opts);
    const ext = methodItem as Record<string, unknown>;
    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toMatchObject({
      description: '',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
            required: ['message'],
          },
        },
      },
    });
    expect(methodItem.responses).toEqual({});
    expect(methodItem.responses['default']).toBeUndefined();
    expect(methodItem.responses['4XX']).toBeUndefined();
    expect(methodItem.responses['5XX']).toBeUndefined();
    md['openapi']().postMethod?.(methodItem, opts);
    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toBeUndefined();
    expect(methodItem.responses).toEqual({});
  });

  test('嵌套 formatError：内层 postMethod 把约定键还给外层', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };
    const methodItem = doc.paths['/']!.get!;
    const opts = {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get' as const,
    };
    const outer = formatError({
      description: 'outer',
      content: { scope: formatError.slot(rule.string(), () => 'outer') },
    });
    const inner = formatError({
      description: 'inner',
      content: { scope: formatError.slot(rule.string(), () => 'inner') },
    });
    const ext = methodItem as Record<string, unknown>;

    outer['openapi']().onMethod?.(methodItem, opts);
    expect((ext[X_RESPONSE_FORMAT_DEFAULT] as OpenAPI.ResponseObject).description).toBe(
      'outer',
    );

    inner['openapi']().onMethod?.(methodItem, opts);
    expect((ext[X_RESPONSE_FORMAT_DEFAULT] as OpenAPI.ResponseObject).description).toBe(
      'inner',
    );
    expect(peekResponseFormat(methodItem, 401)?.description).toBe('inner');
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toHaveLength(2);

    inner['openapi']().postMethod?.(methodItem, opts);
    expect((ext[X_RESPONSE_FORMAT_DEFAULT] as OpenAPI.ResponseObject).description).toBe(
      'outer',
    );
    expect(peekResponseFormat(methodItem, 500)?.description).toBe('outer');
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toHaveLength(1);

    outer['openapi']().postMethod?.(methodItem, opts);
    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toBeUndefined();
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toBeUndefined();
  });

  test('嵌套 formatError：内层只挂精确码时不误删外层 default', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };
    const methodItem = doc.paths['/']!.get!;
    const opts = {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get' as const,
    };
    const outer = formatError({
      description: 'outer-default',
      content: { code: codeSlot },
    });
    const inner = formatError({
      statusCodes: [400],
      description: 'inner-400',
      content: { code: codeSlot },
    });
    const ext = methodItem as Record<string, unknown>;

    outer['openapi']().onMethod?.(methodItem, opts);
    inner['openapi']().onMethod?.(methodItem, opts);

    expect(peekResponseFormat(methodItem, 400)?.description).toBe('inner-400');
    expect(peekResponseFormat(methodItem, 401)?.description).toBe('outer-default');

    inner['openapi']().postMethod?.(methodItem, opts);
    expect(ext[responseFormatKey(400)]).toBeUndefined();
    expect((ext[X_RESPONSE_FORMAT_DEFAULT] as OpenAPI.ResponseObject).description).toBe(
      'outer-default',
    );
    expect(peekResponseFormat(methodItem, 400)?.description).toBe('outer-default');

    outer['openapi']().postMethod?.(methodItem, opts);
    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toBeUndefined();
  });

  test('嵌套 formatError：内层 statusCodes 为空时不偷弹外层 frame', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };
    const methodItem = doc.paths['/']!.get!;
    const opts = {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get' as const,
    };
    const outer = formatError({
      description: 'outer-default',
      content: { code: codeSlot },
    });
    const inner = formatError({
      statusCodes: [],
      content: { code: codeSlot },
    });
    const ext = methodItem as Record<string, unknown>;

    outer['openapi']().onMethod?.(methodItem, opts);
    inner['openapi']().onMethod?.(methodItem, opts);

    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toMatchObject({
      description: 'outer-default',
    });
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toHaveLength(2);

    inner['openapi']().postMethod?.(methodItem, opts);
    expect((ext[X_RESPONSE_FORMAT_DEFAULT] as OpenAPI.ResponseObject).description).toBe(
      'outer-default',
    );
    expect(peekResponseFormat(methodItem, 401)?.description).toBe('outer-default');
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toHaveLength(1);

    outer['openapi']().postMethod?.(methodItem, opts);
    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toBeUndefined();
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toBeUndefined();
  });

  test('statusCodes 为每个 code 挂约定键，不写 responses', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };

    const md = formatError({
      content: { code: codeSlot },
      statusCodes: [400, 404],
      description: '业务错误',
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get' as const,
    };
    md['openapi']().onMethod?.(methodItem, opts);
    const ext = methodItem as Record<string, unknown>;
    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toBeUndefined();
    expect(ext[responseFormatKey(400)]).toMatchObject({
      description: '业务错误',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: { code: { type: 'string' } },
            required: ['code'],
          },
        },
      },
    });
    expect(ext[responseFormatKey(404)]).toBeDefined();
    expect(methodItem.responses).toEqual({});
    md['openapi']().postMethod?.(methodItem, opts);
    expect(ext[responseFormatKey(400)]).toBeUndefined();
    expect(ext[responseFormatKey(404)]).toBeUndefined();
    expect(methodItem.responses).toEqual({});
  });

  test('contentType 推断与简写', () => {
    expect(
      formatError({
        content: formatError.slot(rule.string(), () => 'x'),
        contentType: 'json',
      })['getContentType'](),
    ).toBe('application/json');

    expect(
      formatError({
        content: { foo: formatError.slot(rule.string(), () => 'a') },
      })['getContentType'](),
    ).toBe('application/json');

    expect(
      formatError({
        content: formatError.slot(rule.array(rule.string()), () => ['a']),
      })['getContentType'](),
    ).toBe('application/json');

    expect(
      formatError({
        content: formatError.message,
      })['getContentType'](),
    ).toBe('text/plain');

    expect(
      formatError({
        content: formatError.slot(rule.number(), () => 1),
      })['getContentType'](),
    ).toBe('text/plain');

    expect(
      formatError({
        content: formatError.expose,
      })['getContentType'](),
    ).toBe('text/plain');

    expect(
      formatError({
        content: formatError.statusCode,
      })['getContentType'](),
    ).toBe('text/plain');

    expect(
      formatError({
        content: formatError.slot(rule.file(), () => null as never),
      })['getContentType'](),
    ).toBe('application/octet-stream');

    expect(
      formatError({
        content: formatError.slot(rule.string(), () => 'x'),
        contentType: 'application/*',
      })['getContentType'](),
    ).toBe('application/*');
  });

  test('内置 code 不进 required；仅 code 时省略 required', () => {
    const withMessage = formatError({
      content: {
        code: formatError.code,
        message: formatError.message,
      },
    })['resolveOpenApiNode']({
      code: formatError.code,
      message: formatError.message,
    });
    expect(withMessage).toEqual({
      type: 'object',
      properties: {
        code: { type: 'string' },
        message: { type: 'string' },
      },
      required: ['message'],
      additionalProperties: false,
    });

    const onlyCode = formatError({
      content: { code: formatError.code },
    })['resolveOpenApiNode']({ code: formatError.code });
    expect(onlyCode).toEqual({
      type: 'object',
      properties: {
        code: { type: 'string' },
      },
      additionalProperties: false,
    });
    expect(onlyCode).not.toHaveProperty('required');
  });

  test('嵌套对象里的内置 code 不进 required', () => {
    const schema = formatError({
      content: {
        error: {
          code: formatError.code,
          message: formatError.message,
        },
      },
    })['resolveOpenApiNode']({
      error: {
        code: formatError.code,
        message: formatError.message,
      },
    });
    expect(schema).toEqual({
      type: 'object',
      properties: {
        error: {
          type: 'object',
          properties: {
            code: { type: 'string' },
            message: { type: 'string' },
          },
          required: ['message'],
          additionalProperties: false,
        },
      },
      required: ['error'],
      additionalProperties: false,
    });
  });

  test('可选自定义槽不进 required', () => {
    const schema = formatError({
      content: {
        note: formatError.slot(rule.string().optional(), () => undefined),
        message: formatError.message,
      },
    })['resolveOpenApiNode']({
      note: formatError.slot(rule.string().optional(), () => undefined),
      message: formatError.message,
    });
    expect(schema).toMatchObject({
      type: 'object',
      required: ['message'],
    });
  });

  test('schema 无 type 时 contentType 为 */*', () => {
    expect(
      formatError({
        content: formatError.slot(rule.any(), () => 'x'),
      })['getContentType'](),
    ).toBe('*/*');
  });

  test('未先 onMethod 时 postMethod 直接返回', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };
    const md = formatError({
      content: { message: formatError.message },
    });
    md['openapi']().postMethod?.(doc.paths['/']!.get!, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });
    expect(doc.paths['/']!.get!.responses).toEqual({});
  });

  test('成功状态码不借用 formatError 约定键', () => {
    const methodItem = { responses: {} } as OpenAPI.OperationObject;
    expect(peekResponseFormat(methodItem, 200)).toBeUndefined();
  });

  test('statusCodes 为空数组时不挂约定键也不写 responses', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };

    const md = formatError({
      content: { code: codeSlot },
      statusCodes: [],
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get' as const,
    };
    const ext = methodItem as Record<string, unknown>;
    md['openapi']().onMethod?.(methodItem, opts);
    expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toBeUndefined();
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toHaveLength(1);
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toEqual([[]]);
    expect(methodItem.responses).toEqual({});
    md['openapi']().postMethod?.(methodItem, opts);
    expect(ext[X_RESPONSE_FORMAT_UNDO]).toBeUndefined();
  });

  test('允许带报头：约定键含 headers，responses 仍空', () => {
    const doc: OpenAPI.Document = {
      openapi: '',
      info: { title: '', version: '' },
      paths: {
        '/': { get: { responses: {} } },
      },
    };

    const md = formatError({
      content: { code: codeSlot },
      headers: {
        'x-error-id': rule.string(),
      },
    });
    const methodItem = doc.paths['/']!.get!;
    md['openapi']().onMethod?.(methodItem, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });
    const errorTemplate = {
      content: {
        'application/json': {
          example: undefined,
          schema: {
            additionalProperties: false,
            properties: {
              code: {
                type: 'string',
              },
            },
            required: ['code'],
            type: 'object',
          },
        },
      },
      description: '',
      headers: {
        'x-error-id': {
          required: true,
          schema: {
            type: 'string',
          },
        },
      },
    };
    expect((methodItem as Record<string, unknown>)[X_RESPONSE_FORMAT_DEFAULT]).toEqual(
      errorTemplate,
    );
    expect(methodItem.responses).toEqual({});
  });

  test('自定义槽剥掉深度嵌套的多余字段', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            detail: formatError.slot(
              {
                user: {
                  profile: {
                    name: rule.string(),
                    tags: rule.array({ id: rule.int() }),
                  },
                },
              },
              () =>
                ({
                  extra: true,
                  user: {
                    leak: 1,
                    profile: {
                      name: 'neo',
                      secret: 'x',
                      tags: [{ id: 1, extra: true }],
                    },
                  },
                }) as any,
            ),
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      detail: { user: { profile: { name: 'neo', tags: [{ id: 1 }] } } },
    });
  });

  test('错误体校验失败返回 500 且不暴露细节', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            message: formatError.slot(rule.string(), () => 1 as unknown as string),
          },
        }),
        middleware.web((ctx) => {
          ctx.throw(400, 'bad');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(500);
    expect(res.text).not.toMatch(/message/);
  });

  test('headers 已发送后不再改写错误响应', async () => {
    const app = new TestWebApp({
      mount: [
        formatError({
          content: {
            message: formatError.slot(rule.string(), () => 'fail'),
          },
        }),
        middleware.web((ctx) => {
          ctx.response.statusCode = 200;
          ctx.response.setHeader('Content-Type', 'text/event-stream');
          ctx.response.flushHeaders();
          ctx.response.write('data: ok\n\n');
          throw new Error('after headers');
        }),
      ],
    });

    const res = await supertest(app.listen()).get('/');
    expect(res.status).toBe(200);
    expect(res.type).toMatch(/event-stream/);
    expect(res.text).toContain('data: ok');
    expect(res.body).not.toEqual({ message: 'fail' });
  });
});
