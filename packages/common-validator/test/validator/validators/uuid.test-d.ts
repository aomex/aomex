import { type TypeEqual, expectType } from 'ts-expect';
import {
  UuidValidator as TargetValidator,
  Validator,
  UuidValidator,
  type TransformedValidator,
} from '../../../src';

type DefaultType = string;
const validator = new TargetValidator(['v4']);

// 可选
{
  const v = validator.optional();
  expectType<TargetValidator<any>>(v);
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
  expectType<TargetValidator<any>>(v);
  expectType<TypeEqual<DefaultType | null, Validator.Infer<typeof v>>>(true);
}

// optional + nullable → required
{
  const v = validator.optional().nullable().required();
  expectType<TypeEqual<DefaultType | null, Validator.Infer<typeof v>>>(true);
}

// 默认值
{
  const v = validator.optional().default('abc');
  expectType<TargetValidator<any>>(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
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

// 基类公开的 trim / length / match，Infer 不变
{
  const trimmed = validator.trim();
  expectType<TargetValidator<DefaultType>>(trimmed);
  const sized = validator.length(36);
  expectType<TargetValidator<DefaultType>>(sized);
  const matched = validator.match(/-/);
  expectType<TargetValidator<DefaultType>>(matched);
}

// 版本
{
  new UuidValidator(['v1']);
  new UuidValidator(['v2']);
  new UuidValidator(['v3']);
  new UuidValidator(['v4']);
  new UuidValidator(['v5']);
  new UuidValidator(['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8']);
  // @ts-expect-error
  new UuidValidator(['v16']);
  // @ts-expect-error
  new UuidValidator(['1']);
  // @ts-expect-error
  new UuidValidator(1);
}
