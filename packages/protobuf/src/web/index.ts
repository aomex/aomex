import { middleware, rule } from '@aomex/common';
import {
  response as webResponse,
  type OKStatus,
  type WebMiddleware,
  type WebResponseMiddleware,
} from '@aomex/web';
import type { BufferValidator } from '@aomex/common';
import type { Infer, Message } from '../lib/message';
import { readRawBody } from '../lib/read-raw-body';
import { i18n } from '../i18n/index';

const PROTOBUF_TYPES = [
  'application/protobuf',
  'application/x-protobuf',
  'application/vnd.google.protobuf',
] as const;

const RESPONSE_CONTENT_TYPE = 'application/protobuf' as const;

const DEFAULT_MAX_SIZE = 1024 * 1024;

export interface WebMessageOptions {
  /** 请求体上限（字节）。默认 1MiB */
  maxSize?: number;
}

export interface ProtobufResponseOptions<Code extends OKStatus = 200> {
  statusCode: Code;
  description?: string;
  example?: unknown;
}

type ProtobufResponseMiddleware<Code extends OKStatus> = WebResponseMiddleware<
  Code,
  BufferValidator,
  typeof RESPONSE_CONTENT_TYPE
>;

export type WebMessage<T extends object> = Message<T> & {
  web(options?: WebMessageOptions): WebMiddleware<{ readonly protobuf: T }>;
  /**
   * OpenAPI 出站声明：`application/protobuf` + binary，并自动 `skipEnvelope`。
   */
  response<Code extends OKStatus>(
    options: ProtobufResponseOptions<Code>,
  ): ProtobufResponseMiddleware<Code>;
};

/**
 * 为消息挂上 `web()` / `response()`：
 * - `web()`：解码 HTTP body → `ctx.protobuf`；Buffer 出站自动补 Content-Type
 * - `response()`：OpenAPI 出站声明（自动 skipEnvelope）
 */
export const withWeb = <M extends Message<object>>(
  msg: M,
  defaults: WebMessageOptions = {},
): M & WebMessage<Infer<M>> => {
  type T = Infer<M>;
  const web = (
    options: WebMessageOptions = {},
  ): WebMiddleware<{
    readonly protobuf: T;
  }> => {
    const maxSize = options.maxSize ?? defaults.maxSize ?? DEFAULT_MAX_SIZE;
    return middleware.web({
      fn: async (ctx, next) => {
        if (!ctx.request.matchContentType(...PROTOBUF_TYPES)) {
          ctx.throw(415, i18n.t('invalid_content_type'));
        }
        let buf: Buffer;
        try {
          buf = await readRawBody(ctx.request, maxSize);
        } catch (e) {
          ctx.throw(413, e as Error);
          return;
        }
        try {
          (ctx as { protobuf: T }).protobuf = (await msg.decode(buf)) as T;
        } catch (e) {
          ctx.throw(400, e as Error);
        }
        await next();
        if (Buffer.isBuffer(ctx.response.body)) {
          const current = ctx.response.contentType;
          if (!current || current === 'application/octet-stream') {
            ctx.response.contentType = RESPONSE_CONTENT_TYPE;
          }
        }
      },
      openapi: {
        onMethod(methodItem) {
          methodItem.requestBody = {
            required: true,
            content: {
              [RESPONSE_CONTENT_TYPE]: {
                schema: {
                  type: 'string',
                  format: 'binary',
                  description: msg.typeName,
                },
              },
            },
          };
        },
      },
    });
  };

  const response = <Code extends OKStatus>(
    options: ProtobufResponseOptions<Code>,
  ): ProtobufResponseMiddleware<Code> =>
    webResponse({
      statusCode: options.statusCode,
      contentType: RESPONSE_CONTENT_TYPE,
      content: rule.buffer(),
      description: options.description ?? msg.typeName,
      example: options.example,
      skipEnvelope: true,
    }) as ProtobufResponseMiddleware<Code>;

  return Object.assign(msg, { web, response }) as M & WebMessage<T>;
};
