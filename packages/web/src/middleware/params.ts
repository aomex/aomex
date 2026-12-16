import {
  middleware,
  validate,
  Validator,
  ValidateDeniedError,
  ValidatorSchema,
  toDocument,
  type ValidatorFieldTable,
  type ValidatorToken,
} from '@aomex/common';
import type { WebMiddleware } from '../override';
import { HttpError } from '../utils';

/**
 * 验证请求路径参数
 */
export const params = <T extends ValidatorFieldTable | ValidatorSchema<any>>(
  fields: T,
): WebMiddleware<{ readonly params: Validator.Infer<T> }> => {
  return middleware.web({
    fn: async (ctx, next) => {
      try {
        ctx.params = await validate(ctx.request.params, fields);
      } catch (e) {
        if (e instanceof ValidateDeniedError) {
          return ctx.throw(422, e);
        }
        if (e instanceof HttpError) {
          throw e;
        }
        ctx.throw(500, Error.isError(e) ? e : new Error(String(e)));
      }
      return next();
    },
    openapi: {
      onMethod(methodItem) {
        methodItem.parameters ||= [];
        Object.entries(
          (fields instanceof ValidatorSchema ? fields['rules'] : fields) as {
            [key: string]: ValidatorToken;
          },
        ).forEach(([name, validator]) => {
          const validatorDocument = toDocument(validator);
          methodItem.parameters!.push({
            name,
            in: 'path',
            ...validatorDocument,
            // path必填参数
            required: validatorDocument.required === true,
          });
        });
      },
    },
  });
};
