import { type ValidatorToken, type OpenAPI, toDocument } from '@aomex/common';
import { WebMiddleware } from '../override';
import { responseFormatKey, X_RESPONSE_FORMAT_DEFAULT } from './format-error';
import { X_SKIP_ENVELOPE } from '../http/envelope';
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
      return next();
    });
  }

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

  /**
   * 仅 4xx/5xx 借用 formatError 槽：优先读对应状态键，再回退 `x-response-format-default`。
   * 2xx/3xx/空状态码不借用（避免 204 等误挂错误信封）。
   */
  protected peekResponseFormat(
    methodItem: OpenAPI.OperationObject,
    statusCode: number,
  ): OpenAPI.ResponseObject | undefined {
    if (statusCode < 400) return undefined;
    const ext = methodItem as Record<string, unknown>;
    const specific = ext[responseFormatKey(statusCode)];
    if (specific) return specific as OpenAPI.ResponseObject;
    return ext[X_RESPONSE_FORMAT_DEFAULT] as OpenAPI.ResponseObject | undefined;
  }
}
