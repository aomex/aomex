import { type ValidatorToken, toValidator, type OpenAPI } from '@aomex/common';
import { getMimeType } from '../utils/get-mime-type';

export type OKStatus = 200 | 201 | 202 | 203 | 206 | 207 | 208 | 226;
export type EmptyStatus = 204 | 205 | 304;
/**
 * 与 `statuses.isRedirect` 对齐。
 * 不含已废弃的 `305 Use Proxy`：https://www.rfc-editor.org/rfc/rfc9110.html#name-305-use-proxy
 */
export type RedirectStatus = 300 | 301 | 302 | 303 | 307 | 308;

export type ClientErrorStatus =
  | 400
  | 401
  | 402
  | 403
  | 404
  | 405
  | 406
  | 407
  | 408
  | 409
  | 410
  | 411
  | 412
  | 413
  | 414
  | 415
  | 416
  | 417
  | 418
  | 421
  | 422
  | 423
  | 424
  | 425
  | 426
  | 428
  | 429
  | 431
  | 451;

export type ServerErrorStatus =
  500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 509 | 510 | 511;

/** 可作为 `HttpError` / `ctx.throw` / `formatError.statusCodes` 的状态码（仅 4xx / 5xx） */
export type HttpErrorStatus = ClientErrorStatus | ServerErrorStatus;

export type HttpStatus =
  OKStatus | EmptyStatus | RedirectStatus | ClientErrorStatus | ServerErrorStatus;

/**
 * `response` 的响应媒体声明（写入 OpenAPI ResponseObject）。
 * `formatError` 只复用其中的 `contentType` / `headers` / `example` / `description`；
 * 错误体结构走 slot 声明树，不再使用这里的 `content` 校验器。
 */
export interface WebResponseMediaOptions<
  Content extends ValidatorToken = ValidatorToken,
> extends Pick<OpenAPI.MediaTypeObject, 'example'> {
  /**
   * 响应格式，支持简写和完整写法。如果不填，则根据 content 的结构判断。
   *
   * 设为 `text/event-stream` 或简写 `sse` 时，`response()` 会改装 `ctx.sse`；此时 `content` 须为
   * 事件名 → `data` 规则的非空对象（`event` 与 `data` 一一对应）；OpenAPI 写入 `itemSchema`（3.2 顺序媒体）。
   * `sse` 在入口会归一为 `text/event-stream`（勿走 mime-types，其映射不正确）。
   */
  contentType?:
    | 'application/json'
    | 'application/xml'
    | 'application/octet-stream'
    | 'application/pdf'
    | 'text/plain'
    | 'text/html'
    | 'text/csv'
    | 'text/event-stream'
    | 'image/png'
    | 'image/jpeg'
    | 'image/webp'
    | 'image/svg+xml'
    | 'json'
    | 'text'
    | 'html'
    | 'xml'
    | 'csv'
    | 'pdf'
    | 'bin'
    | 'sse'
    | '*/*'
    | (string & {});
  /**
   * 响应内容结构
   */
  content?: Content;
  /**
   * 报文结构
   */
  headers?: { [key: string]: ValidatorToken };
  description?: string;
}

/** 是否为 SSE 响应媒体（含简写 `sse`） */
export const isSseContentType = (
  contentType: string | undefined,
): contentType is 'text/event-stream' | 'sse' =>
  contentType === 'text/event-stream' || contentType === 'sse';

/** 入口归一：`sse` → `text/event-stream` */
export const normalizeResponseContentType = <T extends string | undefined>(
  contentType: T,
): T extends 'sse' ? 'text/event-stream' : T =>
  (contentType === 'sse' ? 'text/event-stream' : contentType) as T extends 'sse'
    ? 'text/event-stream'
    : T;

/** 由 `content` / `contentType` 解析 OpenAPI media type */
export const resolveResponseContentType = (
  options: Pick<WebResponseMediaOptions, 'content' | 'contentType'>,
): string => {
  let { contentType, content } = options;
  contentType = normalizeResponseContentType(contentType);

  if (!contentType) {
    const validator = toValidator(content!);
    const docs = validator['toDocument']();
    switch (docs.type) {
      case 'array':
      case 'object':
        contentType = getMimeType('json');
        break;
      case 'boolean':
      case 'integer':
      case 'number':
        contentType = getMimeType('text');
        break;
      case 'string':
        if (docs.format === 'binary') {
          contentType = getMimeType('bin');
        } else {
          contentType = getMimeType('text');
        }
        break;
      default:
        contentType = '*/*';
    }
  } else if (!contentType.includes('*')) {
    contentType = getMimeType(contentType);
  }

  return contentType.split(';')[0]!;
};
