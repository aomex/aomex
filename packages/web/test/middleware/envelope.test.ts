import { middleware, OpenAPI, rule } from '@aomex/common';
import { describe, expect, test } from 'vitest';
import {
  WebMiddleware,
  X_SKIP_ENVELOPE,
  envelope,
  formatError,
  response,
} from '../../src';
import { createEnvelopeMiddleware } from '../../src/middleware/envelope';
import { TestWebApp } from '../../src/testing';

/** 取 envelope 中间件的 OpenAPI injector，便于单测 postMethod */
const envelopeOpenApi = (options: Parameters<typeof createEnvelopeMiddleware>[0]) =>
  createEnvelopeMiddleware(options)['openapi']();

const baseEnvelope = {
  content: {
    success: envelope.success,
    statusCode: envelope.statusCode,
    data: envelope.payload,
  },
} as const;

describe('envelope openapi middleware', () => {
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

  const schema200 = (methodItem: OpenAPI.OperationObject) =>
    (
      (methodItem.responses['200'] as OpenAPI.ResponseObject).content![
        'application/json'
      ] as OpenAPI.MediaTypeObject
    ).schema!;

  test('解析 OpenAPI 3.2 的本地可复用 media type', () => {
    const doc = blankDoc();
    doc.components = {
      mediaTypes: {
        payload: {
          schema: {
            type: 'object',
            properties: { id: { type: 'string' } },
          },
        },
      },
    };
    const methodItem = doc.paths['/']!.get!;
    const response: OpenAPI.ResponseObject = {
      description: 'Created',
      content: { 'application/json': { $ref: '#/components/mediaTypes/payload' } },
    };
    methodItem.responses['201'] = response;

    envelopeOpenApi({ content: baseEnvelope.content }).postMethod?.(
      methodItem,
      optsFor(doc),
    );

    expect(schema200(methodItem)).toMatchObject({
      properties: {
        data: {
          type: 'object',
          properties: { id: { type: 'string' } },
        },
      },
    });
  });

  test('不改写 false Schema 响应', () => {
    const doc = blankDoc();
    const methodItem = doc.paths['/']!.get!;
    methodItem.responses['201'] = {
      description: 'Created',
      content: { 'application/json': { schema: false } },
    };

    envelopeOpenApi({ content: baseEnvelope.content }).postMethod?.(
      methodItem,
      optsFor(doc),
    );

    expect(methodItem.responses['201']).toEqual({
      description: 'Created',
      content: { 'application/json': { schema: false } },
    });
    expect(methodItem.responses['200']).toBeUndefined();
  });

  test('保留无法解析的 response 引用', () => {
    const doc = blankDoc();
    const methodItem = doc.paths['/']!.get!;
    const response: OpenAPI.ResponseObject = {
      description: 'Created',
      content: {
        'application/json': { $ref: 'https://example.test/media-types/payload' },
      },
    };
    methodItem.responses['201'] = response;

    envelopeOpenApi({ content: baseEnvelope.content }).postMethod?.(
      methodItem,
      optsFor(doc),
    );

    expect(methodItem.responses).toEqual({ '201': response });
  });

  test('合并 skip 200 时内联本地可复用 media type', () => {
    const doc = blankDoc();
    doc.components = {
      mediaTypes: {
        payload: {
          schema: { type: 'object', properties: { id: { type: 'string' } } },
        },
      },
    };
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);
    response({
      statusCode: 200,
      skipEnvelope: true,
      content: { id: rule.string() },
    })
      ['openapi']()
      .onMethod?.(methodItem, opts);
    (methodItem.responses['200'] as OpenAPI.ResponseObject).content = {
      'application/json': { $ref: '#/components/mediaTypes/payload' },
    };
    methodItem.responses['201'] = {
      description: 'Created',
      content: { 'application/json': { schema: { type: 'string' } } },
    };

    envelopeOpenApi({ content: baseEnvelope.content }).postMethod?.(methodItem, opts);

    const media = (methodItem.responses['200'] as OpenAPI.ResponseObject).content![
      'application/json'
    ] as OpenAPI.MediaTypeObject;
    expect(media).not.toHaveProperty('$ref');
    expect(media.schema).toMatchObject({
      oneOf: [
        { type: 'object', properties: { id: { type: 'string' } } },
        { type: 'object', properties: { data: { type: 'string' } } },
      ],
    });
  });

  test('将 2xx 与错误 response 收成 200 成败 oneOf，保留 3xx 与无内容状态码', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      description: '统一响应体套壳',
      content: baseEnvelope.content,
    });
    const err = formatError({
      content: {
        code: formatError.slot(rule.string(), (e) => e.code ?? 'ERR'),
        message: formatError.message,
      },
    });
    const ok = response({
      statusCode: 200,
      content: { id: rule.number() },
    });
    // 错误文档须由 response 声明；无 content 时借用 formatError
    const bad = response({ statusCode: 400 });
    const redirect = response({
      statusCode: 302,
      description: '跳转',
    });
    const empty = response({
      statusCode: 204,
      description: '无内容',
    });

    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    ok['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    redirect['openapi']().onMethod?.(methodItem, opts);
    empty['openapi']().onMethod?.(methodItem, opts);

    err['openapi']().postMethod?.(methodItem, opts);
    ok['openapi']().postMethod?.(methodItem, opts);
    bad['openapi']().postMethod?.(methodItem, opts);
    redirect['openapi']().postMethod?.(methodItem, opts);
    empty['openapi']().postMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['302']).toMatchObject({ description: '跳转' });
    expect(methodItem.responses['204']).toMatchObject({ description: '无内容' });
    expect(methodItem.responses['default']).toBeUndefined();
    expect(methodItem.responses['400']).toBeUndefined();
    expect(methodItem.responses['4XX']).toBeUndefined();
    expect(methodItem.responses['5XX']).toBeUndefined();
    expect(Object.keys(methodItem.responses!).sort()).toEqual(['200', '204', '302']);
    expect(methodItem.responses['200']).toMatchObject({
      description: '统一响应体套壳',
      content: {
        'application/json': {
          schema: {
            oneOf: [
              {
                type: 'object',
                required: ['success', 'statusCode', 'data'],
                properties: {
                  success: { type: 'boolean', enum: [true] },
                  statusCode: { type: 'integer' },
                  data: {
                    type: 'object',
                    properties: { id: { type: 'number' } },
                  },
                },
              },
              {
                type: 'object',
                required: ['success', 'statusCode', 'data'],
                properties: {
                  success: { type: 'boolean', enum: [false] },
                  statusCode: { type: 'integer' },
                  data: {
                    type: 'object',
                    properties: {
                      code: { type: 'string' },
                      message: { type: 'string' },
                    },
                  },
                },
              },
            ],
          },
        },
      },
    });
  });

  test('仅成功支：无 oneOf，success const true', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const ok = response({
      statusCode: 200,
      content: rule.string(),
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    ok['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              success: { type: 'boolean', enum: [true] },
              statusCode: { type: 'integer' },
              data: { type: 'string' },
            },
          },
        },
      },
    });
    expect(schema200(methodItem)).not.toHaveProperty('oneOf');
  });

  test('仅失败支：无 oneOf，success const false', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const err = formatError({
      content: {
        code: formatError.slot(rule.string(), (e) => e.code ?? 'ERR'),
      },
    });
    const bad = response({ statusCode: 400 });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    err['openapi']().postMethod?.(methodItem, opts);
    bad['openapi']().postMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['default']).toBeUndefined();
    expect(methodItem.responses['400']).toBeUndefined();
    expect(methodItem.responses['4XX']).toBeUndefined();
    expect(methodItem.responses['5XX']).toBeUndefined();
    expect(methodItem.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              success: { type: 'boolean', enum: [false] },
              data: {
                type: 'object',
                properties: { code: { type: 'string' } },
              },
            },
          },
        },
      },
    });
    expect(schema200(methodItem)).not.toHaveProperty('oneOf');
  });

  test('仅挂 formatError、无错误 response：不产生失败支', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const err = formatError({
      content: {
        code: formatError.slot(rule.string(), (err) => err.code ?? 'ERR'),
      },
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    err['openapi']().postMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    // 与「无任何 responses」相同：骨架支，success 无 enum
    expect(methodItem.responses['4XX']).toBeUndefined();
    expect(methodItem.responses['5XX']).toBeUndefined();
    const schema = schema200(methodItem) as OpenAPI.SchemaObject;
    expect(schema).toMatchObject({
      type: 'object',
      properties: {
        success: { type: 'boolean' },
      },
    });
    expect(schema.properties!['success']).not.toHaveProperty('enum');
  });

  test('无任何 responses：骨架支，success 无 enum', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              statusCode: { type: 'integer' },
              data: {},
            },
          },
        },
      },
    });
    const schema = schema200(methodItem) as OpenAPI.SchemaObject;
    expect(schema).not.toHaveProperty('oneOf');
    expect(schema.properties!['success']).not.toHaveProperty('enum');
  });

  test('多个错误状态借用同一 formatError 模板时合并为单份 payload', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const err = formatError({
      content: {
        message: formatError.message,
      },
    });
    const bad = response({ statusCode: 400 });
    const denied = response({ statusCode: 401 });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    denied['openapi']().onMethod?.(methodItem, opts);
    err['openapi']().postMethod?.(methodItem, opts);
    bad['openapi']().postMethod?.(methodItem, opts);
    denied['openapi']().postMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    const schema = schema200(methodItem) as OpenAPI.SchemaObject;
    expect(schema.properties!['success']).toEqual({
      type: 'boolean',
      enum: [false],
    });
    expect(schema.properties!['data']).toEqual({
      type: 'object',
      properties: { message: { type: 'string' } },
      required: ['message'],
      additionalProperties: false,
    });
    expect(schema.properties!['data']).not.toHaveProperty('oneOf');
  });

  test('3XX 与精确重定向码原样留下，未识别状态键丢弃', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const redirect = response({
      statusCode: 301,
      description: '永久跳转',
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    redirect['openapi']().onMethod?.(methodItem, opts);
    methodItem.responses['3XX'] = { description: '重定向范围' };
    methodItem.responses['foo'] = { description: '未识别' };
    redirect['openapi']().postMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['301']).toMatchObject({ description: '永久跳转' });
    expect(methodItem.responses['3XX']).toEqual({ description: '重定向范围' });
    expect(methodItem.responses['foo']).toBeUndefined();
    expect(methodItem.responses['200']).toBeUndefined();
  });

  test('仅有无内容状态码时不虚构 200 套壳', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const empty = response({
      statusCode: 204,
      description: '已删除',
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    empty['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['204']).toMatchObject({ description: '已删除' });
    expect(methodItem.responses['200']).toBeUndefined();
    expect(Object.keys(methodItem.responses!)).toEqual(['204']);
  });

  test('自定义 slot 的 schema 写入文档', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: {
        success: envelope.success,
        data: envelope.payload,
        version: envelope.slot(rule.string(), () => '1'),
      },
    });
    const ok = response({
      statusCode: 200,
      content: rule.number(),
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    ok['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['success', 'data', 'version'],
            properties: {
              success: { type: 'boolean', enum: [true] },
              data: { type: 'number' },
              version: { type: 'string' },
            },
          },
        },
      },
    });
  });

  test('可选自定义槽不进 required', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: {
        success: envelope.success,
        data: envelope.payload,
        note: envelope.slot(rule.string().optional(), () => undefined),
        extra: {
          hint: envelope.slot(rule.string().optional(), () => undefined),
        },
      },
    });
    const ok = response({
      statusCode: 200,
      content: rule.number(),
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    ok['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['success', 'data', 'extra'],
            properties: {
              success: { type: 'boolean', enum: [true] },
              data: { type: 'number' },
              note: { type: 'string' },
              extra: {
                type: 'object',
                properties: {
                  hint: { type: 'string' },
                },
              },
            },
          },
        },
      },
    });
    const schema = schema200(methodItem);
    expect((schema as OpenAPI.SchemaObject).properties!['extra']).not.toHaveProperty(
      'required',
    );
  });

  test('全部为可选自定义槽时省略 required', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: {
        note: envelope.slot(rule.string().optional(), () => undefined),
      },
    });
    const ok = response({
      statusCode: 200,
      content: rule.number(),
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    ok['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    const schema = schema200(methodItem) as OpenAPI.SchemaObject;
    expect(schema).toMatchObject({
      type: 'object',
      properties: {
        note: { type: 'string' },
      },
    });
    expect(schema).not.toHaveProperty('required');
  });

  test('response({ skipEnvelope }) 仅该状态码不套壳，其它状态仍收成 200', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const ok = response({
      statusCode: 200,
      content: { id: rule.number() },
      skipEnvelope: true,
    });
    const err = formatError({
      content: {
        code: formatError.slot(rule.string(), (err) => err.code ?? 'ERR'),
        message: formatError.message,
      },
    });
    const bad = response({ statusCode: 400 });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    ok['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([200]);

    err['openapi']().postMethod?.(methodItem, opts);
    ok['openapi']().postMethod?.(methodItem, opts);
    bad['openapi']().postMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    // 200：裸成功 schema 与套壳错误 schema 的 oneOf
    expect(schema200(methodItem)).toMatchObject({
      oneOf: [
        {
          type: 'object',
          properties: { id: { type: 'number' } },
        },
        {
          type: 'object',
          required: ['success', 'statusCode', 'data'],
          properties: {
            success: { type: 'boolean', enum: [false] },
            statusCode: { type: 'integer' },
            data: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      ],
    });
  });

  test('仅错误状态 skipEnvelope 时成功仍套壳、错误保留原状态码', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const ok = response({
      statusCode: 200,
      content: { id: rule.number() },
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({
      statusCode: 400,
      skipEnvelope: true,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    ok['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([400]);

    env.postMethod?.(methodItem, opts);

    expect(methodItem.responses['400']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: { message: { type: 'string' } },
          },
        },
      },
    });
    expect(schema200(methodItem)).toMatchObject({
      type: 'object',
      required: ['success', 'statusCode', 'data'],
      properties: {
        success: { type: 'boolean', enum: [true] },
        data: {
          type: 'object',
          properties: { id: { type: 'number' } },
        },
      },
    });
  });

  test('多个 skipEnvelope 累计状态码且去重', () => {
    const doc = blankDoc();
    const a = response({
      statusCode: 200,
      content: { id: rule.number() },
      skipEnvelope: true,
    });
    const b = response({
      statusCode: 201,
      content: { id: rule.number() },
      skipEnvelope: true,
    });
    const again = response({
      statusCode: 200,
      content: { id: rule.number() },
      skipEnvelope: true,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    a['openapi']().onMethod?.(methodItem, opts);
    b['openapi']().onMethod?.(methodItem, opts);
    again['openapi']().onMethod?.(methodItem, opts);

    expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([200, 201]);
  });

  test('全部成功状态均 skip 时不虚构套壳 200，仅保留原声明', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const ok = response({
      statusCode: 200,
      content: { id: rule.number() },
      skipEnvelope: true,
    });
    const created = response({
      statusCode: 201,
      content: { id: rule.number() },
      skipEnvelope: true,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    ok['openapi']().onMethod?.(methodItem, opts);
    created['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(Object.keys(methodItem.responses!).sort()).toEqual(['200', '201']);
    expect(schema200(methodItem)).toMatchObject({
      type: 'object',
      properties: { id: { type: 'number' } },
    });
    expect(schema200(methodItem)).not.toHaveProperty('oneOf');
    const response201Media = (methodItem.responses['201'] as OpenAPI.ResponseObject)
      .content!['application/json'] as OpenAPI.MediaTypeObject;
    expect(response201Media.schema).toMatchObject({
      type: 'object',
      properties: { id: { type: 'number' } },
    });
  });

  test('skip 200 且另有成功+错误需套壳时，200 合并为多支 oneOf', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const raw200 = response({
      statusCode: 200,
      content: { raw: rule.boolean() },
      skipEnvelope: true,
    });
    const created = response({
      statusCode: 201,
      content: { id: rule.number() },
    });
    const err = formatError({
      content: {
        code: formatError.slot(rule.string(), (err) => err.code ?? 'ERR'),
        message: formatError.message,
      },
    });
    const bad = response({ statusCode: 400 });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    raw200['openapi']().onMethod?.(methodItem, opts);
    created['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    err['openapi']().postMethod?.(methodItem, opts);
    raw200['openapi']().postMethod?.(methodItem, opts);
    created['openapi']().postMethod?.(methodItem, opts);
    bad['openapi']().postMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect(schema200(methodItem)).toMatchObject({
      oneOf: [
        {
          type: 'object',
          properties: { raw: { type: 'boolean' } },
        },
        {
          type: 'object',
          required: ['success', 'statusCode', 'data'],
          properties: {
            success: { type: 'boolean', enum: [true] },
            data: {
              type: 'object',
              properties: { id: { type: 'number' } },
            },
          },
        },
        {
          type: 'object',
          required: ['success', 'statusCode', 'data'],
          properties: {
            success: { type: 'boolean', enum: [false] },
            data: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      ],
    });
  });

  test('无 schema 的成功/错误声明在非 skip 时仍进入套壳支', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      description: '套壳',
      content: baseEnvelope.content,
    });
    const methodItem = doc.paths['/']!.get!;
    methodItem.responses = {
      '200': { description: 'ok' },
      '400': { description: 'bad' },
    };

    env.postMethod?.(methodItem, optsFor(doc));

    expect(methodItem.responses['200']).toMatchObject({
      description: '套壳',
      content: {
        'application/json': {
          schema: {
            oneOf: [
              {
                type: 'object',
                properties: {
                  success: { type: 'boolean', enum: [true] },
                  data: {},
                },
              },
              {
                type: 'object',
                properties: {
                  success: { type: 'boolean', enum: [false] },
                  data: {},
                },
              },
            ],
          },
        },
      },
    });
  });

  test('skip 200 无 content + 需套壳错误时保留原声明并追加套壳 JSON', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      description: '统一套壳',
      content: baseEnvelope.content,
    });
    const raw = response({
      statusCode: 200,
      description: '裸成功',
      skipEnvelope: true,
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({
      statusCode: 400,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    raw['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    const res200 = methodItem.responses['200'] as OpenAPI.ResponseObject;
    expect(res200.description).toBe('裸成功');
    expect(res200).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['success', 'statusCode', 'data'],
            properties: {
              success: { type: 'boolean', enum: [false] },
              data: {
                type: 'object',
                properties: { message: { type: 'string' } },
              },
            },
          },
        },
      },
    });
    expect(methodItem.responses['400']).toBeUndefined();
  });

  test('skip 200 为非 JSON media 时保留原 content，套壳写入 application/json', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const html = response({
      statusCode: 200,
      content: rule.string(),
      contentType: 'html',
      skipEnvelope: true,
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({
      statusCode: 400,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    html['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    const res200 = methodItem.responses['200'] as OpenAPI.ResponseObject;
    expect(res200.content).toMatchObject({
      'text/html': {
        schema: { type: 'string' },
      },
      'application/json': {
        schema: {
          type: 'object',
          required: ['success', 'statusCode', 'data'],
          properties: {
            success: { type: 'boolean', enum: [false] },
            data: {
              type: 'object',
              properties: { message: { type: 'string' } },
            },
          },
        },
      },
    });
    expect(res200.content!['text/html']).toBeDefined();
    expect(schema200(methodItem)).not.toHaveProperty('oneOf');
  });

  test('SSE 自动 skipEnvelope：仅 SSE 时保留 text/event-stream，不虚构套壳 JSON', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({ content: baseEnvelope.content });
    const sse = response({
      statusCode: 200,
      contentType: 'sse',
      emit: { ready: rule.object({ ok: rule.boolean() }) },
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    sse['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    expect((methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE]).toEqual([200]);
    const res200 = methodItem.responses['200'] as OpenAPI.ResponseObject;
    expect(res200.content).toMatchObject({
      'text/event-stream': {
        itemSchema: {
          type: 'object',
          required: ['event', 'data'],
          properties: {
            event: { type: 'string', const: 'ready' },
            data: {
              type: 'object',
              properties: { ok: { type: 'boolean' } },
            },
          },
        },
      },
    });
    expect(res200.content).not.toHaveProperty('application/json');
  });

  test('SSE 自动 skipEnvelope：与错误状态并存时保留 SSE media，错误收成套壳 JSON', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({ content: baseEnvelope.content });
    const sse = response({
      statusCode: 200,
      contentType: 'sse',
      emit: { tick: rule.object({ n: rule.number() }) },
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({
      statusCode: 400,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    sse['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    const res200 = methodItem.responses['200'] as OpenAPI.ResponseObject;
    expect(res200.content!['text/event-stream']).toMatchObject({
      itemSchema: {
        type: 'object',
        required: ['event', 'data'],
        properties: {
          event: { type: 'string', const: 'tick' },
        },
      },
    });
    expect(res200.content).toMatchObject({
      'application/json': {
        schema: {
          type: 'object',
          required: ['success', 'statusCode', 'data'],
          properties: {
            success: { type: 'boolean', enum: [false] },
            data: {
              type: 'object',
              properties: { message: { type: 'string' } },
            },
          },
        },
      },
    });
    expect(methodItem.responses['400']).toBeUndefined();
  });

  test('skip 200 的 JSON media 无法解析或 schema 为 $ref 时原样保留', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      description: '统一响应体套壳',
      content: baseEnvelope.content,
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({ statusCode: 400 });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    methodItem.responses['200'] = {
      description: '',
      content: {
        'application/json': { $ref: '#/components/mediaTypes/missing' },
      },
    };
    (methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE] = [200];
    env.postMethod?.(methodItem, opts);

    const unresolved = methodItem.responses['200'] as OpenAPI.ResponseObject;
    expect(unresolved.description).toBe('统一响应体套壳');
    expect(unresolved.content!['application/json']).toEqual({
      $ref: '#/components/mediaTypes/missing',
    });
  });

  test('skip 200 的 JSON schema 为 $ref 时原样保留', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({ statusCode: 400 });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    methodItem.responses['200'] = {
      description: '裸响应',
      content: {
        'application/json': { schema: { $ref: '#/components/schemas/Raw' } },
      },
    };
    (methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE] = [200];
    env.postMethod?.(methodItem, opts);
    expect(
      (methodItem.responses['200'] as OpenAPI.ResponseObject).content![
        'application/json'
      ],
    ).toEqual({ schema: { $ref: '#/components/schemas/Raw' } });
  });

  test('skip 200 的 JSON media 无 schema 时写入套壳 schema', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({ statusCode: 400 });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    methodItem.responses['200'] = {
      description: '裸响应',
      content: {
        'application/json': { example: { id: 1 } },
      },
    };
    (methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE] = [200];
    env.postMethod?.(methodItem, opts);

    const res200 = methodItem.responses['200'] as OpenAPI.ResponseObject;
    expect(res200.content!['application/json']).toMatchObject({
      example: { id: 1 },
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', enum: [false] },
        },
      },
    });
  });

  test('skip 200 带 headers/example 时合并后仍保留', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const raw = response({
      statusCode: 200,
      content: { id: rule.number() },
      example: { id: 42 },
      headers: { 'x-trace': rule.string() },
      skipEnvelope: true,
    });
    const err = formatError({
      content: { message: formatError.message },
    });
    const bad = response({
      statusCode: 400,
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    err['openapi']().onMethod?.(methodItem, opts);
    raw['openapi']().onMethod?.(methodItem, opts);
    bad['openapi']().onMethod?.(methodItem, opts);
    env.postMethod?.(methodItem, opts);

    const res200 = methodItem.responses['200'] as OpenAPI.ResponseObject;
    expect(res200.headers).toMatchObject({
      'x-trace': { schema: { type: 'string' } },
    });
    expect(res200.content!['application/json']).toMatchObject({
      example: { id: 42 },
      schema: {
        oneOf: [
          {
            type: 'object',
            properties: { id: { type: 'number' } },
          },
          {
            type: 'object',
            required: ['success', 'statusCode', 'data'],
            properties: {
              success: { type: 'boolean', enum: [false] },
              data: {
                type: 'object',
                properties: { message: { type: 'string' } },
              },
            },
          },
        ],
      },
    });
  });

  test('x-skip-envelope 非数组时按空集合处理', () => {
    const doc = blankDoc();
    const env = envelopeOpenApi({
      content: baseEnvelope.content,
    });
    const ok = response({
      statusCode: 200,
      content: { id: rule.number() },
    });
    const methodItem = doc.paths['/']!.get!;
    const opts = optsFor(doc);

    ok['openapi']().onMethod?.(methodItem, opts);
    (methodItem as Record<string, unknown>)[X_SKIP_ENVELOPE] = true;
    env.postMethod?.(methodItem, opts);

    expect(schema200(methodItem)).toMatchObject({
      type: 'object',
      required: ['success', 'statusCode', 'data'],
      properties: {
        success: { type: 'boolean', enum: [true] },
        data: {
          type: 'object',
          properties: { id: { type: 'number' } },
        },
      },
    });
  });
});

test('配置 envelope 时自动插入最外层文档中间件', () => {
  const userMd = middleware.web(() => {});
  const app = new TestWebApp({
    envelope: {
      content: {
        success: envelope.success,
        data: envelope.payload,
      },
    },
    mount: [userMd],
  });
  const list = app['middlewareList'];
  expect(list).toHaveLength(2);
  expect(list[0]).toBeInstanceOf(WebMiddleware);
  expect(list[0]).not.toBe(userMd);
  expect(list[1]).toBe(userMd);
  expect(typeof (list[0] as WebMiddleware)['openapi']().postMethod).toBe('function');
});

test('未配置 envelope 时不插入套壳中间件', () => {
  const userMd = middleware.web(() => {});
  const app = new TestWebApp({ mount: [userMd] });
  expect(app['middlewareList']).toEqual([userMd]);
});
