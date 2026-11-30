import { Validator, type ValidatorToken, type OpenAPI, toDocument } from '@aomex/common';
import type { OpenApiInjector } from '../override';
import { ServerSentEvents } from '../http/sse';
import {
  WebResponseMiddlewareBase,
  type WebResponseCommonOptions,
} from './response-shared';

/**
 * SSE `content`：事件名 → `data` 规则（非空对象；禁止数组）。
 * 键为 SSE `event:`（`message` 对应省略 `event` 时的默认事件）。
 * 不约束事件时请省略 `content`，不要传 `{}`。
 */
export type WebResponseSseContent = {
  readonly [event: string]: ValidatorToken;
};

/** 从事件表推断 `send` 消息联合（`event` 与 `data` 一一对应） */
export type InferSseMessages<Content extends WebResponseSseContent> =
  | {
      [E in keyof Content & string]: {
        event: E;
        data: Validator.Infer<Content[E]>;
        id?: string;
        retry?: number;
      };
    }[keyof Content & string]
  | ('message' extends keyof Content & string
      ? {
          event?: 'message';
          data: Validator.Infer<Content[Extract<'message', keyof Content>]>;
          id?: string;
          retry?: number;
        }
      : never);

type ResponseSseMessages<Content> = Content extends WebResponseSseContent
  ? InferSseMessages<Content>
  : ServerSentEvents.Message;

type ResponseSseProps<Content> = {
  /**
   * 来自 response 中间件定制的 sse()（`contentType: 'sse' | 'text/event-stream'`）。
   * `content` 为事件名 → data 规则；`send` 的 `event` 与 `data` 一一对应。
   * 与 WHATWG EventSource 一致，响应状态码固定为 `200`。
   */
  sse(options?: ServerSentEvents.Options): ServerSentEvents<ResponseSseMessages<Content>>;
};

export type WebSseResponseOptions<
  Content extends WebResponseSseContent | undefined = undefined,
> = Omit<WebResponseCommonOptions, 'skipEnvelope'> & {
  statusCode: 200;
  /** 已由入口归一为 `text/event-stream` */
  contentType: 'text/event-stream';
  content?: Content;
};

/**
 * 内部：SSE 响应声明（由 `response({ contentType: 'sse' | 'text/event-stream' })` 创建）。
 * 仅允许 `statusCode: 200`（EventSource 非 200 会 fail connection）。
 * 固定 `skipEnvelope`：SSE 不可套 JSON 壳，与运行时 `text/event-stream` 跳过对齐，避免 envelope 冲掉 OpenAPI。
 */
export class WebSseResponseMiddleware<
  Content extends WebResponseSseContent | undefined = undefined,
> extends WebResponseMiddlewareBase<ResponseSseProps<Content>> {
  declare protected readonly options: WebSseResponseOptions<Content> & {
    skipEnvelope: true;
  };

  constructor(options: WebSseResponseOptions<Content>) {
    super({ ...options, skipEnvelope: true });
  }

  protected override openapi(): OpenApiInjector {
    return {
      onMethod: (methodItem) => {
        methodItem.responses ||= {};
        const { content, example } = this.options;
        this.applySkipEnvelopeExt(methodItem);
        const prev = methodItem.responses[200];

        // 空表与省略 content 同等处理（类型已禁 `{}`，运行时仍兜底，避免 oneOf: []）
        if (!content || Object.keys(content).length === 0) {
          const resItem: OpenAPI.ResponseObject =
            prev && !('$ref' in prev) ? prev : { description: '' };
          this.applyDescription(resItem);
          resItem.content = {
            'text/event-stream': example !== undefined ? { example } : {},
          };
          this.applyHeaders(resItem);
          methodItem.responses[200] = resItem;
          return;
        }

        const schemas = Object.entries(content).map(([event, token]) => {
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
        const itemSchema: OpenAPI.SchemaObject =
          schemas.length === 1 ? schemas[0]! : { oneOf: schemas };
        const resItem: OpenAPI.ResponseObject = {
          description: this.options.description ?? '',
          content: {
            'text/event-stream': {
              itemSchema,
              example,
            },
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
