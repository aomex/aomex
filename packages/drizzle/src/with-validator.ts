import { toValidator, Validator, type ValidatorToken } from '@aomex/common';
import type { $Type, ColumnBuilderBase } from 'drizzle-orm';

/** 挂在列 config 上的校验器标记，建表后仍能读到。 */
export const columnValidatorKey: unique symbol = Symbol('aomex.drizzle.columnValidator');

type ColumnBuilderData<TBuilder extends ColumnBuilderBase> = TBuilder['_'] extends {
  $type: infer TType;
}
  ? TType
  : TBuilder['_']['data'];

type NonNullableValidatorToken<TToken extends ValidatorToken> =
  null extends Validator.Infer<TToken>
    ? never
    : undefined extends Validator.Infer<TToken>
      ? never
      : TToken;

type CompatibleValidatorToken<
  TBuilder extends ColumnBuilderBase,
  TToken extends ValidatorToken,
> =
  Validator.Infer<TToken> extends ColumnBuilderData<TBuilder>
    ? TToken & NonNullableValidatorToken<TToken>
    : never;

type RuntimeColumnBuilder<TBuilder extends ColumnBuilderBase> = {
  config: Record<PropertyKey, unknown>;
  $type: <TType>() => $Type<TBuilder, TType>;
};

/**
 * 把校验器挂到已经配好的 Drizzle 列 builder 上，并用 `$type` 注入 Infer。
 * 先完成 `.notNull()` / `.array()` / `.default()` 等列配置，再包 `withValidator`。
 * Infer 须能赋给该列当前的 data，顶层为非空值；可空与缺省由列定义决定。
 */
export function withValidator<
  TBuilder extends ColumnBuilderBase,
  TToken extends ValidatorToken,
>(
  builder: TBuilder,
  token: TToken & CompatibleValidatorToken<TBuilder, TToken>,
): $Type<TBuilder, Validator.Infer<TToken>> {
  const columnBuilder = builder as TBuilder & RuntimeColumnBuilder<TBuilder>;
  columnBuilder.config[columnValidatorKey] = toValidator(token);
  return columnBuilder.$type<Validator.Infer<TToken>>();
}

/** 从已建好的列上取出挂上的校验器；没有标记则返回 undefined。 */
export function readColumnValidator(column: object): Validator | undefined {
  const config = (column as { config?: unknown }).config;
  if (!config || typeof config !== 'object') return undefined;
  const value = (config as Record<PropertyKey, unknown>)[columnValidatorKey];
  return value instanceof Validator ? value : undefined;
}
