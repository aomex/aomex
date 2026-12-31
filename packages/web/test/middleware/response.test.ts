import { OpenAPI, compose, rule } from '@aomex/common';
import { describe, expect, test, vitest } from 'vitest';
import {
  X_RESPONSE_FORMAT_DEFAULT,
  X_SKIP_ENVELOPE,
  WebResponseMiddleware,
  WebSseResponseMiddleware,
  formatError,
  response,
  responseFormatKey,
} from '../../src';
import { mockServer } from '../fixture/mock-server';

test('包含next', async () => {
  const { ctx, res } = await mockServer((agent) =>
    agent.post('/').send({ tes1: 'a', test2: '1235' }),
  );

  const spy = vitest.fn();
  await compose([response({ statusCode: 200 })])(ctx, spy);
  expect(spy).toHaveBeenCalledOnce();
  res.flush();
});

test('skipEnvelope 运行时登记对应状态码', async () => {
  const { ctx, res } = await mockServer((agent) => agent.get('/'));

  await compose([
    response({
      statusCode: 200,
      content: rule.object({ id: rule.number() }),
      skipEnvelope: true,
    }),
    response({
      statusCode: 201,
      content: rule.object({ id: rule.number() }),
      skipEnvelope: true,
    }),
    response({ statusCode: 400 }),
  ])(ctx, async () => {});

  expect([...ctx.response['skipEnvelopeStatuses']].sort()).toEqual([200, 201]);
  expect(ctx.response.skipEnvelope).toBe(false);
  res.flush();
});

test('skipEnvelope 写入 OpenAPI 临时标记', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: { '/': { get: { responses: {} } } },
  };
  const methodItem = doc.paths['/']!.get!;
  const opts = {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get' as const,
  };

  response({
    statusCode: 200,
    content: { id: rule.number() },
    skipEnvelope: true,
  })
    ['openapi']()
    .onMethod?.(methodItem, opts);

  response({
    statusCode: 400,
    skipEnvelope: true,
  })
    ['openapi']()
    .onMethod?.(methodItem, opts);

  // 同状态码再次声明不重复追加
  response({
    statusCode: 200,
    content: { id: rule.number() },
    skipEnvelope: true,
  })
    ['openapi']()
    .onMethod?.(methodItem, opts);

  expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([200, 400]);
  expect(methodItem.responses['200']).toBeDefined();
  expect(methodItem.responses['400']).toBeDefined();
});

test('未开启 skipEnvelope 时不写临时标记', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: { '/': { get: { responses: {} } } },
  };
  const methodItem = doc.paths['/']!.get!;

  response({
    statusCode: 200,
    content: { id: rule.number() },
  })
    ['openapi']()
    .onMethod?.(methodItem, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });

  expect(methodItem).not.toHaveProperty(X_SKIP_ENVELOPE);
});

test('SSE 自动 skipEnvelope：运行时登记 200', async () => {
  const { ctx, res } = await mockServer((agent) => agent.get('/'));

  await compose([
    response({
      statusCode: 200,
      contentType: 'sse',
      emit: {},
    }),
  ])(ctx, async () => {});

  expect([...ctx.response['skipEnvelopeStatuses']]).toEqual([200]);
  res.flush();
});

test('SSE 自动 skipEnvelope：OpenAPI 写入临时标记', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: { '/': { get: { responses: {} } } },
  };
  const methodItem = doc.paths['/']!.get!;

  response({
    statusCode: 200,
    contentType: 'sse',
    emit: {},
  })
    ['openapi']()
    .onMethod?.(methodItem, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });

  expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([200]);
});

test('SSE 自动 skipEnvelope：运行时登记 200', async () => {
  const { ctx, res } = await mockServer((agent) => agent.get('/'));

  await compose([
    response({
      statusCode: 200,
      contentType: 'sse',
      emit: {},
    }),
  ])(ctx, async () => {});

  expect([...ctx.response['skipEnvelopeStatuses']]).toEqual([200]);
  res.flush();
});

test('SSE 自动 skipEnvelope：OpenAPI 写入临时标记', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: { '/': { get: { responses: {} } } },
  };
  const methodItem = doc.paths['/']!.get!;

  response({
    statusCode: 200,
    contentType: 'sse',
    emit: {},
  })
    ['openapi']()
    .onMethod?.(methodItem, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });

  expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([200]);
});

describe('content-type', () => {
  test('指定格式', () => {
    const res = response({ statusCode: 200, contentType: 'json' });
    expect(res['getContentType']()).toBe('application/json');
  });

  test('text/event-stream', () => {
    const res = response({
      statusCode: 200,
      contentType: 'text/event-stream',
      emit: {},
    });
    expect(res['getContentType']()).toBe('text/event-stream');
  });

  test('sse 简写归一为 text/event-stream', () => {
    const res = response({
      statusCode: 200,
      contentType: 'sse',
      emit: {},
    });
    expect(res['options'].contentType).toBe('text/event-stream');
    expect(res['getContentType']()).toBe('text/event-stream');
  });

  test('包含*号', () => {
    const res = response({ statusCode: 200, contentType: 'application/*' });
    expect(res['getContentType']()).toBe('application/*');
  });

  test('字符串', () => {
    const res = response({ statusCode: 200, content: rule.string() });
    expect(res['getContentType']()).toBe('text/plain');
  });

  test('数字', () => {
    const res = response({ statusCode: 200, content: rule.number() });
    expect(res['getContentType']()).toBe('text/plain');
  });

  test('布尔值', () => {
    const res = response({ statusCode: 200, content: rule.boolean() });
    expect(res['getContentType']()).toBe('text/plain');
  });

  test('文件', () => {
    const res = response({ statusCode: 200, content: rule.file() });
    expect(res['getContentType']()).toBe('application/octet-stream');
  });

  test('对象', () => {
    const res = response({ statusCode: 200, content: rule.object() });
    expect(res['getContentType']()).toBe('application/json');
  });

  test('数组', () => {
    const res = response({ statusCode: 200, content: rule.array() });
    expect(res['getContentType']()).toBe('application/json');
  });
});

test('文档', async () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = response({
    statusCode: 200,
    content: {
      foo: rule.string(),
      bar: rule.number().optional(),
      baz: rule.boolean(),
    },
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc).toMatchInlineSnapshot(`
    {
      "info": {
        "title": "",
        "version": "",
      },
      "openapi": "",
      "paths": {
        "/": {
          "get": {
            "responses": {
              "200": {
                "content": {
                  "application/json": {
                    "example": undefined,
                    "schema": {
                      "additionalProperties": false,
                      "properties": {
                        "bar": {
                          "type": "number",
                        },
                        "baz": {
                          "type": "boolean",
                        },
                        "foo": {
                          "type": "string",
                        },
                      },
                      "required": [
                        "foo",
                        "baz",
                      ],
                      "type": "object",
                    },
                  },
                },
                "description": "",
              },
            },
          },
        },
      },
    }
  `);
});

test('允许带报头', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = response({
    statusCode: 200,
    content: {
      foo: rule.string(),
    },
    headers: {
      'x-foo': rule.string(),
      'bar': rule.array(rule.string()),
    },
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc).toMatchInlineSnapshot(`
    {
      "info": {
        "title": "",
        "version": "",
      },
      "openapi": "",
      "paths": {
        "/": {
          "get": {
            "responses": {
              "200": {
                "content": {
                  "application/json": {
                    "example": undefined,
                    "schema": {
                      "additionalProperties": false,
                      "properties": {
                        "foo": {
                          "type": "string",
                        },
                      },
                      "required": [
                        "foo",
                      ],
                      "type": "object",
                    },
                  },
                },
                "description": "",
                "headers": {
                  "bar": {
                    "required": true,
                    "schema": {
                      "items": {
                        "type": "string",
                      },
                      "type": "array",
                    },
                  },
                  "x-foo": {
                    "required": true,
                    "schema": {
                      "type": "string",
                    },
                  },
                },
              },
            },
          },
        },
      },
    }
  `);
});

test('无 content 时从 x-response-format-default 借用', () => {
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

  const errMd = formatError({
    content: {
      code: formatError.slot(rule.string(), (err) => err.code ?? 'HTTP_ERROR'),
      message: formatError.message,
    },
  });
  const res400 = response({
    statusCode: 400,
    description: '参数错误',
  });
  const res200 = response({
    statusCode: 200,
    content: { id: rule.number() },
  });

  errMd['openapi']().onMethod?.(methodItem, opts);
  expect(
    (methodItem as Record<string, unknown>)[X_RESPONSE_FORMAT_DEFAULT],
  ).toBeDefined();

  res400['openapi']().onMethod?.(methodItem, opts);
  res200['openapi']().onMethod?.(methodItem, opts);
  errMd['openapi']().postMethod?.(methodItem, opts);

  expect(
    (methodItem as Record<string, unknown>)[X_RESPONSE_FORMAT_DEFAULT],
  ).toBeUndefined();
  expect(methodItem.responses['400']).toMatchInlineSnapshot(`
    {
      "content": {
        "application/json": {
          "example": undefined,
          "schema": {
            "additionalProperties": false,
            "properties": {
              "code": {
                "type": "string",
              },
              "message": {
                "type": "string",
              },
            },
            "required": [
              "code",
              "message",
            ],
            "type": "object",
          },
        },
      },
      "description": "参数错误",
    }
  `);
  const res200Doc = methodItem.responses['200'] as OpenAPI.ResponseObject;
  expect(res200Doc.description).toBe('');
  expect(res200Doc.content).toMatchObject({
    'application/json': {
      schema: {
        properties: { id: { type: 'number' } },
      },
    },
  });
});

test('无约定键时不借 content', () => {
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

  const md = response({ statusCode: 404, description: '未找到' });
  md['openapi']().onMethod?.(methodItem, opts);

  expect(methodItem.responses['404']).toEqual({
    description: '未找到',
  });
});

test('整份借用后单点覆盖 description，保留 headers', () => {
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

  const errMd = formatError({
    content: {
      code: formatError.slot(rule.string(), (err) => err.code ?? 'X'),
    },
    headers: { 'x-error-id': rule.string() },
    description: '通用错误',
  });
  const res400 = response({
    statusCode: 400,
    description: '参数错误',
  });
  const res401 = response({
    statusCode: 401,
  });

  errMd['openapi']().onMethod?.(methodItem, opts);
  res400['openapi']().onMethod?.(methodItem, opts);
  res401['openapi']().onMethod?.(methodItem, opts);
  errMd['openapi']().postMethod?.(methodItem, opts);

  expect(methodItem.responses['400']).toMatchObject({
    description: '参数错误',
    content: {
      'application/json': {
        schema: { properties: { code: { type: 'string' } } },
      },
    },
    headers: {
      'x-error-id': { required: true, schema: { type: 'string' } },
    },
  });
  // 未写 description：保留 formatError 原文案
  expect(methodItem.responses['401']).toMatchObject({
    description: '通用错误',
    headers: {
      'x-error-id': { required: true, schema: { type: 'string' } },
    },
  });
});

test('formatError 默认空 description 时借用后仍有 description 字段', () => {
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

  const errMd = formatError({
    content: {
      code: formatError.slot(rule.string(), (err) => err.code ?? 'X'),
    },
  });
  const res400 = response({ statusCode: 400 });

  errMd['openapi']().onMethod?.(methodItem, opts);
  res400['openapi']().onMethod?.(methodItem, opts);
  errMd['openapi']().postMethod?.(methodItem, opts);

  expect(methodItem.responses['400']).toMatchObject({
    description: '',
    content: {
      'application/json': {
        schema: { properties: { code: { type: 'string' } } },
      },
    },
  });
});

test('无 content/description 时整份借用 formatError', () => {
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

  const errMd = formatError({
    content: {
      code: formatError.slot(rule.string(), (err) => err.code ?? 'X'),
    },
    headers: { 'x-trace': rule.string() },
    description: '错误信封',
  });
  // 只声明状态码：整份借 content / description / headers
  const res400 = response({ statusCode: 400 });

  errMd['openapi']().onMethod?.(methodItem, opts);
  res400['openapi']().onMethod?.(methodItem, opts);
  errMd['openapi']().postMethod?.(methodItem, opts);

  expect(methodItem.responses['400']).toMatchObject({
    description: '错误信封',
    content: {
      'application/json': {
        schema: { properties: { code: { type: 'string' } } },
      },
    },
    headers: {
      'x-trace': { required: true, schema: { type: 'string' } },
    },
  });
});

test('借用后单点覆盖 headers', () => {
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

  const errMd = formatError({
    content: {
      code: formatError.slot(rule.string(), (err) => err.code ?? 'X'),
    },
    headers: { 'x-error-id': rule.string() },
    description: '通用错误',
  });
  const res400 = response({
    statusCode: 400,
    headers: { 'retry-after': rule.string() },
  });

  errMd['openapi']().onMethod?.(methodItem, opts);
  res400['openapi']().onMethod?.(methodItem, opts);
  errMd['openapi']().postMethod?.(methodItem, opts);

  expect(methodItem.responses['400']).toMatchObject({
    description: '通用错误',
    content: {
      'application/json': {
        schema: { properties: { code: { type: 'string' } } },
      },
    },
    headers: {
      'retry-after': { required: true, schema: { type: 'string' } },
    },
  });
  expect(
    (methodItem.responses['400'] as OpenAPI.ResponseObject).headers,
  ).not.toHaveProperty('x-error-id');
});
test('formatError 指定 statusCodes：按 code 借用，未声明的状态不借', () => {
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

  const errMd = formatError({
    content: {
      code: formatError.slot(rule.string(), (err) => err.code ?? 'HTTP_ERROR'),
    },
    statusCodes: [400, 404],
    description: '错误信封',
  });
  const res400 = response({
    statusCode: 400,
    description: '参数错误',
  });
  const res403 = response({
    statusCode: 403,
    description: '无权限',
  });
  // 404 在 formatError.statusCodes 内：无 content 时借用约定键
  const res404 = response({ statusCode: 404 });

  errMd['openapi']().onMethod?.(methodItem, opts);
  const ext = methodItem as Record<string, unknown>;
  expect(ext[responseFormatKey(400)]).toBeDefined();
  expect(ext[responseFormatKey(404)]).toBeDefined();
  expect(ext[X_RESPONSE_FORMAT_DEFAULT]).toBeUndefined();

  res400['openapi']().onMethod?.(methodItem, opts);
  res403['openapi']().onMethod?.(methodItem, opts);
  res404['openapi']().onMethod?.(methodItem, opts);
  errMd['openapi']().postMethod?.(methodItem, opts);

  expect(ext[responseFormatKey(400)]).toBeUndefined();
  expect(methodItem.responses['400']).toMatchInlineSnapshot(`
    {
      "content": {
        "application/json": {
          "example": undefined,
          "schema": {
            "additionalProperties": false,
            "properties": {
              "code": {
                "type": "string",
              },
            },
            "required": [
              "code",
            ],
            "type": "object",
          },
        },
      },
      "description": "参数错误",
    }
  `);
  // 403 没有 x-response-format-403，不能借到 content
  expect(methodItem.responses['403']).toEqual({
    description: '无权限',
  });
  expect((methodItem.responses['404'] as OpenAPI.ResponseObject).description).toBe(
    '错误信封',
  );
  expect(methodItem.responses['default']).toBeUndefined();
});

test('空状态码与成功/重定向无 content 时不借用 formatError', () => {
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

  const errMd = formatError({
    content: {
      code: formatError.slot(rule.string(), (err) => err.code ?? 'HTTP_ERROR'),
      message: formatError.message,
    },
    description: '错误信封',
  });
  const res204 = response({ statusCode: 204 });
  const res205 = response({ statusCode: 205, description: '重置内容' });
  const res304 = response({ statusCode: 304 });
  const res200 = response({ statusCode: 200 });
  const res302 = response({ statusCode: 302 });
  const res400 = response({ statusCode: 400, description: '参数错误' });

  errMd['openapi']().onMethod?.(methodItem, opts);
  res204['openapi']().onMethod?.(methodItem, opts);
  res205['openapi']().onMethod?.(methodItem, opts);
  res304['openapi']().onMethod?.(methodItem, opts);
  res200['openapi']().onMethod?.(methodItem, opts);
  res302['openapi']().onMethod?.(methodItem, opts);
  res400['openapi']().onMethod?.(methodItem, opts);
  errMd['openapi']().postMethod?.(methodItem, opts);

  for (const code of ['204', '205', '304', '200', '302'] as const) {
    expect(methodItem.responses[code]).not.toHaveProperty('content');
  }
  expect(methodItem.responses['204']).toEqual({ description: '' });
  expect(methodItem.responses['205']).toEqual({ description: '重置内容' });
  expect(methodItem.responses['304']).toEqual({ description: '' });
  expect(methodItem.responses['200']).toEqual({ description: '' });
  expect(methodItem.responses['302']).toEqual({ description: '' });

  expect(methodItem.responses['400']).toMatchObject({
    description: '参数错误',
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
  expect(methodItem.responses['4XX']).toBeUndefined();
  expect(methodItem.responses['5XX']).toBeUndefined();
});

test('SSE：OpenAPI itemSchema；多事件写成 oneOf，event const 与 data 对应', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = response({
    statusCode: 200,
    contentType: 'text/event-stream',
    emit: {
      ready: {
        ok: rule.boolean(),
        message: rule.string().optional(),
      },
      message: rule.string(),
    },
    description: '事件流',
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc.paths['/']!.get!.responses['200']).toMatchInlineSnapshot(`
    {
      "content": {
        "text/event-stream": {
          "itemSchema": {
            "oneOf": [
              {
                "properties": {
                  "data": {
                    "additionalProperties": false,
                    "properties": {
                      "message": {
                        "type": "string",
                      },
                      "ok": {
                        "type": "boolean",
                      },
                    },
                    "required": [
                      "ok",
                    ],
                    "type": "object",
                  },
                  "event": {
                    "const": "ready",
                    "type": "string",
                  },
                  "id": {
                    "type": "string",
                  },
                  "retry": {
                    "type": "integer",
                  },
                },
                "required": [
                  "event",
                  "data",
                ],
                "type": "object",
              },
              {
                "properties": {
                  "data": {
                    "type": "string",
                  },
                  "event": {
                    "const": "message",
                    "type": "string",
                  },
                  "id": {
                    "type": "string",
                  },
                  "retry": {
                    "type": "integer",
                  },
                },
                "required": [
                  "data",
                ],
                "type": "object",
              },
            ],
          },
        },
      },
      "description": "事件流",
    }
  `);
});

test('SSE：单事件时 itemSchema 不包 oneOf', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = response({
    statusCode: 200,
    contentType: 'text/event-stream',
    emit: { ready: rule.object({ ok: rule.boolean() }) },
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  const media = (doc.paths['/']!.get!.responses['200'] as OpenAPI.ResponseObject)
    .content!['text/event-stream'] as OpenAPI.MediaTypeObject;
  expect(media.itemSchema).toMatchObject({
    type: 'object',
    required: ['event', 'data'],
    properties: {
      event: { type: 'string', const: 'ready' },
      data: {
        type: 'object',
        properties: { ok: { type: 'boolean' } },
        required: ['ok'],
      },
    },
  });
  expect(media.itemSchema).not.toHaveProperty('oneOf');
});

test('SSE：三事件 oneOf 长度为 3', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  response({
    statusCode: 200,
    contentType: 'sse',
    emit: {
      ready: { ok: rule.boolean() },
      tick: { n: rule.number() },
      done: rule.string(),
    },
  })
    ['openapi']()
    .onMethod?.(doc.paths['/']!.get!, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });

  const media = (doc.paths['/']!.get!.responses['200'] as OpenAPI.ResponseObject)
    .content!['text/event-stream'] as OpenAPI.MediaTypeObject;
  expect(media.itemSchema).toMatchObject({
    oneOf: [
      { properties: { event: { const: 'ready' } } },
      { properties: { event: { const: 'tick' } } },
      { properties: { event: { const: 'done' } } },
    ],
  });
  expect((media.itemSchema as OpenAPI.SchemaObject).oneOf).toHaveLength(3);
});

test('SSE：emit 时可写 example 与 headers', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  response({
    statusCode: 200,
    contentType: 'sse',
    emit: { ready: { ok: rule.boolean() } },
    example: 'tick',
    headers: { 'x-a': rule.string() },
  })
    ['openapi']()
    .onMethod?.(doc.paths['/']!.get!, {
      document: doc,
      pathName: '/',
      pathItem: doc.paths['/']!,
      methodName: 'get',
    });

  expect(doc.paths['/']!.get!.responses['200']).toMatchObject({
    description: '',
    headers: { 'x-a': { schema: { type: 'string' } } },
    content: {
      'text/event-stream': {
        example: 'tick',
        itemSchema: {
          type: 'object',
          required: ['event', 'data'],
        },
      },
    },
  });
});

test('SSE：emit: {} 仍声明 text/event-stream，且 itemSchema 不接受任何事件', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = response({
    statusCode: 200,
    contentType: 'sse',
    emit: {},
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc.paths['/']!.get!.responses['200']).toEqual({
    description: '',
    content: {
      'text/event-stream': {
        itemSchema: { not: {} },
      },
    },
  });
});

test('SSE：内部中间件省略 emit 时不写 itemSchema', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = new WebSseResponseMiddleware({
    statusCode: 200,
    contentType: 'text/event-stream',
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc.paths['/']!.get!.responses['200']).toEqual({
    description: '',
    content: {
      'text/event-stream': {},
    },
  });

  const withExample = new WebSseResponseMiddleware({
    statusCode: 200,
    contentType: 'text/event-stream',
    example: 'tick',
  });
  const exampleDoc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };
  withExample['openapi']().onMethod?.(exampleDoc.paths['/']!.get!, {
    document: exampleDoc,
    pathName: '/',
    pathItem: exampleDoc.paths['/']!,
    methodName: 'get',
  });
  expect(exampleDoc.paths['/']!.get!.responses['200']).toEqual({
    description: '',
    content: {
      'text/event-stream': { example: 'tick' },
    },
  });
});

test('SSE：沿用已有 200 槽并写入 example', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': {
        get: {
          responses: {
            200: {
              description: '已有',
              headers: { 'x-a': { schema: { type: 'string' } } },
            },
          },
        },
      },
    },
  };

  const md = response({
    statusCode: 200,
    contentType: 'sse',
    emit: {},
    example: 'tick',
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc.paths['/']!.get!.responses['200']).toEqual({
    description: '已有',
    headers: { 'x-a': { schema: { type: 'string' } } },
    content: {
      'text/event-stream': {
        itemSchema: { not: {} },
        example: 'tick',
      },
    },
  });
});

test('SSE：$ref 的 200 槽不沿用', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': {
        get: {
          responses: {
            200: { $ref: '#/components/responses/Ok' },
          },
        },
      },
    },
  };

  const md = response({
    statusCode: 200,
    contentType: 'sse',
    emit: { ready: { ok: rule.boolean() } },
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  const res200 = doc.paths['/']!.get!.responses['200'] as OpenAPI.ResponseObject;
  expect(res200).not.toHaveProperty('$ref');
  expect(res200.content!['text/event-stream']).toMatchObject({
    itemSchema: {
      type: 'object',
      required: ['event', 'data'],
    },
  });
});

test('无 content 的 404：已有 ResponseObject 会沿用再覆盖 description', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': {
        get: {
          responses: {
            404: {
              description: '已有',
              headers: { 'x-a': { schema: { type: 'string' } } },
            },
          },
        },
      },
    },
  };

  const md = response({
    statusCode: 404,
    description: '未找到',
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc.paths['/']!.get!.responses['404']).toEqual({
    description: '未找到',
    headers: { 'x-a': { schema: { type: 'string' } } },
  });
});

test('无 content 的 404：$ref 槽不沿用', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': {
        get: {
          responses: {
            404: { $ref: '#/components/responses/Missing' },
          },
        },
      },
    },
  };

  const md = response({
    statusCode: 404,
    description: '未找到',
  });
  md['openapi']().onMethod?.(doc.paths['/']!.get!, {
    document: doc,
    pathName: '/',
    pathItem: doc.paths['/']!,
    methodName: 'get',
  });
  expect(doc.paths['/']!.get!.responses['404']).toEqual({
    description: '未找到',
  });
});

test('SSE：非 200 即使写 sse 也不走 SSE 中间件', () => {
  const md = response({
    statusCode: 403,
    contentType: 'sse',
  });
  expect(md).not.toBeInstanceOf(WebSseResponseMiddleware);
  expect(md).toBeInstanceOf(WebResponseMiddleware);
});
