import { expect, test, vitest } from 'vitest';
import { mockServer } from '../fixture/mock-server';
import { HttpError, query } from '../../src';
import { OpenAPI, compose, rule, schema } from '@aomex/common';

test('包含next', async () => {
  const { ctx, res } = await mockServer((agent) =>
    agent.post('/').send({ tes1: 'a', test2: '1235' }),
  );

  const spy = vitest.fn();
  await compose([query({})])(ctx, spy);
  expect(spy).toHaveBeenCalledOnce();
  res.flush();
});

test('接收查询字符串', async () => {
  const { ctx, res } = await mockServer((agent) => agent.get('/?test1=foo&test2=1235'));

  await compose([query({ test2: rule.number() })])(ctx);
  // @ts-expect-error
  expect(ctx['query']).toStrictEqual({ test2: 1235 });
  res.flush();
});

test('数据不合法时抛出错误', async () => {
  const { ctx, res } = await mockServer((agent) => agent.get('/?test1=foo&test2=foo'));

  const spy = vitest.spyOn(ctx, 'throw');
  const fn = compose([query({ test2: rule.number() })]);
  await expect(fn(ctx)).rejects.toThrow();
  expect(spy).toHaveBeenCalledOnce();
  expect(spy.mock.calls[0]![0]).toBe(422);

  res.flush();
});

test('非校验 Error 固定 500', async () => {
  const { ctx, req, res } = await mockServer((agent) => agent.get('/'));

  Object.defineProperty(req, 'query', {
    configurable: true,
    get() {
      throw new Error('boom');
    },
  });

  const err = await compose([query({ id: rule.string() })])(ctx).then(
    () => {
      throw new Error('expected reject');
    },
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(HttpError);
  expect(err).toMatchObject({ statusCode: 500, message: 'boom' });

  res.flush();
});

test('非校验 HttpError 原样上抛', async () => {
  const { ctx, req, res } = await mockServer((agent) => agent.get('/'));
  const wrapped = new HttpError(400, 'pre');

  Object.defineProperty(req, 'query', {
    configurable: true,
    get() {
      throw wrapped;
    },
  });

  await expect(compose([query({ id: rule.string() })])(ctx)).rejects.toBe(wrapped);

  res.flush();
});

test('外来错误自带 statusCode 与 ENOENT 时仍固定 500', async () => {
  const { ctx, req, res } = await mockServer((agent) => agent.get('/'));
  const foreign = Object.assign(
    new Error("ENOENT: no such file or directory, open '/tmp/x'"),
    { statusCode: 404, code: 'ENOENT' },
  );

  Object.defineProperty(req, 'query', {
    configurable: true,
    get() {
      throw foreign;
    },
  });

  const err = await compose([query({ id: rule.string() })])(ctx).then(
    () => {
      throw new Error('expected reject');
    },
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(HttpError);
  expect(err).toMatchObject({ statusCode: 500, expose: false, cause: foreign });
  expect((err as HttpError).code).toBeUndefined();

  res.flush();
});

test('非 Error 抛出包装为 500', async () => {
  const { ctx, req, res } = await mockServer((agent) => agent.get('/'));

  Object.defineProperty(req, 'query', {
    configurable: true,
    get() {
      throw 'raw';
    },
  });

  const err = await compose([query({ id: rule.string() })])(ctx).then(
    () => {
      throw new Error('expected reject');
    },
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(HttpError);
  expect(err).toMatchObject({ statusCode: 500, message: 'raw' });

  res.flush();
});

test('接收 schema', async () => {
  const { ctx, res } = await mockServer((agent) => agent.get('/?keyword=foo&page=2'));

  const filterSchema = schema({
    keyword: rule.string().optional(),
    page: rule.int().default(1),
  });
  await compose([query(filterSchema)])(ctx);
  // @ts-expect-error
  expect(ctx['query']).toStrictEqual({ keyword: 'foo', page: 2 });
  res.flush();
});

test('文档', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = query({
    foo: rule.string(),
    bar: rule.number().optional(),
    baz: rule.boolean(),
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
            "parameters": [
              {
                "in": "query",
                "name": "foo",
                "required": true,
                "schema": {
                  "type": "string",
                },
              },
              {
                "in": "query",
                "name": "bar",
                "schema": {
                  "type": "number",
                },
              },
              {
                "in": "query",
                "name": "baz",
                "required": true,
                "schema": {
                  "type": "boolean",
                },
              },
            ],
            "responses": {},
          },
        },
      },
    }
  `);
});

test('文档：schema', () => {
  const doc: OpenAPI.Document = {
    openapi: '',
    info: { title: '', version: '' },
    paths: {
      '/': { get: { responses: {} } },
    },
  };

  const md = query(
    schema({
      foo: rule.string(),
      bar: rule.number().optional(),
    }),
  );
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
            "parameters": [
              {
                "in": "query",
                "name": "foo",
                "required": true,
                "schema": {
                  "type": "string",
                },
              },
              {
                "in": "query",
                "name": "bar",
                "schema": {
                  "type": "number",
                },
              },
            ],
            "responses": {},
          },
        },
      },
    }
  `);
});
