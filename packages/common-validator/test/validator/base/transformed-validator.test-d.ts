import { type TypeEqual, expectType } from 'ts-expect';
import {
  StringValidator,
  Validator,
  rule,
  type TransformedValidator,
} from '../../../src';

const transformed = new StringValidator().transform((value) => value.length);

// 公开链仍返回 TransformedValidator，Infer 跟转换结果走
{
  expectType<TransformedValidator<number>>(transformed);
  expectType<TypeEqual<number, Validator.Infer<typeof transformed>>>(true);

  const documented = transformed.docs({ title: 'len' });
  expectType<TransformedValidator<number>>(documented);

  const strict = transformed.strict();
  expectType<TransformedValidator<number>>(strict);
  expectType<TypeEqual<number, Validator.Infer<typeof strict>>>(true);

  const deep = transformed.deepStrict();
  expectType<TransformedValidator<number>>(deep);
  expectType<TypeEqual<number, Validator.Infer<typeof deep>>>(true);

  const optional = transformed.optional();
  expectType<TransformedValidator<number | Validator.TOptional>>(optional);
  expectType<TypeEqual<number | undefined, Validator.Infer<typeof optional>>>(true);

  const required = optional.required();
  expectType<TransformedValidator<number>>(required);
  expectType<TypeEqual<number, Validator.Infer<typeof required>>>(true);

  const nullable = transformed.nullable();
  expectType<TransformedValidator<number | null>>(nullable);
  expectType<TypeEqual<number | null, Validator.Infer<typeof nullable>>>(true);

  const refined = transformed.refine((value) => {
    expectType<TypeEqual<number, typeof value>>(true);
    return value > 0;
  });
  expectType<TransformedValidator<number>>(refined);

  const piped = transformed.transform((value) => {
    expectType<TypeEqual<number, typeof value>>(true);
    return String(value);
  });
  expectType<TransformedValidator<string>>(piped);
  expectType<TypeEqual<string, Validator.Infer<typeof piped>>>(true);
}

// transform 之后 optional / nullable，refine 与再一次 transform 都能看到空值
{
  const optional = transformed.optional();
  const refined = optional.refine((value) => {
    expectType<TypeEqual<number | undefined, typeof value>>(true);
    return value === undefined || value > 0;
  });
  expectType<TransformedValidator<number | Validator.TOptional>>(refined);

  const next = optional.transform((value) => {
    expectType<TypeEqual<number | undefined, typeof value>>(true);
    return value ?? 0;
  });
  expectType<TypeEqual<number, Validator.Infer<typeof next>>>(true);

  const nullable = transformed.nullable();
  nullable.refine((value) => {
    expectType<TypeEqual<number | null, typeof value>>(true);
    return value !== null;
  });
  nullable.transform((value) => {
    expectType<TypeEqual<number | null, typeof value>>(true);
    return value ?? 0;
  });
}

// 原类型方法与按输入填缺省不再暴露
{
  // @ts-expect-error transform 之后不能再 length
  transformed.length(1);
  // @ts-expect-error transform 之后不能再 match
  transformed.match(/x/);
  // @ts-expect-error transform 之后不能再 trim
  transformed.trim();
  // @ts-expect-error transform 之后不能再 allowEmptyString
  transformed.allowEmptyString();
  // @ts-expect-error transform 之后不能再 default
  transformed.default(1);

  const numeric = rule.number().transform((value) => value + 1);
  // @ts-expect-error transform 之后不能再 min
  numeric.min(1);
  // @ts-expect-error transform 之后不能再 max
  numeric.max(10);
}

// 非法入参
{
  transformed.refine(
    // @ts-expect-error 断言参数必须匹配转换后的 Infer
    (value: string) => value.length > 0,
  );
  transformed.transform(
    // @ts-expect-error 转换参数必须匹配转换后的 Infer
    (value: string) => value.length,
  );
  transformed.optional().refine(
    // @ts-expect-error optional 之后断言参数必须包含 undefined
    (value: number) => value > 0,
  );
}

// 类型标记：可识别 transform 之后的校验器，且仍可当作普通 Validator 使用
{
  type IsTransformed<T> = T extends TransformedValidator<any> ? true : false;
  expectType<TypeEqual<IsTransformed<typeof transformed>, true>>(true);
  expectType<TypeEqual<IsTransformed<ReturnType<typeof transformed.optional>>, true>>(
    true,
  );
  expectType<TypeEqual<IsTransformed<StringValidator>, false>>(true);
  expectType<TypeEqual<IsTransformed<ReturnType<typeof rule.stream>>, false>>(true);
  expectType<TypeEqual<IsTransformed<Validator>, false>>(true);
  expectType<Validator>(transformed);
  expectType<Validator<number>>(transformed);
  // @ts-expect-error 未转换的校验器不能当作 TransformedValidator
  expectType<TransformedValidator<string>>(rule.string());
  // @ts-expect-error 标记不对外暴露
  transformed._transformed_validator_;
}
