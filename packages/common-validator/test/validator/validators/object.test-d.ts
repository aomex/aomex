import { type TypeEqual, expectType } from 'ts-expect';
import {
  rule,
  ObjectValidator as TargetValidator,
  StringValidator,
  Validator,
  type TransformedValidator,
} from '../../../src';

type DefaultType = { [K: string]: unknown };
const validator = new TargetValidator();

// 可选
{
  const v = validator.optional();
  expectType<TargetValidator<Validator.TObject | Validator.TOptional>>(v);
  expectType<TypeEqual<DefaultType | undefined, Validator.Infer<typeof v>>>(true);
}

// 必填（optional 的反向）
{
  const v = validator.optional().required();
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
}

// nullable
{
  const v = validator.nullable();
  expectType<TargetValidator<Validator.TObject | null>>(v);
  expectType<TypeEqual<DefaultType | null, Validator.Infer<typeof v>>>(true);
}

// optional + nullable → required
{
  const v = validator.optional().nullable().required();
  expectType<TypeEqual<DefaultType | null, Validator.Infer<typeof v>>>(true);
}

// 默认值
{
  const v = validator.optional().default({});
  expectType<
    TargetValidator<Validator.TObject | Validator.TOptional | Validator.TDefault>
  >(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
  const withRequired = v.required();
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof withRequired>>>(true);
}

// 严格模式
{
  const v = validator.strict();
  expectType<TargetValidator<Validator.TObject>>(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
  const deep = validator.deepStrict();
  expectType<TargetValidator<Validator.TObject>>(deep);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof deep>>>(true);
}

// 转换函数
{
  const v = validator.transform(async (data) => {
    expectType<TypeEqual<DefaultType, typeof data>>(true);
    return '';
  });
  expectType<TransformedValidator<string>>(v);
  expectType<TypeEqual<string, Validator.Infer<typeof v>>>(true);
  const optional = v.optional();
  expectType<TypeEqual<string | undefined, Validator.Infer<typeof optional>>>(true);
  const required = optional.required();
  expectType<TypeEqual<string, Validator.Infer<typeof required>>>(true);
}

// 文档
{
  const v = validator.docs({ title: '' });
  expectType<TargetValidator<Validator.TObject>>(v);
}

// additional
{
  const v1 = validator.additional();
  expectType<TypeEqual<TargetValidator<{ [K: string]: unknown }>, typeof v1>>(true);
  expectType<TypeEqual<{ [K: string]: unknown }, Validator.Infer<typeof v1>>>(true);
  type OpenAdditional = typeof v1 extends TargetValidator<any, any, infer A> ? A : never;
  expectType<TypeEqual<OpenAdditional, undefined>>(true);

  const additionalValue = rule.anyOf([rule.string(), rule.number()]);
  const v2 = validator.additional({
    value: additionalValue,
  });
  expectType<TypeEqual<{ [K: string]: string | number }, Validator.Infer<typeof v2>>>(
    true,
  );
  type Additional = typeof v2 extends TargetValidator<any, any, infer A> ? A : never;
  expectType<TypeEqual<Additional, typeof additionalValue>>(true);
  const refinedAdditional = v2.refine((value) => Object.keys(value).length > 0);
  type RefinedAdditional =
    typeof refinedAdditional extends TargetValidator<any, any, infer A> ? A : never;
  expectType<TypeEqual<RefinedAdditional, Additional>>(true);
  expectType<
    TypeEqual<{ [K: string]: string | number }, Validator.Infer<typeof refinedAdditional>>
  >(true);
  const flaggedAdditional = v2.optional().nullable();
  type FlaggedAdditional =
    typeof flaggedAdditional extends TargetValidator<any, any, infer A> ? A : never;
  expectType<TypeEqual<FlaggedAdditional, Additional>>(true);

  const v3 = validator.additional({
    key: /x/,
    value: rule.anyOf([rule.string(), rule.number()]),
  });
  expectType<TypeEqual<{ [K: string]: string | number }, Validator.Infer<typeof v3>>>(
    true,
  );

  const v4 = validator.additional({ key: /x/ });
  expectType<TypeEqual<{ [K: string]: unknown }, Validator.Infer<typeof v4>>>(true);

  const named = new TargetValidator<{ foo: string }, { foo: StringValidator<string> }>({
    foo: rule.string(),
  });
  const arrayValue = rule.array(rule.number());
  const v5 = named.additional({
    value: arrayValue,
  });
  expectType<
    TypeEqual<{ foo: string } & { [K: string]: number[] }, Validator.Infer<typeof v5>>
  >(true);
  type NamedProps = typeof v5 extends TargetValidator<any, infer P> ? P : never;
  type NamedAdditional = typeof v5 extends TargetValidator<any, any, infer A> ? A : never;
  expectType<TypeEqual<NamedProps['foo'], StringValidator<string>>>(true);
  expectType<TypeEqual<NamedAdditional, typeof arrayValue>>(true);

  // additional.value 嵌套裸对象
  {
    const v = new TargetValidator().additional({
      value: { id: rule.int() },
    });
    expectType<TypeEqual<{ [K: string]: { id: number } }, Validator.Infer<typeof v>>>(
      true,
    );
  }

  const v6 = new TargetValidator<{ foo: string }>({ foo: rule.string() })
    .optional()
    .additional({ value: rule.boolean() });
  expectType<
    TypeEqual<
      ({ foo: string } & { [K: string]: boolean }) | undefined,
      Validator.Infer<typeof v6>
    >
  >(true);

  const v7 = new TargetValidator<{ foo: string }>({ foo: rule.string() })
    .nullable()
    .additional({ value: rule.boolean() });
  expectType<
    TypeEqual<
      ({ foo: string } & { [K: string]: boolean }) | null,
      Validator.Infer<typeof v7>
    >
  >(true);

  const v8 = new TargetValidator().nullable().additional();
  expectType<TypeEqual<{ [K: string]: unknown } | null, Validator.Infer<typeof v8>>>(
    true,
  );

  const v9 = new TargetValidator().additional().nullable();
  expectType<TypeEqual<{ [K: string]: unknown } | null, Validator.Infer<typeof v9>>>(
    true,
  );

  const v10 = new TargetValidator().additional({ value: rule.string() }).nullable();
  expectType<TypeEqual<{ [K: string]: string } | null, Validator.Infer<typeof v10>>>(
    true,
  );
}
