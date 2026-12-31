import {
  Validator,
  rule,
  toDocument,
  toValidator,
  validate,
  type ValidatorToken,
  type OpenAPI,
} from '@aomex/common';
import type { Exact } from '@aomex/internal-tools';
import * as statuses from 'statuses';
import type { Body, WebApp, WebContext, WebResponse } from '../http';
import { HttpError } from '../utils';
import { getMimeType } from '../utils/get-mime-type';
import { WebMiddleware, type OpenApiInjector } from '../override';
import {
  normalizeResponseContentType,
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
 * 交给 `formatError.slot` 的公开错误视图。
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

/** 自定义 `slot` 运行时第二入参（与套壳 / `onError` 一致，含 app 级 `WebApp.Props`） */
export type FormatErrorSlotContext = WebContext & WebApp.Props;

export type FormatErrorBuiltinKind = 'statusCode' | 'code' | 'message' | 'expose';

type FormatErrorBuiltinValue<Kind extends FormatErrorBuiltinKind> =
  Kind extends 'statusCode'
    ? HttpErrorStatus
    : Kind extends 'code'
      ? string | undefined
      : Kind extends 'message'
        ? string
        : boolean;

declare const formatErrorBuiltinBrand: unique symbol;
declare const formatErrorCustomBrand: unique symbol;

/** 内置槽位：statusCode / code / message / expose */
export class FormatErrorBuiltinSlot<
  Kind extends FormatErrorBuiltinKind = FormatErrorBuiltinKind,
> {
  declare readonly [formatErrorBuiltinBrand]: void;
  constructor(readonly kind: Kind) {}
}

/** 自定义槽位：OpenAPI 用 schema，运行时用 get */
export class FormatErrorCustomSlot<Schema extends ValidatorToken = ValidatorToken> {
  declare readonly [formatErrorCustomBrand]: void;
  constructor(
    readonly schema: Schema,
    readonly get: (
      err: FormatErrorPublic,
      ctx: FormatErrorSlotContext,
    ) => Validator.Infer<Schema> | Promise<Validator.Infer<Schema>>,
  ) {}
}

/**
 * 错误响应声明树：只允许内置槽位、`formatError.slot`、以及嵌套普通对象。
 * 禁止直接塞 `rule.*`（无运行时取值来源）。
 */
export type FormatErrorContent =
  | FormatErrorBuiltinSlot
  | FormatErrorCustomSlot<ValidatorToken>
  | { readonly [key: string]: FormatErrorContent };

export type FormatErrorOptions<Content extends FormatErrorContent = FormatErrorContent> =
  Omit<WebResponseMediaOptions, 'content'> & {
    /**
     * 错误体结构（声明式）。用内置槽位与 `formatError.slot` 拼装；
     * OpenAPI / 运行时均遍历此树替换槽位，不执行用户工厂函数。
     */
    content: Content;
    /**
     * 仅处理这些状态码（运行时过滤 + OpenAPI 借用槽范围）。
     * - 省略：接管全部错误；约定键写 `x-response-format-default`
     * - 指定：只有列表内状态进入；每个 code 写 `x-response-format-{code}`
     * 不向 `responses` 写文档槽；错误状态须由 `response()` 声明后才能进 OpenAPI。
     */
    statusCodes?: readonly HttpErrorStatus[];
  };

export class FormatErrorMiddleware<
  Content extends FormatErrorContent = FormatErrorContent,
> extends WebMiddleware {
  constructor(protected readonly options: FormatErrorOptions<Content>) {
    super(async (ctx, next) => {
      try {
        await next();
      } catch (e) {
        const res = ctx.response;
        if (res['_errorHandled']) throw e;

        const err = HttpError.from(e);
        // 头已发出（如 SSE）时不能改写成错误体，原样上抛给 onError 收尾
        if (res.headersSent) throw err;

        const { statusCodes } = options;
        if (statusCodes && !(statusCodes as readonly number[]).includes(err.statusCode)) {
          throw err;
        }

        const assembled = await this.resolveRuntimeNode(
          options.content,
          this.toPublic(err),
          ctx as FormatErrorSlotContext,
        );

        const payload = await validate(
          assembled,
          toValidator(this.toContentToken(options.content)).deepStrict(),
        ).catch((validateError: unknown) => {
          void ctx.logger.error(validateError);
          ctx.throw(500, { cause: validateError, expose: false });
        });

        res.removeHeaders(...res.getHeaderNames());
        err.headers && res.setHeaders(err.headers);
        // 先丢掉已写入的 body，避免 `statusCode` 按旧 JSON 把 Content-Type 设回去
        res['clearBody']();
        res.statusCode = err.statusCode;
        res['_errorHandled'] = true;
        this.writeErrorBody(res, payload);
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

  /** 将声明树转为运行时 body */
  protected async resolveRuntimeNode(
    node: FormatErrorContent,
    err: FormatErrorPublic,
    ctx: FormatErrorSlotContext,
  ): Promise<unknown> {
    if (node instanceof FormatErrorBuiltinSlot) {
      return this.readBuiltin(node.kind, err);
    }
    if (node instanceof FormatErrorCustomSlot) {
      return await node.get(err, ctx);
    }
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(node)) {
      out[key] = await this.resolveRuntimeNode(child, err, ctx);
    }
    return out;
  }

  protected readBuiltin(
    kind: FormatErrorBuiltinKind,
    err: FormatErrorPublic,
  ): FormatErrorBuiltinValue<FormatErrorBuiltinKind> {
    switch (kind) {
      case 'statusCode':
        return err.statusCode;
      case 'code':
        return err.code;
      case 'message':
        return err.message;
      case 'expose':
        return err.expose;
    }
  }

  /**
   * 直接写错误体。
   * 不用 `ctx.send`：数字会被当成 HTTP 状态码，`undefined` 不会写 body。
   * 数字 / 布尔按 OpenAPI 声明写成 `text/plain`；根节点缺省 `code` 写成空串。
   */
  protected writeErrorBody(res: WebResponse, payload: unknown): void {
    if (payload === undefined) {
      res.body = '';
      return;
    }
    if (typeof payload === 'number' || typeof payload === 'boolean') {
      res.body = String(payload);
      return;
    }
    res.body = payload as Body;
  }

  /**
   * 将声明树转为运行时校验 token。
   * 内置 `code` 在错误未带业务码时为 `undefined`，故标为 optional。
   */
  protected toContentToken(node: FormatErrorContent): ValidatorToken {
    if (node instanceof FormatErrorBuiltinSlot) {
      switch (node.kind) {
        case 'statusCode':
          return rule.int();
        case 'code':
          return rule.string().optional();
        case 'message':
          return rule.string();
        case 'expose':
          return rule.boolean();
      }
    }
    if (node instanceof FormatErrorCustomSlot) {
      return node.schema;
    }
    const fields: Record<string, ValidatorToken> = {};
    for (const [key, child] of Object.entries(node)) {
      fields[key] = this.toContentToken(child);
    }
    return fields;
  }

  /**
   * 将声明树转为 OpenAPI schema。
   * - 内置槽：按字段给出固定 schema
   * - 自定义槽：用其 schema
   * - 普通对象：递归 properties；`code` 与可选自定义槽不进 `required`
   */
  protected resolveOpenApiNode(node: FormatErrorContent): OpenAPI.SchemaObject {
    if (node instanceof FormatErrorBuiltinSlot) {
      switch (node.kind) {
        case 'statusCode':
          return { type: 'integer' };
        case 'code':
        case 'message':
          return { type: 'string' };
        case 'expose':
          return { type: 'boolean' };
      }
    }
    if (node instanceof FormatErrorCustomSlot) {
      return structuredClone(toDocument(node.schema).schema);
    }

    const properties: Record<string, OpenAPI.SchemaObject> = {};
    const required: string[] = [];
    for (const [key, child] of Object.entries(node)) {
      properties[key] = this.resolveOpenApiNode(child);
      if (!this.isOptionalContent(child)) required.push(key);
    }
    return {
      type: 'object',
      properties,
      ...(required.length ? { required } : {}),
      additionalProperties: false,
    };
  }

  /**
   * 运行时可能省略的槽：内置 `code` 未设置时为 `undefined`；
   * 自定义槽 schema 非必填时同样可能缺席。
   */
  protected isOptionalContent(node: FormatErrorContent): boolean {
    if (node instanceof FormatErrorBuiltinSlot) return node.kind === 'code';
    if (node instanceof FormatErrorCustomSlot) {
      return !toValidator(node.schema)['config'].required;
    }
    return false;
  }

  protected override openapi(): OpenApiInjector {
    return {
      onMethod: (methodItem) => {
        const { headers, example, description = '', statusCodes } = this.options;
        const content = this.options.content;

        // 显式空列表：不挂借用槽，仍压空哨兵帧，避免 postMethod 偷弹外层
        if (statusCodes && statusCodes.length === 0) {
          this.commitResponseFormatFrame(methodItem, []);
          return;
        }

        const template: OpenAPI.ResponseObject = { description };
        template.content = {
          [this.getContentType()]: {
            schema: this.resolveOpenApiNode(content),
            example,
          },
        };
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
    let contentType = normalizeResponseContentType(this.options.contentType);
    if (!contentType) {
      const schema = this.resolveOpenApiNode(this.options.content as FormatErrorContent);
      switch (schema.type) {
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
          contentType =
            schema.format === 'binary' ? getMimeType('bin') : getMimeType('text');
          break;
        default:
          contentType = '*/*';
      }
    } else if (!contentType.includes('*')) {
      contentType = getMimeType(contentType);
    }
    return contentType.split(';')[0]!;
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

type FormatErrorFactory = {
  <Content extends FormatErrorContent>(
    options: FormatErrorOptions<Content>,
  ): FormatErrorMiddleware<Content>;
  /** 错误 HTTP 状态码 */
  statusCode: FormatErrorBuiltinSlot<'statusCode'>;
  /** 业务/系统错误码；未设置时运行时为 `undefined`（JSON 会省略该键） */
  code: FormatErrorBuiltinSlot<'code'>;
  /** 已净化文案 */
  message: FormatErrorBuiltinSlot<'message'>;
  /** 原始 `HttpError.expose` */
  expose: FormatErrorBuiltinSlot<'expose'>;
  /**
   * 自定义槽位：`schema` 供 OpenAPI；`get(err, ctx)` 供运行时取值。
   * `err` 为已净化的 {@link FormatErrorPublic}；`ctx` 为 `WebContext & WebApp.Props`。
   * 返回值类型精确匹配 `Infer<Schema>`（封闭对象禁止多余键，含嵌套）。
   */
  slot: <Schema extends ValidatorToken, R extends Validator.Infer<Schema>>(
    schema: Schema,
    get: (
      err: FormatErrorPublic,
      ctx: FormatErrorSlotContext,
    ) => Exact<Validator.Infer<Schema>, R> | Promise<Exact<Validator.Infer<Schema>, R>>,
  ) => FormatErrorCustomSlot<Schema>;
};

/**
 * 错误响应格式化：按 `content` 声明树填槽后重新抛出，
 * 外侧中间件的 `catch` 仍可执行；已格式化则跳过默认纯文本兜底。
 *
 * OpenAPI：只挂临时约定键，供无 `content` 的 `response({ statusCode: 4xx/5xx })` 借用；
 * 错误文档状态码须由 `response()` 显式声明。`statusCodes` 同时约束运行时过滤与借用槽范围。
 *
 * ```ts
 * formatError({
 *   statusCodes: [400, 422],
 *   content: {
 *     code: formatError.slot(rule.string(), (err) => err.code ?? 'HTTP_ERROR'),
 *     message: formatError.message,
 *   },
 * });
 * ```
 */
export const formatError: FormatErrorFactory = Object.assign(
  ((options: FormatErrorOptions) =>
    new FormatErrorMiddleware(options)) as FormatErrorFactory,
  {
    statusCode: new FormatErrorBuiltinSlot('statusCode'),
    code: new FormatErrorBuiltinSlot('code'),
    message: new FormatErrorBuiltinSlot('message'),
    expose: new FormatErrorBuiltinSlot('expose'),
    slot: <Schema extends ValidatorToken, R extends Validator.Infer<Schema>>(
      schema: Schema,
      get: (
        err: FormatErrorPublic,
        ctx: FormatErrorSlotContext,
      ) => Exact<Validator.Infer<Schema>, R> | Promise<Exact<Validator.Infer<Schema>, R>>,
    ) => new FormatErrorCustomSlot(schema, get as FormatErrorCustomSlot<Schema>['get']),
  },
);
