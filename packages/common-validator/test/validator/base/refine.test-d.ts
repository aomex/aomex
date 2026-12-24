import { type TypeEqual, expectType } from 'ts-expect';
import {
  StringValidator,
  Validator,
  rule,
  type TransformedValidator,
} from '../../../src';

const validator = new StringValidator();

// 普通断言不改变 Infer，仍可继续链式调用
{
  const v = validator.refine((value) => {
    expectType<TypeEqual<string, typeof value>>(true);
    return value.length > 0;
  });
  expectType<StringValidator<string>>(v);
  expectType<TypeEqual<string, Validator.Infer<typeof v>>>(true);
  expectType<StringValidator<string>>(v.length(2));
}

// 类型谓词写法仍接受，但不改变 Infer
{
  const v = validator.refine((value): value is 'on' | 'off' => {
    return value === 'on' || value === 'off';
  });
  expectType<StringValidator<string>>(v);
  expectType<TypeEqual<string, Validator.Infer<typeof v>>>(true);
}

// optional：断言能看到 undefined
{
  const optional = validator.optional();
  const v = optional.refine((value) => {
    expectType<TypeEqual<string | undefined, typeof value>>(true);
    return value === undefined || value === 'ok';
  });
  expectType<TypeEqual<string | undefined, Validator.Infer<typeof v>>>(true);
  optional.refine(
    // @ts-expect-error optional 之后不能把断言参数收成 string
    (value: string) => value.length > 0,
  );
}

// nullable：断言能看到 null
{
  const nullable = validator.nullable();
  const v = nullable.refine((value) => {
    expectType<TypeEqual<string | null, typeof value>>(true);
    return value !== null;
  });
  expectType<TypeEqual<string | null, Validator.Infer<typeof v>>>(true);
}

// optional + nullable
{
  const flagged = validator.optional().nullable();
  const v = flagged.refine((value) => {
    expectType<TypeEqual<string | null | undefined, typeof value>>(true);
    return value !== null;
  });
  expectType<TypeEqual<string | null | undefined, Validator.Infer<typeof v>>>(true);
}

// 调用当时的形态：第一次 optional 后 refine 看到 undefined，required 后再 refine 只看到 string
{
  const first = validator.optional().refine((value) => {
    expectType<TypeEqual<string | undefined, typeof value>>(true);
    return true;
  });
  const required = first.required();
  expectType<TypeEqual<string, Validator.Infer<typeof required>>>(true);
  const second = required.refine((value) => {
    expectType<TypeEqual<string, typeof value>>(true);
    return value.length > 0;
  });
  const again = second.optional();
  expectType<TypeEqual<string | undefined, Validator.Infer<typeof again>>>(true);
}

// default 后 Infer 仍是原值类型
{
  const v = validator.default('a').refine((value) => value.length > 0);
  expectType<TypeEqual<string, Validator.Infer<typeof v>>>(true);
}

// refine 之后仍可 transform，Infer 变为转换结果
{
  const v = validator
    .refine((value) => value.length > 0)
    .transform((value) => value.length);
  expectType<TransformedValidator<number>>(v);
  expectType<TypeEqual<number, Validator.Infer<typeof v>>>(true);
}

// 自定义文案可选
{
  const v = validator.refine((value) => value.length > 0, 'empty');
  expectType<StringValidator<string>>(v);
}

// 文案函数看到当前值，无参函数也可
{
  const withValue = validator.refine(
    (value) => value.length > 0,
    (value) => {
      expectType<TypeEqual<string, typeof value>>(true);
      return `${value} empty`;
    },
  );
  expectType<StringValidator<string>>(withValue);

  const lazy = validator.refine(
    (value) => value.length > 0,
    () => 'empty',
  );
  expectType<StringValidator<string>>(lazy);
}

// nullable 文案函数能看到 null
{
  const v = validator.nullable().refine(
    (value) => value !== null,
    (value) => {
      expectType<TypeEqual<string | null, typeof value>>(true);
      return 'bad';
    },
  );
  expectType<TypeEqual<string | null, Validator.Infer<typeof v>>>(true);
}

// optional 文案函数能看到 undefined
{
  const v = validator.optional().refine(
    (value) => value === 'ok',
    (value) => {
      expectType<TypeEqual<string | undefined, typeof value>>(true);
      return 'bad';
    },
  );
  expectType<TypeEqual<string | undefined, Validator.Infer<typeof v>>>(true);
}

// rule.string() 同样暴露 refine
{
  const v = rule.string().refine((value) => value.length > 0);
  expectType<TypeEqual<string, Validator.Infer<typeof v>>>(true);
}

// 其它形态：number / array / object / tuple / anyOf
{
  const n = rule.number().refine((value) => value > 0);
  expectType<TypeEqual<number, Validator.Infer<typeof n>>>(true);

  const arr = rule.array(rule.string()).refine((value) => value.length > 0);
  expectType<TypeEqual<string[], Validator.Infer<typeof arr>>>(true);

  const obj = rule.object({ id: rule.int() }).refine((value) => value.id > 0);
  expectType<TypeEqual<{ id: number }, Validator.Infer<typeof obj>>>(true);

  const tuple = rule.tuple([rule.string()]).refine((value) => value.length === 1);
  expectType<TypeEqual<[string], Validator.Infer<typeof tuple>>>(true);

  const anyOf = rule
    .anyOf([rule.string(), rule.number()])
    .refine((value) => value !== '');
  expectType<TypeEqual<string | number, Validator.Infer<typeof anyOf>>>(true);

  const anyOfNull = rule.anyOf([rule.literal(null), rule.string()]).refine((value) => {
    expectType<TypeEqual<null | string, typeof value>>(true);
    return value !== null;
  });
  expectType<TypeEqual<null | string, Validator.Infer<typeof anyOfNull>>>(true);

  const anyOfNullableChild = rule
    .anyOf([rule.string().nullable(), rule.int()])
    .refine((value) => {
      expectType<TypeEqual<string | null | number, typeof value>>(true);
      return value !== null;
    });
  expectType<
    TypeEqual<string | null | number, Validator.Infer<typeof anyOfNullableChild>>
  >(true);

  const allOfOneNullable = rule
    .allOf([rule.string().nullable(), rule.string()])
    .refine((value) => {
      expectType<TypeEqual<string, typeof value>>(true);
      return value.length > 0;
    });
  expectType<TypeEqual<string, Validator.Infer<typeof allOfOneNullable>>>(true);

  const allOfBothNullable = rule
    .allOf([rule.string().nullable(), rule.string().nullable()])
    .refine((value) => {
      expectType<TypeEqual<string | null, typeof value>>(true);
      return value !== null;
    });
  expectType<TypeEqual<string | null, Validator.Infer<typeof allOfBothNullable>>>(true);

  const anyOfTransformAway = rule
    .anyOf([
      rule
        .string()
        .nullable()
        .transform((value) => value ?? 'x'),
      rule.int(),
    ])
    .refine((value) => {
      expectType<TypeEqual<string | number, typeof value>>(true);
      return typeof value === 'string' ? value.length > 0 : value > 0;
    });
  expectType<TypeEqual<string | number, Validator.Infer<typeof anyOfTransformAway>>>(
    true,
  );
}

// 非法入参
{
  // @ts-expect-error 断言参数类型必须匹配当前 Infer
  validator.refine((value: number) => value > 0);
  // @ts-expect-error 缺少断言函数
  validator.refine();
  // @ts-expect-error 文案必须是字符串或函数
  validator.refine((value) => value.length > 0, 1);
  validator.refine(
    (value) => value.length > 0,
    // @ts-expect-error 文案函数参数类型必须匹配当前 Infer
    (value: number) => String(value),
  );
  validator.refine(
    (value) => value.length > 0,
    // @ts-expect-error 文案函数必须返回字符串
    () => 1,
  );
  // @ts-expect-error 不能把 string 校验器的 refine 当成无参
  validator.refine(true);
}

// transform 之后仍可 refine，看到的是转换结果
{
  const v = validator
    .transform((value) => value.length)
    .refine((value) => {
      expectType<TypeEqual<number, typeof value>>(true);
      return value > 0;
    });
  expectType<TransformedValidator<number>>(v);
  expectType<TypeEqual<number, Validator.Infer<typeof v>>>(true);
  validator
    .transform((value) => value.length)
    .refine(
      // @ts-expect-error 断言参数类型必须匹配转换后的 Infer
      (value: string) => value.length > 0,
    );
}

// 连续 transform 按顺序改写，后一次看到前一次的结果
{
  const v = validator
    .transform((value) => value.length)
    .transform((value) => {
      expectType<TypeEqual<number, typeof value>>(true);
      return String(value);
    });
  expectType<TransformedValidator<string>>(v);
  expectType<TypeEqual<string, Validator.Infer<typeof v>>>(true);
}

// transform 之后仍可 optional / nullable / required，原类型方法不再暴露
{
  const transformed = validator.transform((value) => value.length);
  const optional = transformed.optional();
  expectType<TypeEqual<number | undefined, Validator.Infer<typeof optional>>>(true);
  const nullable = transformed.nullable();
  expectType<TypeEqual<number | null, Validator.Infer<typeof nullable>>>(true);
  const required = optional.required();
  expectType<TypeEqual<number, Validator.Infer<typeof required>>>(true);
  // @ts-expect-error transform 之后不能再按字符串做 length
  transformed.length(1);
  // @ts-expect-error transform 之后不能再按输入类型 default
  transformed.default(1);
}

// refine 写在 optional / nullable 之前时，断言参数仍是当时的非空类型
{
  const refined = validator.refine((value) => {
    expectType<TypeEqual<string, typeof value>>(true);
    return value.length > 0;
  });
  const afterOptional = refined.optional();
  expectType<TypeEqual<string | undefined, Validator.Infer<typeof afterOptional>>>(true);
  const afterNullable = refined.nullable();
  expectType<TypeEqual<string | null, Validator.Infer<typeof afterNullable>>>(true);
}

// optional 后再 required，第二次 refine 只看到原类型
{
  const first = validator.optional().refine((value) => {
    expectType<TypeEqual<string | undefined, typeof value>>(true);
    return true;
  });
  const second = first.required().refine((value) => {
    expectType<TypeEqual<string, typeof value>>(true);
    return value.length > 0;
  });
  expectType<TypeEqual<string, Validator.Infer<typeof second>>>(true);
}

// optional / nullable 之后 transform 能看到空值
{
  const optional = validator.optional().transform((value) => {
    expectType<TypeEqual<string | undefined, typeof value>>(true);
    return value ?? '';
  });
  expectType<TypeEqual<string, Validator.Infer<typeof optional>>>(true);

  const nullable = validator.nullable().transform((value) => {
    expectType<TypeEqual<string | null, typeof value>>(true);
    return value ?? '';
  });
  expectType<TypeEqual<string, Validator.Infer<typeof nullable>>>(true);

  const both = validator
    .optional()
    .nullable()
    .transform((value) => {
      expectType<TypeEqual<string | null | undefined, typeof value>>(true);
      return value ?? '';
    });
  expectType<TypeEqual<string, Validator.Infer<typeof both>>>(true);

  validator.optional().transform(
    // @ts-expect-error optional 之后不能把转换参数收成 string
    (value: string) => value.length,
  );
  validator.nullable().transform(
    // @ts-expect-error nullable 之后不能把转换参数收成 string
    (value: string) => value.length,
  );
}

// default 之后 transform 看不到 undefined
{
  const v = validator.default('a').transform((value) => {
    expectType<TypeEqual<string, typeof value>>(true);
    return value.length;
  });
  expectType<TypeEqual<number, Validator.Infer<typeof v>>>(true);
}

// transform 之后再 optional / nullable，后续 refine 能看到对应空值
{
  const optional = validator
    .transform((value) => value.length)
    .optional()
    .refine((value) => {
      expectType<TypeEqual<number | undefined, typeof value>>(true);
      return value === undefined || value > 0;
    });
  expectType<TypeEqual<number | undefined, Validator.Infer<typeof optional>>>(true);

  const nullable = validator
    .transform((value) => value.length)
    .nullable()
    .refine((value) => {
      expectType<TypeEqual<number | null, typeof value>>(true);
      return value !== null;
    });
  expectType<TypeEqual<number | null, Validator.Infer<typeof nullable>>>(true);

  validator
    .transform((value) => value.length)
    .optional()
    .refine(
      // @ts-expect-error transform 后再 optional，断言参数必须包含 undefined
      (value: number) => value > 0,
    );
}

// transform 非法入参
{
  validator.transform(
    // @ts-expect-error 转换参数类型必须匹配当前 Infer
    (value: number) => value,
  );
  // @ts-expect-error 缺少转换函数
  validator.transform();
}

// literal(null) 的 refine / transform 都能看到 null
{
  const refined = rule.literal(null).refine((value) => {
    expectType<TypeEqual<null, typeof value>>(true);
    return value === null;
  });
  expectType<TypeEqual<null, Validator.Infer<typeof refined>>>(true);

  const transformed = rule.literal(null).transform((value) => {
    expectType<TypeEqual<null, typeof value>>(true);
    return value === null;
  });
  expectType<TypeEqual<boolean, Validator.Infer<typeof transformed>>>(true);
}

// oneOf 的 refine 看到联合类型
{
  const v = rule.oneOf([rule.string(), rule.int()]).refine((value) => {
    expectType<TypeEqual<string | number, typeof value>>(true);
    return value !== '';
  });
  expectType<TypeEqual<string | number, Validator.Infer<typeof v>>>(true);
}
