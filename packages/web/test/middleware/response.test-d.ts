import { type TypeEqual, expectType } from 'ts-expect';
import {
  Builder,
  WebResponseMiddleware,
  response,
  type InferSseMessages,
  type ServerSentEvents,
} from '../../src';
import {
  Middleware,
  NumberValidator,
  StringValidator,
  Validator,
  rule,
} from '@aomex/common';
import type { Union2Intersection } from '@aomex/internal-tools';
import { createReadStream } from 'node:fs';

// 响应内容
{
  const mdw = response({
    statusCode: 200,
    content: { test: rule.string(), test1: rule.number() },
  });

  expectType<
    WebResponseMiddleware<
      200,
      { test: StringValidator; test1: NumberValidator },
      undefined
    >
  >(mdw);
}

// 报文
{
  response({
    statusCode: 200,
    headers: { test: rule.string(), test1: rule.string() },
  });
}

// skipEnvelope
{
  response({
    statusCode: 200,
    content: rule.object({ id: rule.number() }),
    skipEnvelope: true,
  });
  response({
    statusCode: 400,
    skipEnvelope: true,
  });
  response({
    statusCode: 200,
    skipEnvelope: false,
  });
  // @ts-expect-error
  response({ statusCode: 200, skipEnvelope: 1 });
  // @ts-expect-error
  response({ statusCode: 200, skipEnvelope: 'true' });
  // SSE 固定自动 skipEnvelope，不接受该字段
  // @ts-expect-error
  response({ statusCode: 200, contentType: 'sse', emit: {}, skipEnvelope: true });
  // @ts-expect-error
  response({ statusCode: 200, contentType: 'sse', emit: {}, skipEnvelope: false });
}

// 枚举状态码
{
  response({ statusCode: 200 });
  response({ statusCode: 400 });
  // @ts-expect-error
  response({});
  // @ts-expect-error
  response({ statusCode: 678 });
  // @ts-expect-error
  response({ statusCode: '404' });
  // @ts-expect-error
  response({ statusCode: 'Not Found' });
}

// 根据schema限定body参数
{
  const s200 = response({
    statusCode: 200,
    content: {
      foo: rule.int(),
      bar: rule.string().optional().nullable(),
    },
  });

  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;
  ctx.send(200, { foo: 1, bar: 'bar' });
  ctx.send(200, { foo: 1, bar: undefined });
  ctx.send(200, { foo: 1, bar: null });
  ctx.send(200, { foo: 1 });
  // @ts-expect-error
  ctx.send(200, {});
  // @ts-expect-error
  ctx.send(200, { bar: 'bar' });
  ctx.send(200, {
    foo: 1,
    // @ts-expect-error 对象字面量仍不能写未声明键
    extra: true,
  });
  ctx.send({
    foo: 1,
    // @ts-expect-error 省略状态码时对象字面量同样不能写未声明键
    extra: true,
  });
  const wider200 = { foo: 1, extra: true };
  ctx.send(200, wider200);
  ctx.send(wider200);

  // @ts-expect-error
  ctx.send(200, 'foo');
  // @ts-expect-error
  ctx.send(200, Buffer.from('foo'));
  // @ts-expect-error
  ctx.send(200, createReadStream('path/to/file'));
  // @ts-expect-error
  ctx.send(200, null);
}

// nested content：嵌套多余键
{
  const s200 = response({
    statusCode: 200,
    content: {
      user: rule.object({ id: rule.number(), name: rule.string().optional() }),
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;
  ctx.send(200, { user: { id: 1 } });
  ctx.send(200, { user: { id: 1, name: 'a' } });
  ctx.send(200, {
    user: {
      id: 1,
      // @ts-expect-error 嵌套对象字面量仍不能写未声明键
      x: 1,
    },
  });
  const widerUser = { user: { id: 1, x: 1 } };
  ctx.send(200, widerUser);
  // @ts-expect-error 缺 user.id
  ctx.send(200, { user: {} });
}

// 201：变量多余键、数组元素、可空对象；不能省略状态码
{
  const s201 = response({
    statusCode: 201,
    content: {
      id: rule.number(),
      rows: rule.array({ n: rule.number() }),
      box: rule.object({ v: rule.string() }).nullable(),
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s201>>;
  ctx.send(201, { id: 1, rows: [{ n: 1 }], box: null });
  ctx.send(201, { id: 1, rows: [], box: { v: 'a' } });
  const wider = {
    id: 1,
    rows: [] as { n: number }[],
    box: null as { v: string } | null,
    extra: 1,
  };
  ctx.send(201, wider);
  ctx.send(201, {
    id: 1,
    rows: [
      {
        n: 1,
        // @ts-expect-error 数组元素对象字面量仍不能写未声明键
        x: 1,
      },
    ],
    box: null,
  });
  const widerRow = { n: 1, x: 1 };
  ctx.send(201, {
    id: 1,
    rows: [widerRow],
    box: null,
  });
  ctx.send(201, {
    id: 1,
    rows: [],
    box: {
      v: 'a',
      // @ts-expect-error 可空对象字面量非 null 时仍不能写未声明键
      x: 1,
    },
  });
  const widerBox = { id: 1, rows: [] as { n: number }[], box: { v: 'a', x: 1 } };
  ctx.send(201, widerBox);
  // @ts-expect-error 201 不能省略状态码
  ctx.send({ id: 1, rows: [], box: null });
  // @ts-expect-error box 不能 undefined
  ctx.send(201, { id: 1, rows: [], box: undefined });
}

// 200状态码可以省略
{
  const s200 = response({ statusCode: 200, content: rule.string() });
  const s201 = response({ statusCode: 201, content: rule.string() });
  let ctx1!: Union2Intersection<Middleware.Infer<typeof s200>>;
  ctx1.send('ok');
  ctx1.send(200, '');

  let ctx2!: Union2Intersection<Middleware.Infer<typeof s201>>;
  // @ts-expect-error
  ctx2.send('ok');
  ctx2.send(201, '');
}

// 没设置content时不能写body
{
  const s200 = response({ statusCode: 200 });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;
  ctx.send(200);
  ctx.send();
  // @ts-expect-error
  ctx.send(200, 'ok');
  // @ts-expect-error
  ctx.send('ok');
}

// 成功状态码
{
  const s200 = response({ statusCode: 200 });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;

  ctx.send;
  // @ts-expect-error
  ctx.throw;
  // @ts-expect-error
  ctx.redirect;
}

// 跳转状态码
{
  const s302 = response({ statusCode: 301 });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s302>>;

  // @ts-expect-error
  ctx.send;
  // @ts-expect-error
  ctx.throw;
  ctx.redirect;
}

// 错误状态码
{
  const s401 = response({ statusCode: 401 });
  const s500 = response({ statusCode: 500 });
  let ctx!: Union2Intersection<
    Middleware.Infer<typeof s401> | Middleware.Infer<typeof s500>
  >;

  // @ts-expect-error
  ctx.send;
  ctx.throw;
  // @ts-expect-error
  ctx.redirect;
}

// body 联合类型
{
  const s200 = response({
    statusCode: 200,
    content: rule.oneOf([rule.object({ foo: rule.string() }), rule.string()]),
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;

  ctx.send(200, { foo: 'bar' });
  ctx.send(200, 'abc');
  // @ts-expect-error
  ctx.send(200, true);
}

// 相同状态码重叠
{
  const s200_1 = response({
    statusCode: 200,
    content: rule.oneOf([rule.object({ foo: rule.string() }), rule.string()]),
  });
  const s200_2 = response({
    statusCode: 200,
    content: rule.array(rule.boolean()),
  });
  let ctx!: Union2Intersection<
    Middleware.Infer<typeof s200_1> | Middleware.Infer<typeof s200_2>
  >;

  ctx.send(200, { foo: 'bar' });
  ctx.send(200, 'abc');
  ctx.send(200, []);
  ctx.send(200, [false, true]);
  ctx.send([]);
  ctx.send({ foo: 'bar' });
  // @ts-expect-error
  ctx.send(200, ['ok']);
  // @ts-expect-error
  ctx.send(200, true);
}

// 未制定响应内容时，不能传递body
{
  const s201 = response({ statusCode: 201 });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s201>>;

  ctx.send(201);
  // @ts-expect-error
  ctx.send();
  // @ts-expect-error
  ctx.send(201, 'ok');
  // @ts-expect-error
  ctx.send(201, true);
  // @ts-expect-error
  ctx.send(201, {});
}

// 空状态码，body可以不传，也可以是null
{
  const s204 = response({ statusCode: 204 });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s204>>;

  ctx.send(204);
  ctx.send(204, null);
  // @ts-expect-error
  ctx.send(204, 'ok');
  // @ts-expect-error
  ctx.send(204, undefined);
}

// 自动过滤Body类型之外的数据类型
{
  const s200 = response({
    statusCode: 200,
    content: rule.oneOf([rule.number(), rule.boolean(), rule.string()]),
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;

  ctx.send(200, 'abc');
  // @ts-expect-error
  ctx.send(200, 123);
  // @ts-expect-error
  ctx.send(200, true);
  // @ts-expect-error
  ctx.send(200, false);
}

// text/event-stream：emit 为事件→data 表，event 与 data 一一对应
{
  const readyRule = {
    ok: rule.boolean(),
    message: rule.string().optional(),
  };
  const tickRule = rule.object({
    n: rule.number(),
  });

  const sseMdw = response({
    statusCode: 200,
    contentType: 'sse',
    emit: {
      ready: readyRule,
      tick: tickRule,
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof sseMdw>>;

  const sse = ctx.sse();
  type Msg = typeof sse extends ServerSentEvents<infer M> ? M : never;

  expectType<
    TypeEqual<
      | {
          event: 'ready';
          data: Validator.Infer<typeof readyRule>;
          id?: string;
          retry?: number;
        }
      | {
          event: 'tick';
          data: Validator.Infer<typeof tickRule>;
          id?: string;
          retry?: number;
        },
      Msg
    >
  >(true);

  sse.emit({ event: 'ready', data: { ok: true } }) satisfies Promise<void>;
  sse.emit({ event: 'ready', data: { ok: true, message: 'hi' }, id: '1' });
  sse.emit({ event: 'tick', data: { n: 1 } });

  // @ts-expect-error emit 始终返回 Promise
  sse.emit({ event: 'ready', data: { ok: true } }) satisfies void;
  // @ts-expect-error 只有 emit
  sse.send({ event: 'ready', data: { ok: true } });
  // @ts-expect-error event 与 data 不对应
  sse.emit({ event: 'ready', data: { n: 0 } });
  // @ts-expect-error 未声明的 event
  sse.emit({ event: 'ping', data: { ok: true } });
  // @ts-expect-error 缺少 event（非 message 默认事件）
  sse.emit({ data: { ok: true } });
  // @ts-expect-error 缺少 data
  sse.emit({ event: 'ready' });
  // @ts-expect-error ready 缺 ok
  sse.emit({ event: 'ready', data: {} });
  sse.emit({
    event: 'tick',
    data: {
      n: 1,
      // @ts-expect-error 对象字面量仍不能写未声明键
      extra: true,
    },
  });
  const widerTick = { event: 'tick' as const, data: { n: 1, extra: true } };
  sse.emit(widerTick);
  // @ts-expect-error
  sse.emit({});

  const omitEmit = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
  };
  // @ts-expect-error SSE 必须声明 emit
  response(omitEmit);

  const omitStreamEmit = {
    statusCode: 200 as const,
    contentType: 'text/event-stream' as const,
  };
  // @ts-expect-error SSE 必须声明 emit
  response(omitStreamEmit);

  const undefinedEmit = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    emit: undefined,
  };
  // @ts-expect-error SSE 必须声明 emit
  response(undefinedEmit);

  const nullEmit = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    emit: null,
  };
  // @ts-expect-error SSE emit 必须是事件表
  response(nullEmit);

  const emptyMap = response({
    statusCode: 200 as const,
    contentType: 'sse' as const,
    emit: {},
  });
  let emptyCtx!: Union2Intersection<Middleware.Infer<typeof emptyMap>>;
  const emptySse = emptyCtx.sse();
  type EmptyMsg = typeof emptySse extends ServerSentEvents<infer M> ? M : never;
  expectType<TypeEqual<never, EmptyMsg>>(true);
  // @ts-expect-error 空事件表不能发任何事件
  emptySse.emit({ event: 'anything', data: { loose: true } });
  // @ts-expect-error 空事件表不能发任何事件
  emptySse.emit({ data: 'x' });
  // @ts-expect-error 空事件表不能发任何事件
  emptySse.emit({});

  const arrayRules = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    emit: [readyRule, tickRule] as const,
  };
  // @ts-expect-error 禁止数组形态
  response(arrayRules);

  const validatorEmit = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    emit: rule.string(),
  };
  // @ts-expect-error SSE emit 必须是事件表
  response(validatorEmit);

  const sseContent = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    emit: {
      ready: readyRule,
    },
    content: {
      ready: readyRule,
    },
  };
  // @ts-expect-error SSE 用 emit 声明事件，禁止 content
  response(sseContent);

  const httpEmit = {
    statusCode: 200 as const,
    contentType: 'json' as const,
    emit: {
      ready: readyRule,
    },
  };
  // @ts-expect-error HTTP 禁止 emit
  response(httpEmit);

  const httpBareEmit = {
    statusCode: 200 as const,
    emit: {
      ready: readyRule,
    },
  };
  // @ts-expect-error 未写 SSE contentType 时禁止 emit
  response(httpBareEmit);

  const errorEmit = {
    statusCode: 403 as const,
    emit: {
      ready: readyRule,
    },
  };
  // @ts-expect-error 错误状态禁止 emit
  response(errorEmit);

  const sseBoth = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    emit: {
      ready: readyRule,
    },
    content: {
      ready: readyRule,
    },
  };
  // @ts-expect-error SSE 不能同时写 emit 与 content
  response(sseBoth);

  // SSE 模式不注入 send
  // @ts-expect-error
  ctx.send;

  void sse.stream(async (emit) => {
    await emit({ event: 'ready', data: { ok: true } });
    // @ts-expect-error
    await emit({ event: 'tick', data: { n: 1, x: 1 } });
  });
}

// InferSseMessages：空表为 never
{
  expectType<TypeEqual<never, InferSseMessages<{}>>>(true);
}

// InferSseMessages：message 键可省略 event
{
  type Msg = InferSseMessages<{
    message: ReturnType<typeof rule.string>;
    progress: { percent: ReturnType<typeof rule.number> };
  }>;
  expectType<
    TypeEqual<
      | {
          event: 'message';
          data: string;
          id?: string;
          retry?: number;
        }
      | {
          event: 'progress';
          data: { percent: number };
          id?: string;
          retry?: number;
        }
      | {
          event?: 'message';
          data: string;
          id?: string;
          retry?: number;
        },
      Msg
    >
  >(true);
}

// message 键：可省略 event（对齐 EventSource 默认事件）
{
  const sseMdw = response({
    statusCode: 200,
    contentType: 'text/event-stream',
    emit: {
      message: rule.string(),
      progress: { percent: rule.number() },
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof sseMdw>>;
  const sse = ctx.sse();
  sse.emit({ data: 'plain' });
  sse.emit({ event: 'message', data: 'plain' });
  sse.emit({ event: 'progress', data: { percent: 1 } });
  // @ts-expect-error progress 不能省略 event
  sse.emit({ data: { percent: 1 } });
  // @ts-expect-error
  sse.emit({ data: true });
}

// text/event-stream emit: {}：不能发任何事件
{
  const sseMdw = response({
    statusCode: 200,
    contentType: 'text/event-stream',
    emit: {},
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof sseMdw>>;
  const sse = ctx.sse();
  // @ts-expect-error 空事件表不能发任何事件
  sse.emit({ data: { anything: 1 } });
  // @ts-expect-error 空事件表不能发任何事件
  sse.emit({ data: 'x' });
  // @ts-expect-error 空事件表不能发任何事件
  sse.emit({ event: 'ping' });
  // @ts-expect-error 空事件表不能发任何事件
  sse.emit({});
  // @ts-expect-error 空事件表不能发任何事件
  sse.emit({ data: 1 });
  // @ts-expect-error
  ctx.send;
}

// 非 event-stream 不改装 sse
{
  const s200 = response({
    statusCode: 200,
    contentType: 'json',
    content: rule.object({ id: rule.number() }),
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;
  ctx.send({ id: 1 });
  // @ts-expect-error 未注入 sse
  ctx.sse;
}

// 200 SSE + 403：不同状态码并存；ctx 有 sse 与 throw，无 send / redirect
{
  const ok = response({
    statusCode: 200,
    contentType: 'text/event-stream',
    emit: { message: { id: rule.number() } },
  });
  const forbidden = response({
    statusCode: 403,
    contentType: 'json',
  });
  type Ctx = Builder.Context<object, [typeof ok, typeof forbidden]>;
  let ctx!: Ctx;

  const sse = ctx.sse();
  sse.emit({ data: { id: 1 } }) satisfies Promise<void>;
  // @ts-expect-error Builder 上的 sse.emit 同样按 emit 收窄
  sse.emit({ data: { id: 'x' } });
  ctx.throw;
  // @ts-expect-error
  ctx.send;
  // @ts-expect-error
  ctx.redirect;
}

// 200 send + 403 throw：有 send 与 throw，无 sse / redirect
{
  const ok = response({
    statusCode: 200,
    content: { id: rule.number() },
  });
  const forbidden = response({ statusCode: 403 });
  type Ctx = Builder.Context<object, [typeof ok, typeof forbidden]>;
  let ctx!: Ctx;
  ctx.send({ id: 1 });
  ctx.throw;
  // @ts-expect-error
  ctx.sse;
  // @ts-expect-error
  ctx.redirect;
}

// 200 SSE + 302：有 sse 与 redirect，无 send / throw
{
  const ok = response({
    statusCode: 200,
    contentType: 'text/event-stream',
    emit: {},
  });
  const moved = response({ statusCode: 302 });
  type Ctx = Builder.Context<object, [typeof ok, typeof moved]>;
  let ctx!: Ctx;
  ctx.sse();
  ctx.redirect;
  // @ts-expect-error
  ctx.send;
  // @ts-expect-error
  ctx.throw;
}

// SSE 仅允许 statusCode: 200（对齐 EventSource）
{
  const created = {
    statusCode: 201 as const,
    contentType: 'sse' as const,
  };
  // @ts-expect-error 201 不能声明 SSE
  response(created);

  const forbidden = response({
    statusCode: 403,
    contentType: 'text/event-stream',
  });
  let errCtx!: Union2Intersection<Middleware.Infer<typeof forbidden>>;
  errCtx.throw;
  // @ts-expect-error
  errCtx.sse;
}

// 非 SSE 禁止 emit；仅成功状态可写 content
{
  response({ statusCode: 200, content: rule.string() });
  response({ statusCode: 201, content: rule.string() });
  response({ statusCode: 202, content: rule.string() });
  response({ statusCode: 203, content: rule.string() });
  response({ statusCode: 206, content: rule.string() });
  response({ statusCode: 207, content: rule.string() });
  response({ statusCode: 208, content: rule.string() });
  response({ statusCode: 226, content: rule.string() });

  // @ts-expect-error 204 禁止 content
  response({ statusCode: 204, content: rule.string() });
  // @ts-expect-error 205 禁止 content
  response({ statusCode: 205, content: rule.string() });
  // @ts-expect-error 304 禁止 content
  response({ statusCode: 304, content: rule.string() });
  // @ts-expect-error 302 禁止 content
  response({ statusCode: 302, content: rule.string() });
  // @ts-expect-error 400 禁止 content
  response({ statusCode: 400, content: rule.string() });
  // @ts-expect-error 500 禁止 content
  response({ statusCode: 500, content: rule.string() });

  const createdEmit = {
    statusCode: 201 as const,
    emit: { ready: rule.boolean() },
  };
  // @ts-expect-error 非 SSE 成功码禁止 emit
  response(createdEmit);
  const emptyEmit = {
    statusCode: 204 as const,
    emit: { ready: rule.boolean() },
  };
  // @ts-expect-error 204 禁止 emit
  response(emptyEmit);
  const redirectEmit = {
    statusCode: 302 as const,
    emit: { ready: rule.boolean() },
  };
  // @ts-expect-error 3xx 禁止 emit
  response(redirectEmit);
  const errorEmit = {
    statusCode: 500 as const,
    emit: { ready: rule.boolean() },
  };
  // @ts-expect-error 5xx 禁止 emit
  response(errorEmit);
}

// ctx.send：optional / nullable 必须拆开
{
  const s200 = response({
    statusCode: 200,
    content: {
      id: rule.number(),
      nick: rule.string().optional(),
      remark: rule.string().nullable(),
      tag: rule.string().optional().nullable(),
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;

  ctx.send(200, { id: 1, remark: null });
  ctx.send(200, { id: 1, remark: 'x', nick: 'n' });
  ctx.send(200, { id: 1, remark: null, nick: undefined, tag: null });
  ctx.send(200, { id: 1, remark: 'x', tag: undefined });
  ctx.send(200, { id: 1, remark: 'x', tag: 't' });
  // @ts-expect-error 缺必填 id
  ctx.send(200, { remark: null });
  // @ts-expect-error 缺必填 nullable 字段 remark
  ctx.send(200, { id: 1 });
  // @ts-expect-error optional 不能是 null
  ctx.send(200, { id: 1, remark: null, nick: null });
  // @ts-expect-error nullable 不能是 undefined
  ctx.send(200, { id: 1, remark: undefined });
  // @ts-expect-error optional 类型错误
  ctx.send(200, { id: 1, remark: null, nick: 1 });
}

// ctx.send：嵌套 optional / nullable 对象与数组
{
  const s200 = response({
    statusCode: 200,
    content: {
      profile: rule
        .object({
          bio: rule.string().optional(),
          level: rule.int().nullable(),
        })
        .optional(),
      owner: rule.object({ id: rule.number() }).nullable(),
      tags: rule.array(rule.string().nullable()),
      flags: rule.array(rule.boolean().optional()),
      maybeRows: rule.array({ n: rule.number() }).nullable(),
      softRows: rule.array({ n: rule.number() }).optional(),
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;

  ctx.send(200, {
    owner: null,
    tags: ['a', null],
    flags: [true, undefined],
    maybeRows: null,
  });
  ctx.send(200, {
    profile: { level: null },
    owner: { id: 1 },
    tags: [],
    flags: [],
    maybeRows: [{ n: 1 }],
    softRows: [{ n: 0 }],
  });
  ctx.send(200, {
    profile: { bio: 'x', level: 1 },
    owner: null,
    tags: [null],
    flags: [false],
    maybeRows: [],
    softRows: undefined,
  });
  const wider = {
    owner: null as { id: number } | null,
    tags: [] as (string | null)[],
    flags: [] as (boolean | undefined)[],
    maybeRows: null as { n: number }[] | null,
    extra: true,
  };
  ctx.send(200, wider);

  // @ts-expect-error 缺必填 owner
  ctx.send(200, { tags: [], flags: [], maybeRows: null });
  // @ts-expect-error optional 对象不能是 null
  ctx.send(200, { profile: null, owner: null, tags: [], flags: [], maybeRows: null });
  // @ts-expect-error nullable 对象不能是 undefined
  ctx.send(200, { owner: undefined, tags: [], flags: [], maybeRows: null });
  // @ts-expect-error 内层 nullable 不能省略
  ctx.send(200, { profile: {}, owner: null, tags: [], flags: [], maybeRows: null });
  ctx.send(200, {
    profile: {
      // @ts-expect-error 内层 optional 不能是 null
      bio: null,
      level: 1,
    },
    owner: null,
    tags: [],
    flags: [],
    maybeRows: null,
  });
  ctx.send(200, {
    owner: null,
    tags: [
      // @ts-expect-error 数组元素 nullable 不能是 undefined
      undefined,
    ],
    flags: [],
    maybeRows: null,
  });
  ctx.send(200, {
    owner: null,
    tags: [],
    flags: [
      // @ts-expect-error 数组元素 optional 不能是 null
      null,
    ],
    maybeRows: null,
  });
  // @ts-expect-error nullable 数组不能是 undefined
  ctx.send(200, { owner: null, tags: [], flags: [], maybeRows: undefined });
  ctx.send(200, {
    owner: null,
    tags: [],
    flags: [],
    maybeRows: null,
    // @ts-expect-error optional 数组不能是 null
    softRows: null,
  });
  ctx.send(200, {
    owner: {
      id: 1,
      // @ts-expect-error 非 null 时对象字面量仍不能写未声明键
      extra: true,
    },
    tags: [],
    flags: [],
    maybeRows: [
      {
        n: 1,
        // @ts-expect-error 数组元素对象字面量仍不能写未声明键
        x: 1,
      },
    ],
  });
}

// ctx.send：顶层 nullable / optional，以及 Body 过滤
{
  const nullableObj = response({
    statusCode: 200,
    content: rule.object({ id: rule.number() }).nullable(),
  });
  let ctxNull!: Union2Intersection<Middleware.Infer<typeof nullableObj>>;
  ctxNull.send(200, null);
  ctxNull.send(200, { id: 1 });
  ctxNull.send(null);
  // @ts-expect-error nullable 不含 undefined
  ctxNull.send(200, undefined);
  ctxNull.send(200, {
    id: 1,
    // @ts-expect-error 对象字面量仍不能写未声明键
    extra: true,
  });

  const optionalObj = response({
    statusCode: 200,
    content: rule.object({ id: rule.number() }).optional(),
  });
  let ctxOpt!: Union2Intersection<Middleware.Infer<typeof optionalObj>>;
  ctxOpt.send(200, { id: 1 });
  // @ts-expect-error optional 不含 null
  ctxOpt.send(200, null);
  // undefined 不是 Body，即使 Infer 含 undefined 也不能 send
  // @ts-expect-error
  ctxOpt.send(200, undefined);

  const nullableArr = response({
    statusCode: 200,
    content: rule.array(rule.string()).nullable(),
  });
  let ctxArr!: Union2Intersection<Middleware.Infer<typeof nullableArr>>;
  ctxArr.send(200, null);
  ctxArr.send(200, ['a']);
  // @ts-expect-error
  ctxArr.send(200, undefined);
  // @ts-expect-error
  ctxArr.send(200, [1]);

  const nullableStr = response({
    statusCode: 200,
    content: rule.string().nullable(),
  });
  let ctxStr!: Union2Intersection<Middleware.Infer<typeof nullableStr>>;
  ctxStr.send(200, 'ok');
  ctxStr.send(200, null);
  // @ts-expect-error
  ctxStr.send(200, undefined);

  const num = response({ statusCode: 200, content: rule.number() });
  let ctxNum!: Union2Intersection<Middleware.Infer<typeof num>>;
  // number 不是 Body，声明了也不能 send
  // @ts-expect-error
  ctxNum.send(200, 1);
}

// ctx.send：anyOf / oneOf / allOf
{
  const s200 = response({
    statusCode: 200,
    content: {
      payload: rule.anyOf([rule.string(), rule.object({ id: rule.number() })]),
      mode: rule.oneOf([
        rule.object({ kind: rule.literal('a'), n: rule.number() }),
        rule.object({ kind: rule.literal('b'), s: rule.string() }),
        rule.literal(null),
      ]),
      both: rule.allOf([{ a: rule.number() }, { b: rule.string() }]),
      either: rule.anyOf([{ a: rule.number() }, { b: rule.string() }]),
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof s200>>;

  ctx.send(200, {
    payload: 'x',
    mode: null,
    both: { a: 1, b: 'x' },
    either: { a: 1 },
  });
  ctx.send(200, {
    payload: { id: 1 },
    mode: { kind: 'a', n: 1 },
    both: { a: 1, b: 'x' },
    either: { b: 'y' },
  });
  ctx.send(200, {
    payload: { id: 1 },
    mode: { kind: 'b', s: 'ok' },
    both: { a: 1, b: 'x' },
    either: { a: 1 },
  });
  // @ts-expect-error anyOf 两支都不匹配
  ctx.send(200, { payload: true, mode: null, both: { a: 1, b: 'x' }, either: { a: 1 } });
  ctx.send(200, {
    payload: 'x',
    mode: {
      kind: 'a',
      n: 1,
      // @ts-expect-error oneOf 不能混用两支字段
      s: 'no',
    },
    both: { a: 1, b: 'x' },
    either: { a: 1 },
  });
  // @ts-expect-error allOf 缺 b
  ctx.send(200, { payload: 'x', mode: null, both: { a: 1 }, either: { a: 1 } });
  ctx.send(200, {
    payload: {
      id: 1,
      // @ts-expect-error 命中对象支时对象字面量仍不能写未声明键
      extra: true,
    },
    mode: null,
    both: { a: 1, b: 'x' },
    either: { a: 1 },
  });
}

// SSE emit：optional / nullable / 嵌套 / 数组 / 联合
{
  const sseMdw = response({
    statusCode: 200,
    contentType: 'sse',
    emit: {
      opt: rule.string().optional(),
      nil: rule.string().nullable(),
      mix: rule.string().optional().nullable(),
      pack: {
        user: rule.object({ id: rule.number() }).nullable(),
        rows: rule.array({ n: rule.number() }),
        tags: rule.array(rule.string().nullable()),
        profile: rule
          .object({
            bio: rule.string().optional(),
            level: rule.int().nullable(),
          })
          .optional(),
      },
      choice: rule.anyOf([rule.string(), rule.number()]),
      pick: rule.oneOf([
        rule.object({ kind: rule.literal('a'), n: rule.number() }),
        rule.object({ kind: rule.literal('b'), s: rule.string() }),
      ]),
      both: rule.allOf([{ a: rule.number() }, { b: rule.string() }]),
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof sseMdw>>;
  const sse = ctx.sse();

  sse.emit({ event: 'opt', data: undefined });
  sse.emit({ event: 'opt', data: 'x' });
  sse.emit({ event: 'nil', data: null });
  sse.emit({ event: 'nil', data: 'x' });
  sse.emit({ event: 'mix', data: undefined });
  sse.emit({ event: 'mix', data: null });
  sse.emit({ event: 'mix', data: 'x' });
  sse.emit({
    event: 'pack',
    data: { user: null, rows: [], tags: ['a', null] },
  });
  sse.emit({
    event: 'pack',
    data: {
      user: { id: 1 },
      rows: [{ n: 1 }],
      tags: [],
      profile: { level: null },
    },
  });
  sse.emit({ event: 'choice', data: 'x' });
  sse.emit({ event: 'choice', data: 1 });
  sse.emit({ event: 'pick', data: { kind: 'a', n: 1 } });
  sse.emit({ event: 'pick', data: { kind: 'b', s: 'ok' } });
  sse.emit({ event: 'both', data: { a: 1, b: 'x' } });

  const widerPack = {
    event: 'pack' as const,
    data: {
      user: null as { id: number } | null,
      rows: [] as { n: number }[],
      tags: [] as (string | null)[],
      extra: true,
    },
  };
  sse.emit(widerPack);

  // @ts-expect-error optional data 不能是 null
  sse.emit({ event: 'opt', data: null });
  // @ts-expect-error nullable data 不能是 undefined
  sse.emit({ event: 'nil', data: undefined });
  // @ts-expect-error 缺少 data
  sse.emit({ event: 'opt' });
  // @ts-expect-error 缺少 data
  sse.emit({ event: 'nil' });
  // @ts-expect-error user 不能 undefined
  sse.emit({ event: 'pack', data: { user: undefined, rows: [], tags: [] } });
  // @ts-expect-error 缺必填 user
  sse.emit({ event: 'pack', data: { rows: [], tags: [] } });
  // @ts-expect-error 数组元素 nullable 不能是 undefined
  sse.emit({ event: 'pack', data: { user: null, rows: [], tags: [undefined] } });
  sse.emit({
    event: 'pack',
    // @ts-expect-error 内层 nullable 不能省略
    data: { user: null, rows: [], tags: [], profile: {} },
  });
  // @ts-expect-error anyOf 不匹配
  sse.emit({ event: 'choice', data: true });
  sse.emit({
    event: 'pick',
    data: {
      kind: 'a',
      n: 1,
      // @ts-expect-error oneOf 不能混用两支
      s: 'no',
    },
  });
  // @ts-expect-error allOf 缺 b
  sse.emit({ event: 'both', data: { a: 1 } });
  sse.emit({
    event: 'pack',
    data: {
      user: {
        id: 1,
        // @ts-expect-error 嵌套对象字面量仍不能写未声明键
        extra: true,
      },
      rows: [],
      tags: [],
    },
  });
  sse.emit({
    event: 'pack',
    data: {
      user: null,
      rows: [
        {
          n: 1,
          // @ts-expect-error 数组元素对象字面量仍不能写未声明键
          x: 1,
        },
      ],
      tags: [],
    },
  });
}
