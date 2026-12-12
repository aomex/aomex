import { Validator, type ValidatorToken, type OpenAPI, toDocument } from '@aomex/common';
import type { Exact } from '@aomex/internal-tools';
import * as statuses from 'statuses';
import type { Body } from '../http';
import { HttpError } from '../utils';
import { WebMiddleware, type OpenApiInjector } from '../override';
import {
  resolveResponseContentType,
  type HttpErrorStatus,
  type WebResponseMediaOptions,
} from './response-media';

/**
 * OpenAPI 临时约定键前缀（仅供 `response` / auth 等借用，不写文档槽）。
 * - `x-response-format-default`：未指定 `statusCodes`（全部错误格式）
 * - `x-response-format-400` 等：每个声明的状态码各一个
 * 值为完整 `ResponseObject`；挂槽方整份借用后再单点覆盖。
 * 嵌套 `formatError`：`onMethod` 写入前压栈，`postMethod` 只恢复本层改动（外层键还回）。
 */
export const X_RESPONSE_FORMAT_PREFIX = 'x-response-format-';
export const X_RESPONSE_FORMAT_DEFAULT = `${X_RESPONSE_FORMAT_PREFIX}default`;

/** 约定键撤销栈（不在 `X_RESPONSE_FORMAT_PREFIX` 下，避免被误清） */
export const X_RESPONSE_FORMAT_UNDO = 'x-aomex-response-format-undo';

export const responseFormatKey = (statusCode: number | 'default') =>
  `${X_RESPONSE_FORMAT_PREFIX}${statusCode}`;

type ResponseFormatUndoEntry = { key: string; prev: unknown };
type ResponseFormatUndoFrame = ResponseFormatUndoEntry[];

/**
 * 仅 4xx/5xx 可读 formatError 约定键：优先精确状态，再回退 `x-response-format-default`。
 * 供 `response` / auth 等在挂错误文档槽时整份借用。
 */
export const peekResponseFormat = (
  methodItem: OpenAPI.OperationObject,
  statusCode: number,
): OpenAPI.ResponseObject | undefined => {
  if (statusCode < 400) return undefined;
  const ext = methodItem as Record<string, unknown>;
  const specific = ext[responseFormatKey(statusCode)];
  if (specific) return specific as OpenAPI.ResponseObject;
  return ext[X_RESPONSE_FORMAT_DEFAULT] as OpenAPI.ResponseObject | undefined;
};

/**
 * 交给 `formatError.handler` 的公开错误视图。
 * 写响应请用 `message` / `code` 等顶层字段（已净化）。
 */
export interface FormatErrorPublic {
  statusCode: HttpErrorStatus;
  /** 业务/系统错误码 */
  code?: string;
  /**
   * 已净化文案：
   * - `expose` → 原始 `HttpError.message`
   * - 否则 → statuses 标准文案
   */
  message: string;
  /** 原始 `HttpError.expose` */
  expose: boolean;
  /**
   * 未净化的完整 {@link HttpError}（特殊旁路）。
   *
   * @deprecated 警告：切勿把 `raw.message` / `raw.stack` / `raw.cause` 写入响应；
   * 响应文案用顶层 `message`。常规日志请用 `app.on('error')`。
   */
  raw: HttpError;
}

/** `handler` 返回值：有 `content` 时必须对齐推断；无 `content` 时可任意 Body 或省略 */
export type FormatErrorHandlerResult<Content extends ValidatorToken> =
  unknown extends Validator.Infer<Content> ? Body | void : Validator.Infer<Content>;

export type FormatErrorOptions<
  Content extends ValidatorToken = ValidatorToken,
  R extends FormatErrorHandlerResult<Content> = FormatErrorHandlerResult<Content>,
> = WebResponseMediaOptions<Content> & {
  /**
   * 仅处理这些状态码（运行时过滤 + OpenAPI 借用槽范围）。
   * - 省略：接管全部错误；约定键写 `x-response-format-default`
   * - 指定：只有列表内状态进入；每个 code 写 `x-response-format-{code}`
   * 不向 `responses` 写文档槽；错误状态须由 `response()` 声明后才能进 OpenAPI。
   */
  statusCodes?: readonly HttpErrorStatus[];
  /**
   * 返回响应体；status / `err.headers` 已由中间件写好。
   * 有 `content` 时返回值须精确匹配 `Infer`（封闭对象禁止多余键，含嵌套）。
   * 写响应请用已净化字段；`err.raw` 见 {@link FormatErrorPublic.raw} 警告。
   */
  handler: (
    err: FormatErrorPublic,
  ) => unknown extends Validator.Infer<Content>
    ? FormatErrorHandlerResult<Content> | Promise<FormatErrorHandlerResult<Content>>
    : Exact<Validator.Infer<Content>, R> | Promise<Exact<Validator.Infer<Content>, R>>;
};

export class FormatErrorMiddleware<Content extends ValidatorToken> extends WebMiddleware {
  constructor(protected readonly options: FormatErrorOptions<Content>) {
    super(async (ctx, next) => {
      try {
        await next();
      } catch (e) {
        const res = ctx.response;
        if (res['_errorHandled']) throw e;

        const err = HttpError.from(e);
        const { statusCodes } = options;
        if (statusCodes && !(statusCodes as readonly number[]).includes(err.statusCode)) {
          throw err;
        }

        res.removeHeaders(...res.getHeaderNames());
        err.headers && res.setHeaders(err.headers);
        res.statusCode = err.statusCode;
        res['_errorHandled'] = true;

        const body = await options.handler(this.toPublic(err));
        if (body !== undefined) {
          ctx.send(body as Body);
        }
        throw err;
      }
    });
  }

  /** 生成可安全导出的公开视图（与默认 `onError` 同一套 expose 规则） */
  protected toPublic(err: HttpError): FormatErrorPublic {
    return {
      statusCode: err.statusCode,
      code: err.code,
      message: err.expose ? err.message : (statuses.message[err.statusCode] ?? 'Error'),
      expose: err.expose,
      raw: err,
    };
  }

  protected override openapi(): OpenApiInjector {
    return {
      onMethod: (methodItem) => {
        const { content, headers, example, description = '', statusCodes } = this.options;

        // 显式空列表：不挂借用槽，仍压空哨兵帧，避免 postMethod 偷弹外层
        if (statusCodes && statusCodes.length === 0) {
          this.commitResponseFormatFrame(methodItem, []);
          return;
        }

        const template: OpenAPI.ResponseObject = { description };
        if (content) {
          template.content = {
            [resolveResponseContentType(this.options)]: {
              schema: toDocument(content).schema,
              example,
            },
          };
        }
        if (headers) {
          template.headers = Object.fromEntries(
            Object.entries(headers).map(([name, header]) => [name, toDocument(header)]),
          );
        }

        // 只挂约定键供借用；写入前压栈，供 postMethod 还给外层
        const ext = methodItem as Record<string, unknown>;
        const frame: ResponseFormatUndoFrame = [];
        if (statusCodes?.length) {
          for (const code of statusCodes) {
            this.pushResponseFormat(ext, frame, responseFormatKey(code), template);
          }
        } else {
          this.pushResponseFormat(ext, frame, X_RESPONSE_FORMAT_DEFAULT, template);
        }
        this.commitResponseFormatFrame(ext, frame);
      },
      postMethod: (methodItem) => {
        this.restoreResponseFormatFrame(methodItem as Record<string, unknown>);
      },
    };
  }

  protected getContentType(): string {
    return resolveResponseContentType(this.options);
  }

  /** 记下旧值并写入本层模板 */
  protected pushResponseFormat(
    ext: Record<string, unknown>,
    frame: ResponseFormatUndoFrame,
    key: string,
    template: OpenAPI.ResponseObject,
  ): void {
    frame.push({ key, prev: ext[key] });
    ext[key] = structuredClone(template);
  }

  protected commitResponseFormatFrame(
    ext: Record<string, unknown>,
    frame: ResponseFormatUndoFrame,
  ): void {
    // 允许空帧作哨兵，保证 onMethod / postMethod 一一配对
    const stack =
      (ext[X_RESPONSE_FORMAT_UNDO] as ResponseFormatUndoFrame[] | undefined) ?? [];
    stack.push(frame);
    ext[X_RESPONSE_FORMAT_UNDO] = stack;
  }

  /** 弹出本层 frame，恢复外层约定键 */
  protected restoreResponseFormatFrame(ext: Record<string, unknown>): void {
    const stack = ext[X_RESPONSE_FORMAT_UNDO] as ResponseFormatUndoFrame[] | undefined;
    const frame = stack?.pop();
    if (!frame) return;
    for (const { key, prev } of frame) {
      if (prev === undefined) delete ext[key];
      else ext[key] = prev;
    }
    if (stack!.length === 0) delete ext[X_RESPONSE_FORMAT_UNDO];
  }
}

/**
 * 错误响应格式化：`handler` 返回 body 后重新抛出，
 * 外侧中间件的 `catch` 仍可执行；已格式化则跳过默认纯文本兜底。
 *
 * OpenAPI：只挂临时约定键，供无 `content` 的 `response({ statusCode: 4xx/5xx })` 借用；
 * 错误文档状态码须由 `response()` 显式声明。`statusCodes` 同时约束运行时过滤与借用槽范围。
 *
 * ```ts
 * formatError({
 *   statusCodes: [400, 422],
 *   content: { code: rule.string(), message: rule.string() },
 *   handler(err) {
 *     // 用 err.message（已净化）；不要把 err.raw.message / stack 写入响应
 *     return { code: err.code ?? 'HTTP_ERROR', message: err.message };
 *   },
 * });
 * ```
 */
export const formatError = <
  Content extends ValidatorToken = ValidatorToken,
  R extends FormatErrorHandlerResult<Content> = FormatErrorHandlerResult<Content>,
>(
  options: FormatErrorOptions<Content, R>,
) => {
  // R 仅用于调用处收紧多余字段；运行时与默认 R 无关
  return new FormatErrorMiddleware<Content>(options as FormatErrorOptions<Content>);
};
