import { Validator, type ValidatorToken, type OpenAPI, toDocument } from '@aomex/common';
import type { Exact } from '@aomex/internal-tools';
import type { OpenApiInjector } from '../override';
import type { Body } from '../http';
import type { HttpErrorProperties } from '../utils';
import {
  resolveResponseContentType,
  type EmptyStatus,
  type HttpStatus,
  type OKStatus,
  type RedirectStatus,
  type WebResponseMediaOptions,
} from './response-media';
import {
  WebResponseMiddlewareBase,
  type WebResponseCommonOptions,
} from './response-shared';

/** 未声明 content 时按 unknown，避免 `undefined` 落入 `Infer<never>` */
type InferResponseContent<Content> = [Content] extends [undefined]
  ? unknown
  : Content extends ValidatorToken
    ? Validator.Infer<Content>
    : unknown;

/** `response({ content })` 定制 `send` 的 body：对齐 Infer 且落在 Body 内 */
type ResponseSendBody<Content> = Extract<InferResponseContent<Content>, Body>;

type ResponseSendProps<Code extends HttpStatus, Content> = Code extends 200
  ? unknown extends InferResponseContent<Content>
    ? {
        /**
         * 来自response中间件定制的send()方法。200状态码可以忽略不写
         */
        send(statusCode: Code): void;
        send(): void;
      }
    : {
        /**
         * 来自response中间件定制的send()方法。200状态码可以忽略不写；
         * body 精确匹配 content 的 Infer（封闭对象禁止多余键）。
         */
        send<R extends ResponseSendBody<Content>>(
          statusCode: Code,
          body: Exact<ResponseSendBody<Content>, R>,
        ): void;
        send<R extends ResponseSendBody<Content>>(
          body: Exact<ResponseSendBody<Content>, R>,
        ): void;
      }
  : Code extends OKStatus
    ? unknown extends InferResponseContent<Content>
      ? {
          /**
           * 来自response中间件定制的send()方法
           */
          send(statusCode: Code): void;
        }
      : {
          /**
           * 来自response中间件定制的send()方法；
           * body 精确匹配 content 的 Infer（封闭对象禁止多余键）。
           */
          send<R extends ResponseSendBody<Content>>(
            statusCode: Code,
            body: Exact<ResponseSendBody<Content>, R>,
          ): void;
        }
    : Code extends EmptyStatus
      ? {
          /**
           * 来自response中间件定制的send()方法。空状态码无需响应数据
           */
          send(statusCode: Code): void;
          send(statusCode: Code, body: null): void;
        }
      : Code extends RedirectStatus
        ? {
            /**
             * 来自response中间件定制的redirect()方法
             */
            redirect(statusCode: Code, url: string): void;
          }
        : {
            /**
             * 来自response中间件定制的throw()方法
             */
            throw(
              statusCode: Code,
              message?: string | Error,
              properties?: HttpErrorProperties,
            ): never;
            throw(statusCode: Code, properties?: HttpErrorProperties): never;
          };

export interface WebHttpResponseOptions<
  Code extends HttpStatus,
  Content extends ValidatorToken | undefined = undefined,
  ContentType extends WebResponseMediaOptions['contentType'] = undefined,
>
  extends
    WebResponseCommonOptions,
    Omit<WebResponseMediaOptions, 'content' | 'contentType'> {
  statusCode: Code;
  contentType?: ContentType;
  content?: Content;
}

/**
 * 普通响应声明（send / redirect / throw）。
 * SSE 由内部 `WebSseResponseMiddleware` 处理，对外仍走 `response()`。
 */
export class WebHttpResponseMiddleware<
  Code extends HttpStatus,
  Content extends ValidatorToken | undefined = undefined,
  ContentType extends WebResponseMediaOptions['contentType'] = undefined,
> extends WebResponseMiddlewareBase<ResponseSendProps<Code, Content>> {
  declare protected readonly options: WebHttpResponseOptions<Code, Content, ContentType>;

  constructor(options: WebHttpResponseOptions<Code, Content, ContentType>) {
    super(options);
  }

  protected override openapi(): OpenApiInjector {
    return {
      onMethod: (methodItem) => {
        methodItem.responses ||= {};
        const { statusCode, content, example } = this.options;
        this.applySkipEnvelopeExt(methodItem);
        const prev = methodItem.responses[statusCode];

        // 无 content：4xx/5xx 整份借用 formatError 槽，再单点覆盖显式字段
        if (!content) {
          const borrowed = this.peekResponseFormat(methodItem, statusCode);
          const resItem: OpenAPI.ResponseObject =
            prev && !('$ref' in prev)
              ? prev
              : borrowed
                ? structuredClone(borrowed)
                : { description: '' };

          this.applyDescription(resItem);
          this.applyHeaders(resItem);
          methodItem.responses[statusCode] = resItem;
          return;
        }

        const mediaType = resolveResponseContentType({
          content,
          contentType: this.options.contentType,
        });
        const resItem: OpenAPI.ResponseObject = {
          description: this.options.description ?? '',
          content: {
            [mediaType]: {
              schema: toDocument(content).schema,
              example,
            },
          },
        };
        this.applyHeaders(resItem);
        methodItem.responses[statusCode] = resItem;
      },
    };
  }

  protected getContentType(): string {
    return resolveResponseContentType({
      content: this.options.content,
      contentType: this.options.contentType,
    });
  }
}
