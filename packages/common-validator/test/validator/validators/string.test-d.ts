import { type TypeEqual, expectType } from 'ts-expect';
import {
  StringValidator as TargetValidator,
  Validator,
  type TransformedValidator,
} from '../../../src';

type DefaultType = string;
const validator = new TargetValidator();

// 可选
{
  const v = validator.optional();
  expectType<TargetValidator<any>>(v);
  expectType<TypeEqual<DefaultType | undefined, Validator.Infer<typeof v>>>(true);
}

// 必填（optional 的反向）
{
  const v = validator.optional().required();
  expectType<TargetValidator<any>>(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
  // 已是必填再 required：Infer 不变
  const again = validator.required();
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof again>>>(true);
}

// nullable
{
  const v = validator.nullable();
  expectType<TargetValidator<any>>(v);
  expectType<TypeEqual<DefaultType | null, Validator.Infer<typeof v>>>(true);
}

// optional + nullable → required：去掉 undefined，保留 null
{
  const v = validator.optional().nullable().required();
  expectType<TypeEqual<DefaultType | null, Validator.Infer<typeof v>>>(true);
  expectType<TypeEqual<DefaultType | null | undefined, Validator.Infer<typeof v>>>(false);
}

// 默认值
{
  const v = validator.optional().default('abc');
  expectType<TargetValidator<any>>(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
  // 有 default 时 required 类型仍必有值（运行时 no-op）
  const withRequired = v.required();
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof withRequired>>>(true);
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
  expectType<TargetValidator<DefaultType>>(v);
}

// 严格模式：基类公开，Infer 不变
{
  const v = validator.strict();
  expectType<TargetValidator<DefaultType>>(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
}

// 长度
{
  const v1 = validator.length(2);
  expectType<TargetValidator<DefaultType>>(v1);
  const v2 = validator.length({ min: 2 });
  expectType<TargetValidator<DefaultType>>(v2);
  const v3 = validator.length({ max: 3, min: 2 });
  expectType<TargetValidator<DefaultType>>(v3);
  // @ts-expect-error length 不接受字符串
  validator.length('2');
}

// 修剪空格
{
  const v1 = validator.trim();
  expectType<TargetValidator<DefaultType>>(v1);
  const v2 = validator.trim(false);
  expectType<TargetValidator<DefaultType>>(v2);
  // @ts-expect-error trim 只接受 boolean
  validator.trim('yes');
}

// 匹配正则
{
  const v1 = validator.match(/x/);
  expectType<TargetValidator<DefaultType>>(v1);
  // @ts-expect-error match 必须传入正则
  validator.match('x');
}

// 允许空字符串
{
  const v1 = validator.allowEmptyString();
  expectType<TargetValidator<DefaultType>>(v1);
}

// 自定义断言
{
  const v = validator.refine((value) => value.length > 0);
  expectType<TargetValidator<DefaultType>>(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
  const afterTransform = validator
    .transform((value) => value.length)
    .refine((n) => n > 0);
  expectType<TypeEqual<number, Validator.Infer<typeof afterTransform>>>(true);
}
