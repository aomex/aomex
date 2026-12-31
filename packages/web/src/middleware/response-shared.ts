import { type ValidatorToken, type OpenAPI, toDocument } from '@aomex/common';
import { WebMiddleware } from '../override';
import { peekResponseFormat } from './format-error';
import { X_SKIP_ENVELOPE } from '../http/envelope';
import type { WebContext } from '../http';
import type { HttpStatus } from './response-media';

/** `response` / SSE 共用的声明字段 */
export type WebResponseCommonOptions = {
  statusCode: HttpStatus;
  headers?: { [key: string]: ValidatorToken };
  description?: string;
  example?: unknown;
  skipEnvelope?: boolean;
};

/**
 * 响应类中间件基类：skipEnvelope、headers、description、formatError 借用。
 */
export abstract class WebResponseMiddlewareBase<
  Props extends object = object,
> extends WebMiddleware<Props> {
  constructor(protected readonly options: WebResponseCommonOptions) {
    super(async (ctx, next) => {
      if (options.skipEnvelope) {
        ctx.response['skipEnvelopeStatuses'].add(options.statusCode);
      }
      await this.prepare(ctx);
      await next();
      // `ctx.send()` / `response.body` 只负责写入；校验放到回程，此时 body 已就绪
      await this.validateOutput(ctx);
    });
  }

  /** 子类可在 `next()` 之前改装上下文；默认不处理 */
  protected prepare(_ctx: WebContext): void | Promise<void> {}

  /** 子类可在 `next()` 之后校验响应；默认不处理 */
  protected validateOutput(_ctx: WebContext): void | Promise<void> {}

  protected applySkipEnvelopeExt(methodItem: OpenAPI.OperationObject): void {
    if (!this.options.skipEnvelope) return;
    const ext = methodItem as Record<string, unknown>;
    const list = Array.isArray(ext[X_SKIP_ENVELOPE])
      ? (ext[X_SKIP_ENVELOPE] as number[])
      : [];
    if (!list.includes(this.options.statusCode)) list.push(this.options.statusCode);
    ext[X_SKIP_ENVELOPE] = list;
  }

  protected applyDescription(resItem: OpenAPI.ResponseObject): void {
    if (this.options.description !== undefined) {
      resItem.description = this.options.description;
    } else if (!resItem.description) {
      resItem.description = '';
    }
  }

  protected applyHeaders(resItem: OpenAPI.ResponseObject): void {
    const { headers } = this.options;
    if (!headers) return;
    resItem.headers = Object.fromEntries(
      Object.entries(headers).map(([key, header]) => [key, toDocument(header)]),
    );
  }

  /** 仅 4xx/5xx 借用 formatError 槽（见 {@link peekResponseFormat}） */
  protected peekResponseFormat(
    methodItem: OpenAPI.OperationObject,
    statusCode: number,
  ): OpenAPI.ResponseObject | undefined {
    return peekResponseFormat(methodItem, statusCode);
  }
}
