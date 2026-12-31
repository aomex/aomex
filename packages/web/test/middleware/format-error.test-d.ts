import { type TypeEqual, expectType } from 'ts-expect';
import {
  FormatErrorMiddleware,
  formatError,
  type FormatErrorBuiltinSlot,
  type FormatErrorContent,
  type FormatErrorCustomSlot,
  type FormatErrorOptions,
  type FormatErrorPublic,
  type FormatErrorSlotContext,
  type HttpError,
  type HttpErrorStatus,
  type WebApp,
  type WebContext,
} from '../../src';
import { rule } from '@aomex/common';

// 内置槽位
{
  expectType<FormatErrorBuiltinSlot<'statusCode'>>(formatError.statusCode);
  expectType<FormatErrorBuiltinSlot<'code'>>(formatError.code);
  expectType<FormatErrorBuiltinSlot<'message'>>(formatError.message);
  expectType<FormatErrorBuiltinSlot<'expose'>>(formatError.expose);
  expectType<TypeEqual<'statusCode', (typeof formatError.statusCode)['kind']>>(true);
  expectType<TypeEqual<'code', (typeof formatError.code)['kind']>>(true);
  expectType<TypeEqual<'message', (typeof formatError.message)['kind']>>(true);
  expectType<TypeEqual<'expose', (typeof formatError.expose)['kind']>>(true);
}

// slot：get 入参为 FormatErrorPublic + FormatErrorSlotContext，返回值对齐 schema
{
  const s = formatError.slot(rule.string(), (err, ctx) => {
    expectType<FormatErrorPublic>(err);
    expectType<HttpErrorStatus>(err.statusCode);
    expectType<string | undefined>(err.code);
    expectType<string>(err.message);
    expectType<boolean>(err.expose);
    expectType<HttpError>(err.raw);
    expectType<FormatErrorSlotContext>(ctx);
    expectType<WebContext & WebApp.Props>(ctx);
    expectType<string>(ctx.request.pathname);
    return err.message;
  });
  expectType<FormatErrorCustomSlot<ReturnType<typeof rule.string>>>(s);

  formatError.slot(rule.string(), (err) => err.message);
  formatError.slot(rule.string(), async (err) => err.message);

  // @ts-expect-error 返回值必须是 number
  formatError.slot(rule.number(), (err) => err.message);
  formatError.slot(rule.string(), () => 'A');
  formatError.slot(rule.object({ code: rule.string() }), () => ({
    code: 'A',
    // @ts-expect-error 多余字段
    extra: 1,
  }));
}

// content 声明树
{
  const content: FormatErrorContent = {
    code: formatError.code,
    message: formatError.message,
    meta: {
      statusCode: formatError.statusCode,
      expose: formatError.expose,
      version: formatError.slot(rule.string(), () => '1'),
    },
  };
  const options: FormatErrorOptions = { content };
  void options;

  const mdw = formatError({
    content: {
      code: formatError.code,
      message: formatError.message,
    },
  });
  expectType<
    TypeEqual<
      FormatErrorMiddleware<{
        code: typeof formatError.code;
        message: typeof formatError.message;
      }>,
      typeof mdw
    >
  >(true);

  const badOptions: FormatErrorOptions = {
    content: {
      // @ts-expect-error 禁止直接塞 rule（无运行时取值）
      bad: rule.string(),
    },
  };
  void badOptions;

  // @ts-expect-error content 必填
  formatError({});
  formatError({
    content: { message: formatError.message },
  });
  const legacy = {
    handler() {
      return { message: 'x' };
    },
  };
  // @ts-expect-error 只接受槽位 content
  formatError(legacy);
}

// 根节点可以是内置槽或自定义槽
{
  formatError({ content: formatError.message });
  formatError({
    content: formatError.slot(rule.string(), (err) => err.message),
  });
  formatError({
    content: formatError.slot(rule.array(rule.string()), (err) => [
      err.code ?? 'X',
      err.message,
    ]),
  });
}

// statusCodes 仅允许 HttpErrorStatus
{
  formatError({
    statusCodes: [400, 500, 411],
    content: { message: formatError.message },
  });
  formatError({
    // @ts-expect-error 非错误状态码
    statusCodes: [200],
    content: { message: formatError.message },
  });
  formatError({
    // @ts-expect-error 已剔除的非法码
    statusCodes: [427],
    content: { message: formatError.message },
  });
  formatError({
    // @ts-expect-error 非法状态码
    statusCodes: [999],
    content: { message: formatError.message },
  });
}

// contentType / headers / example / description
{
  formatError({
    content: { code: formatError.code },
    contentType: 'json',
    headers: { 'x-error-id': rule.string() },
    example: { code: 'X' },
    description: '业务错误',
  });
}

// FormatErrorPublic：顶层已净化；完整 HttpError 在 raw
{
  const err = null as unknown as FormatErrorPublic;
  expectType<string>(err.message);
  expectType<boolean>(err.expose);
  expectType<HttpError>(err.raw);
  // @ts-expect-error 无 stack（在 raw 上）
  err.stack;
  // @ts-expect-error 无 cause（在 raw 上）
  err.cause;
  // @ts-expect-error 无 headers（已由中间件写入响应）
  err.headers;
  expectType<string | undefined>(err.raw.stack);
  expectType<string>(err.raw.message);
}
