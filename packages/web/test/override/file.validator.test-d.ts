import { type TypeEqual, expectType } from 'ts-expect';
import { Validator, type TransformedValidator, rule } from '@aomex/common';
import { FileValidator as TargetValidator } from '../../src';

type DefaultType = TargetValidator.FormidableFile;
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
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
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

// 断言：基类公开，Infer 不变
{
  const v = validator.refine((value) => {
    expectType<TypeEqual<DefaultType, typeof value>>(true);
    return value.size >= 0;
  });
  expectType<TargetValidator<DefaultType>>(v);
  expectType<TypeEqual<DefaultType, Validator.Infer<typeof v>>>(true);
}

// 设置types
{
  validator.mimeTypes('.png');
  validator.mimeTypes('.jpg', '.png', '.gif');
  validator.mimeTypes('image/*');

  const v = validator.mimeTypes('.png');
  expectType<TargetValidator<DefaultType>>(v);
  const withFallback = v.fallbackToMimetype();
  expectType<TargetValidator<DefaultType>>(withFallback);
  expectType<TargetValidator<DefaultType>>(v.fallbackToMimetype(true));
  expectType<TargetValidator<DefaultType>>(v.fallbackToMimetype(false));
}

// 设置体积
{
  validator.maxSize(1024);
  validator.maxSize('15kb');
  validator.maxSize('15MB');

  const v = validator.maxSize(1024);
  expectType<TargetValidator<DefaultType>>(v);
}

// rule
{
  const v = rule.file();
  expectType<TargetValidator<DefaultType>>(v);
}
