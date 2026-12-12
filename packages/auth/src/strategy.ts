import type { OpenAPI } from '@aomex/common';
import {
  peekResponseFormat,
  statuses,
  type OpenApiInjector,
  type WebContext,
} from '@aomex/web';
import type { AuthError } from './auth-error';

/** 自动声明鉴权失败文档槽：借用 formatError，否则标准文案；已有声明不覆盖 */
export const ensureAuthErrorResponse = (
  methodItem: OpenAPI.OperationObject,
  statusCode: 401 | 403,
): void => {
  methodItem.responses ||= {};
  if (methodItem.responses[statusCode]) return;

  const borrowed = peekResponseFormat(methodItem, statusCode);
  const resItem: OpenAPI.ResponseObject = borrowed
    ? structuredClone(borrowed)
    : { description: '' };
  if (!resItem.description) {
    resItem.description = statuses.message[statusCode]!;
  }
  methodItem.responses[statusCode] = resItem;
};

export abstract class Strategy<
  Payload extends object | string | number,
  AuthorizeArgs extends any[] = any[],
> {
  protected abstract authenticate(
    ctx: WebContext,
  ): Payload | false | AuthError | Promise<Payload | false | AuthError>;

  protected abstract authorize(
    payload: Payload,
    ...args: AuthorizeArgs
  ): boolean | AuthError | Promise<boolean | AuthError>;

  protected openapi(): OpenApiInjector {
    return {
      onMethod(methodItem) {
        ensureAuthErrorResponse(methodItem, 401);
      },
    };
  }
}
