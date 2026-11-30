import { type TypeEqual, expectType } from 'ts-expect';
import {
  Builder,
  WebResponseMiddleware,
  response,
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
    content: rule.object({ message: rule.string() }),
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
  response({ statusCode: 200, contentType: 'sse', skipEnvelope: true });
  // @ts-expect-error
  response({ statusCode: 200, contentType: 'sse', skipEnvelope: false });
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
    // @ts-expect-error 多余字段
    extra: true,
  });
  ctx.send({
    foo: 1,
    // @ts-expect-error 省略状态码时同样禁多余字段
    extra: true,
  });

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
      // @ts-expect-error 嵌套多余字段
      x: 1,
    },
  });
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
  // @ts-expect-error 变量带回多余键
  ctx.send(201, wider);
  ctx.send(201, {
    id: 1,
    rows: [
      {
        n: 1,
        // @ts-expect-error 数组元素多余键
        x: 1,
      },
    ],
    box: null,
  });
  ctx.send(201, {
    id: 1,
    rows: [],
    box: {
      v: 'a',
      // @ts-expect-error 可空对象非 null 时禁多余键
      x: 1,
    },
  });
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

// text/event-stream：content 为事件→data 表，event 与 data 一一对应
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
    content: {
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

  sse.send({ event: 'ready', data: { ok: true } });
  sse.send({ event: 'ready', data: { ok: true, message: 'hi' }, id: '1' });
  sse.send({ event: 'tick', data: { n: 1 } });

  // @ts-expect-error event 与 data 不对应
  sse.send({ event: 'ready', data: { n: 0 } });
  // @ts-expect-error 未声明的 event
  sse.send({ event: 'ping', data: { ok: true } });
  // @ts-expect-error 缺少 event（非 message 默认事件）
  sse.send({ data: { ok: true } });
  // @ts-expect-error 缺少 data
  sse.send({ event: 'ready' });
  // @ts-expect-error ready 缺 ok
  sse.send({ event: 'ready', data: {} });
  // @ts-expect-error tick 多余字段
  sse.send({ event: 'tick', data: { n: 1, extra: true } });
  // @ts-expect-error
  sse.send({});

  const emptyMap = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    content: {},
  };
  // @ts-expect-error 禁止空事件表；不约束时省略 content
  response(emptyMap);

  const arrayRules = {
    statusCode: 200 as const,
    contentType: 'sse' as const,
    content: [readyRule, tickRule] as const,
  };
  // @ts-expect-error 禁止数组形态
  response(arrayRules);

  // SSE 模式不注入 send
  // @ts-expect-error
  ctx.send;

  void sse.stream(async (emit) => {
    emit({ event: 'ready', data: { ok: true } });
    // @ts-expect-error
    emit({ event: 'tick', data: { n: 1, x: 1 } });
  });
}

// message 键：可省略 event（对齐 EventSource 默认事件）
{
  const sseMdw = response({
    statusCode: 200,
    contentType: 'text/event-stream',
    content: {
      message: rule.string(),
      progress: { percent: rule.number() },
    },
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof sseMdw>>;
  const sse = ctx.sse();
  sse.send({ data: 'plain' });
  sse.send({ event: 'message', data: 'plain' });
  sse.send({ event: 'progress', data: { percent: 1 } });
  // @ts-expect-error progress 不能省略 event
  sse.send({ data: { percent: 1 } });
  // @ts-expect-error
  sse.send({ data: true });
}

// text/event-stream 无 content：消息仍为宽松 Message
{
  const sseMdw = response({
    statusCode: 200,
    contentType: 'text/event-stream',
  });
  let ctx!: Union2Intersection<Middleware.Infer<typeof sseMdw>>;
  const sse = ctx.sse();
  sse.send({ data: { anything: 1 } });
  sse.send({ data: 'x' });
  sse.send({ event: 'ping' });
  sse.send({});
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
    content: { message: { id: rule.number() } },
  });
  const forbidden = response({
    statusCode: 403,
    contentType: 'json',
    content: { message: rule.string() },
  });
  type Ctx = Builder.Context<object, [typeof ok, typeof forbidden]>;
  let ctx!: Ctx;

  const sse = ctx.sse();
  sse.send({ data: { id: 1 } });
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
