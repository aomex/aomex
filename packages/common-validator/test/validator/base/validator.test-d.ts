import { rule, type TransformedValidator, type Validator } from '../../../src';
import { MockValidator } from '../../mock/mock-validator';
import { expectType, type TypeEqual } from 'ts-expect';

class MyClass {
  say(): string {
    return 'hello';
  }
}

{
  type v = Validator<Date | null>;
  expectType<TypeEqual<Validator.Infer<v>, Date | null>>(true);
}

{
  type Type = Validator.Infer<{
    a: Validator<Date>;
    b: Validator<Set<string>>;
    c: Validator<MyClass>;
  }>;
  expectType<TypeEqual<Type, { a: Date; b: Set<string>; c: MyClass }>>(true);
}

{
  type Type = Validator.Infer<{
    a: Validator<Date | Validator.TOptional>;
    b: Validator<Set<string>>;
    c: Validator<MyClass>;
  }>;
  expectType<TypeEqual<Type, { b: Set<string>; c: MyClass } & { a?: Date | undefined }>>(
    true,
  );
}

{
  type Type = Validator.Infer<{
    a: Validator<Date | Validator.TOptional>;
    b: Validator<Set<string> | Validator.TOptional>;
    c: Validator<MyClass | Validator.TOptional>;
  }>;
  expectType<
    TypeEqual<
      Type,
      {
        a?: Date | undefined;
        b?: Set<string> | undefined;
        c?: MyClass | undefined;
      }
    >
  >(true);
}

{
  type Type = Validator.Infer<{}>;
  expectType<TypeEqual<Type, {}>>(true);
}

// 基类公开的 strict / deepStrict / docs 不改 Infer，返回当前校验器
{
  const validator = new MockValidator();
  const strict = validator.strict();
  expectType<MockValidator>(strict);
  expectType<TypeEqual<unknown, Validator.Infer<typeof strict>>>(true);
  const loose = validator.strict(false);
  expectType<MockValidator>(loose);
  const deep = validator.deepStrict();
  expectType<MockValidator>(deep);
  expectType<TypeEqual<unknown, Validator.Infer<typeof deep>>>(true);
  const deepLoose = validator.deepStrict(false);
  expectType<MockValidator>(deepLoose);

  const documented = validator.docs({ title: 'mock' });
  expectType<MockValidator>(documented);
  const replaced = validator.docs({ title: 'mock' }, 'replace');
  expectType<MockValidator>(replaced);

  const asBase: Validator = validator;
  expectType<Validator>(asBase.strict());
  expectType<Validator>(asBase.deepStrict());
  expectType<Validator>(asBase.docs({ title: 'base' }));

  // @ts-expect-error strict 只接受 boolean
  validator.strict('yes');
  // @ts-expect-error deepStrict 只接受 boolean
  validator.deepStrict('yes');
  // @ts-expect-error docs 必须传入配置对象
  validator.docs();
  // @ts-expect-error docs 的 mode 只能是 merge / replace
  validator.docs({ title: 'mock' }, 'append');
}

// 基类公开的 transform 返回 TransformedValidator，Infer 跟转换结果走
{
  const validator = new MockValidator();
  const transformed = validator.transform((value) => {
    expectType<unknown>(value);
    return String(value);
  });
  expectType<TransformedValidator<string>>(transformed);
  expectType<TypeEqual<string, Validator.Infer<typeof transformed>>>(true);

  const asBase: Validator = validator;
  const fromBase = asBase.transform((value) => value);
  expectType<TransformedValidator<unknown>>(fromBase);

  validator.transform(
    // @ts-expect-error 转换函数必须可调用
    'not-a-function',
  );
}

// 泛型 Validator<T> 上的 transform 回调跟 T 走
{
  const generic: Validator<string> = rule.string();
  const transformed = generic.transform((value) => {
    expectType<TypeEqual<string, typeof value>>(true);
    return value.length;
  });
  expectType<TransformedValidator<number>>(transformed);
  expectType<TypeEqual<number, Validator.Infer<typeof transformed>>>(true);

  generic.transform(
    // @ts-expect-error 转换参数必须匹配当前 Infer
    (value: number) => value,
  );

  const refined = generic.refine((value) => {
    expectType<TypeEqual<string, typeof value>>(true);
    return value.length > 0;
  });
  expectType<Validator<string>>(refined);
  expectType<TypeEqual<string, Validator.Infer<typeof refined>>>(true);
  generic.refine(
    // @ts-expect-error 断言参数必须匹配当前 Infer
    (value: number) => value > 0,
  );
}
