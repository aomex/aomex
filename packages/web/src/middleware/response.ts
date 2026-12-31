import type { ValidatorToken } from '@aomex/common';
import {
  isSseContentType,
  normalizeResponseContentType,
  type HttpStatus,
  type OKStatus,
  type WebResponseMediaOptions,
} from './response-media';
import { WebHttpResponseMiddleware } from './response-http';
import { WebSseResponseMiddleware, type WebResponseSseEmit } from './response-sse';

export type { WebHttpResponseOptions as WebResponseOptions } from './response-http';
export { WebHttpResponseMiddleware as WebResponseMiddleware } from './response-http';
export type {
  InferSseMessages,
  WebResponseSseEmit,
  WebSseResponseOptions,
} from './response-sse';
export { WebSseResponseMiddleware } from './response-sse';

export type {
  ClientErrorStatus,
  EmptyStatus,
  HttpErrorStatus,
  HttpStatus,
  OKStatus,
  RedirectStatus,
  ServerErrorStatus,
  WebResponseMediaOptions,
} from './response-media';

/** `text/event-stream` / 简写 `sse` */
type SseContentType = 'text/event-stream' | 'sse';

/** 事件表；允许空对象 `{}`（不能发任何事件），禁止数组 */
type SseEmitMap<Emit> = Emit extends readonly unknown[]
  ? never
  : Emit extends WebResponseSseEmit
    ? Emit
    : never;

type ResponseInput = {
  statusCode: HttpStatus;
  contentType?: WebResponseMediaOptions['contentType'];
  content?: ValidatorToken;
  emit?: WebResponseSseEmit;
  headers?: { [key: string]: ValidatorToken };
  description?: string;
  example?: unknown;
  skipEnvelope?: boolean;
};

/**
 * 响应数据声明。多个状态码时请多次调用函数。
 * - 生成 OpenAPI 文档
 * - 静态类型约束：必填字段不能少，允许多余字段
 * - HTTP 声明了 `content` 时，在 `next()` 之后按当前 `statusCode` 校验并剥掉未声明键，失败走 500
 * - `200` + SSE 必须用 `emit` 声明事件表；写出前校验，失败关闭连接；`{}` 表示不能发任何事件
 * - 非 SSE 禁止 `emit`
 * - 仅 `200|201|202|203|206|207|208|226` 可声明 `content`
 * - `skipEnvelope: true` 时仅本 `statusCode` 跳过 `WebApp.envelope`（运行时 + 文档）
 * - `contentType: 'sse' | 'text/event-stream'` 时内部走 SSE 中间件，对外 API 不变；并**自动** `skipEnvelope`（SSE 不可套 JSON 壳）
 *
 * ## 单次声明：按 statusCode 互斥，只注入一种方法
 *
 * | 状态码 | contentType | 注入 |
 * | --- | --- | --- |
 * | `200` | `text/event-stream` / `sse` | 仅 `ctx.sse`（固定 200；自动 skipEnvelope；`emit` 为事件→data 表；`{}` 不能发事件；OpenAPI `itemSchema`） |
 * | 2xx 成功 | 其它 / 省略 | 仅 `ctx.send` |
 * | 204 / 205 / 304 | 任意 | 仅 `ctx.send(code)` / `send(code, null)` |
 * | 3xx 重定向 | 任意 | 仅 `ctx.redirect` |
 * | 4xx / 5xx | 任意 | 仅 `ctx.throw` |
 *
 * SSE 仅允许 `statusCode: 200`（WHATWG EventSource 非 200 会 fail）；其它状态码即使写了 `sse` 也按上表注入，不会出现 `ctx.sse`。
 * 简写 `sse` 在入口归一为 `text/event-stream`。SSE 用 `emit` 声明事件表；`{}` 表示不能发任何事件。
 *
 * ## 同路由多次声明
 *
 * - **不同 statusCode**：允许并存，Props 交叉（如 `200` SSE + `403` → `sse` + `throw`）
 * - **相同 statusCode**：禁止再挂第二个；OpenAPI 后写覆盖前者；类型还可能叠出 `send`∩`sse`
 * - Builder 一旦出现 `send` / `throw` / `redirect` / `sse` 任一，会从 `WebContext` 整组剔除这四个，只保留 Props 注入的
 *
 * 错误状态不写 `content`：整份借用
 * `x-response-format-{code}` / `default`（含 description、content、headers），
 * 再按本中间件显式字段单点覆盖。
 */
export function response<const Emit extends WebResponseSseEmit>(
  options: {
    statusCode: 200;
    contentType: SseContentType;
    /** 事件名 → data 规则；`{}` 表示不能发任何事件；禁止数组 */
    emit: SseEmitMap<Emit>;
    content?: never;
  } & Omit<
    ResponseInput,
    'statusCode' | 'contentType' | 'content' | 'emit' | 'skipEnvelope'
  >,
): WebSseResponseMiddleware<Emit>;
export function response<
  Code extends Exclude<HttpStatus, OKStatus>,
  const ContentType extends WebResponseMediaOptions['contentType'] = undefined,
  const Content extends ValidatorToken | undefined = undefined,
>(
  options: {
    statusCode: Code;
    contentType?: ContentType;
    content?: never;
    emit?: never;
  } & Omit<ResponseInput, 'statusCode' | 'contentType' | 'content' | 'emit'>,
): WebHttpResponseMiddleware<Code, Content, ContentType>;
export function response<
  Code extends OKStatus,
  const ContentType extends WebResponseMediaOptions['contentType'] = undefined,
  const Content extends ValidatorToken | undefined = undefined,
>(
  options: {
    statusCode: Code;
    /** SSE 简写/完整写法走上方重载；此处用 `never` 排除 */
    contentType?: ContentType extends SseContentType ? never : ContentType;
    content?: Content;
    emit?: never;
  } & Omit<ResponseInput, 'statusCode' | 'contentType' | 'content' | 'emit'>,
): WebHttpResponseMiddleware<Code, Content, ContentType>;
export function response(
  options: ResponseInput,
):
  | WebSseResponseMiddleware<WebResponseSseEmit | undefined>
  | WebHttpResponseMiddleware<HttpStatus, ValidatorToken | undefined> {
  const contentType = normalizeResponseContentType(options.contentType);

  if (isSseContentType(contentType) && options.statusCode === 200) {
    return new WebSseResponseMiddleware({
      ...options,
      statusCode: 200,
      contentType: 'text/event-stream',
      emit: options.emit,
    });
  }

  return new WebHttpResponseMiddleware({
    ...options,
    contentType,
    content: options.content,
  }) as unknown as WebHttpResponseMiddleware<HttpStatus, ValidatorToken | undefined>;
}
