import {
  toDocument,
  toValidator,
  validate,
  rule,
  type OpenAPI,
  type Validator,
  type ValidatorToken,
} from '@aomex/common';
import type { OpenApiInjector } from '../override';
import { ServerSentEvents, type WebContext } from '../http';
import {
  WebResponseMiddlewareBase,
  type WebResponseCommonOptions,
} from './response-shared';

/**
 * SSE `emit`：事件名 → `data` 规则（禁止数组）。
 * 键为 SSE `event:`（`message` 对应省略 `event` 时的默认事件）。
 * `{}` 表示不能发任何事件。
 */
export type WebResponseSseEmit = {
  readonly [event: string]: ValidatorToken;
};

/** 从事件表推断 `emit` 消息联合（`event` 与 `data` 一一对应） */
export type InferSseMessages<Emit extends WebResponseSseEmit> =
  | {
      [E in keyof Emit & string]: {
        event: E;
        data: Validator.Infer<Emit[E]>;
        id?: string;
        retry?: number;
      };
    }[keyof Emit & string]
  | ('message' extends keyof Emit & string
      ? {
          event?: 'message';
          data: Validator.Infer<Emit[Extract<'message', keyof Emit>]>;
          id?: string;
          retry?: number;
        }
      : never);

type ResponseSseMessages<Emit> = Emit extends WebResponseSseEmit
  ? InferSseMessages<Emit>
  : ServerSentEvents.Message;

type ResponseSseProps<Emit> = {
  /**
   * 来自 response 中间件定制的 sse()（`contentType: 'sse' | 'text/event-stream'`）。
   * `emit` 为事件名 → data 规则；`sse.emit` 的 `event` 与 `data` 一一对应。
   * `sse.emit` 始终返回 Promise。写出前按 `emit` 校验，失败关闭连接；`{}` 时类型为 `never`，运行时拒绝任何事件。
   * 与 WHATWG EventSource 一致，响应状态码固定为 `200`。
   */
  sse(options?: ServerSentEvents.Options): ServerSentEvents<ResponseSseMessages<Emit>>;
};

export type WebSseResponseOptions<
  Emit extends WebResponseSseEmit | undefined = undefined,
> = Omit<WebResponseCommonOptions, 'skipEnvelope'> & {
  statusCode: 200;
  /** 已由入口归一为 `text/event-stream` */
  contentType: 'text/event-stream';
  /** 事件名 → data 规则；`{}` 不能发任何事件。公开 `response()` 必填，内部中间件可省略（省略则不约束） */
  emit?: Emit;
};

/**
 * 内部：SSE 响应声明（由 `response({ contentType: 'sse' | 'text/event-stream' })` 创建）。
 * 仅允许 `statusCode: 200`（EventSource 非 200 会 fail connection）。
 * 固定 `skipEnvelope`：SSE 不可套 JSON 壳，与运行时 `text/event-stream` 跳过对齐，避免 envelope 冲掉 OpenAPI。
 * 声明了 `emit` 时，`message` 须符合对应事件的必填字段，允许多余字段；
 * `sse.emit` 写出前按事件校验并剥掉未声明键；失败关闭该连接（头已发出，不能改写成 500）。
 * `emit: {}` 不能发任何事件。
 */
export class WebSseResponseMiddleware<
  Emit extends WebResponseSseEmit | undefined = undefined,
> extends WebResponseMiddlewareBase<ResponseSseProps<Emit>> {
  declare protected readonly options: WebSseResponseOptions<Emit> & {
    skipEnvelope: true;
  };

  constructor(options: WebSseResponseOptions<Emit>) {
    super({ ...options, skipEnvelope: true });
  }

  /**
   * 声明了 `emit` 时，在 handler 开流前把 `ctx.sse` / `response.sse` 换成带校验的 `emit`。
   */
  protected override prepare(ctx: WebContext): void {
    const emit = this.options.emit;
    if (!emit) return;

    const open = ctx.response.sse.bind(ctx.response);
    const wrapped = ((sseOptions?: ServerSentEvents.Options) => {
      const sse = open(sseOptions);
      this.guardEmit(ctx, sse, emit);
      return sse;
    }) as WebContext['sse'];

    ctx.response.sse = wrapped as typeof ctx.response.sse;
    (ctx as { sse: WebContext['sse'] }).sse = wrapped;
  }

  /** 把实例上的 `emit` 换成先校验再写出；`stream` 走 `this.emit`，会自动用到包装后的方法 */
  protected guardEmit(
    ctx: WebContext,
    sse: ServerSentEvents,
    emit: WebResponseSseEmit,
  ): void {
    const write = sse.emit.bind(sse);
    sse.emit = ((message: ServerSentEvents.Message) =>
      this.emitValidated(ctx, sse, emit, message, write)) as typeof sse.emit;
  }

  protected async emitValidated(
    ctx: WebContext,
    sse: ServerSentEvents,
    emit: WebResponseSseEmit,
    message: ServerSentEvents.Message,
    write: ServerSentEvents['emit'],
  ): Promise<void> {
    if (!sse['writable']) return;

    try {
      const eventName = message.event ?? 'message';
      await validate(eventName, rule.enum(Object.keys(emit)));
      const token = emit[eventName];
      const data = await validate(message.data, toValidator(token!).deepStrict());
      if (!sse['writable']) return;
      await write({ ...message, data });
    } catch (e) {
      void ctx.logger.error(e);
      sse.close();
      ctx.throw(500, { cause: e, expose: false });
    }
  }

  protected override openapi(): OpenApiInjector {
    return {
      onMethod: (methodItem) => {
        methodItem.responses ||= {};
        const { emit, example } = this.options;
        this.applySkipEnvelopeExt(methodItem);
        const prev = methodItem.responses[200];

        const resItem: OpenAPI.ResponseObject =
          prev && !('$ref' in prev) ? prev : { description: '' };
        this.applyDescription(resItem);

        // 内部省略 emit：不写 itemSchema
        if (!emit) {
          resItem.content = {
            'text/event-stream': example !== undefined ? { example } : {},
          };
          this.applyHeaders(resItem);
          methodItem.responses[200] = resItem;
          return;
        }

        const schemas = Object.entries(emit).map(([event, token]) => {
          const schema: OpenAPI.SchemaObject = {
            type: 'object',
            required: event === 'message' ? ['data'] : ['event', 'data'],
            properties: {
              event: { type: 'string', const: event },
              data: toDocument(token).schema!,
              id: { type: 'string' },
              retry: { type: 'integer' },
            },
          };
          return schema;
        });
        // 空表：没有任何合法事件
        const itemSchema: OpenAPI.SchemaObject =
          schemas.length === 0
            ? { not: {} }
            : schemas.length === 1
              ? schemas[0]!
              : { oneOf: schemas };
        resItem.content = {
          'text/event-stream': {
            itemSchema,
            ...(example !== undefined ? { example } : {}),
          },
        };
        this.applyHeaders(resItem);
        methodItem.responses[200] = resItem;
      },
    };
  }

  protected getContentType(): string {
    return 'text/event-stream';
  }
}
