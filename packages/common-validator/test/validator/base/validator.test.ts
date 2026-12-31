import { describe, expect, test } from 'vitest';
import { MockValidator } from '../../mock/mock-validator';
import {
  AllOfValidator,
  AnyOfValidator,
  ArrayValidator,
  IntValidator,
  LiteralValidator,
  NumberValidator,
  ObjectValidator,
  OneOfValidator,
  StringValidator,
  TupleValidator,
  ValidateResult,
  Validator,
} from '../../../src';
import sleep from 'sleep-promise';

describe('链式调用返回新的实例', () => {
  const validator = new MockValidator();

  test('strict', () => {
    const v1 = validator.strict();
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
    expect(v1['config'].strict).toBe(true);
    expect(validator.strict(false)['config'].strict).toBe(false);
  });

  test('strict 只改当前验证器，不传给子验证器', async () => {
    const nested = new ObjectValidator({
      age: new IntValidator(),
    }).strict();

    expect(nested['config'].strict).toBe(true);
    expect(nested['config'].properties!['age']!['config'].strict).toBe(false);
    await expect(nested['validate']({ age: '1' })).resolves.toStrictEqual(
      ValidateResult.accept({ age: 1 }),
    );
    await expect(nested['validate']('{"age":1}', '', 'LABEL')).resolves.toMatchObject({
      errors: expect.any(Array),
    });
  });

  test('deepStrict 传给全部子验证器', async () => {
    const nested = new ObjectValidator({
      age: new IntValidator(),
      loose: new IntValidator().strict(false),
    }).deepStrict();

    expect(nested['config'].properties!['age']!['config'].strict).toBe(true);
    expect(nested['config'].properties!['loose']!['config'].strict).toBe(true);
    await expect(nested['validate']({ age: 1, loose: 2 })).resolves.toStrictEqual(
      ValidateResult.accept({ age: 1, loose: 2 }),
    );
    await expect(nested['validate']({ age: '1', loose: 2 })).resolves.toMatchObject({
      errors: expect.any(Array),
    });
  });

  test('strict 不改写原子验证器', () => {
    const age = new IntValidator();
    const nested = new ObjectValidator({ age });
    nested.strict();
    nested.deepStrict();
    expect(age['config'].strict).toBe(false);
    expect(nested['config'].properties!['age']).toBe(age);
  });

  test('strict 下空字符串算已给出的值', async () => {
    const required = new MockValidator().strict();
    await expect(required['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    await expect(required['validate'](undefined, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL为必填项'],
    });
    await expect(required['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL为必填项'],
    });

    await expect(required['optional']()['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    await expect(required['default']('x')['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    await expect(required['default']('x')['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('x'),
    );

    await expect(
      required.strict(false)['validate']('', '', 'LABEL'),
    ).resolves.toStrictEqual({
      errors: ['LABEL为必填项'],
    });
  });

  test('父级 strict 时，子规则仍把空串当缺省', async () => {
    const nested = new ObjectValidator({
      name: new StringValidator(),
      nick: new StringValidator(),
    }).strict();

    await expect(nested['validate']({ name: '', nick: 'neo' }, '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "name为必填项",
        ],
      }
    `);
  });

  test('deepStrict 时嵌套字符串接受空串', async () => {
    const nested = new ObjectValidator({
      name: new StringValidator(),
      nick: new StringValidator().strict(false),
    }).deepStrict();

    await expect(nested['validate']({ name: '', nick: '' })).resolves.toStrictEqual(
      ValidateResult.accept({ name: '', nick: '' }),
    );
  });

  test('deepStrict 递归数组、元组、组合器与附加字段', async () => {
    const array = new ArrayValidator(new IntValidator()).deepStrict();
    await expect(array['validate'](['1'])).resolves.toMatchObject({
      errors: expect.any(Array),
    });

    const tuple = new TupleValidator([new IntValidator()]).deepStrict();
    await expect(tuple['validate'](['1'])).resolves.toMatchObject({
      errors: expect.any(Array),
    });

    const oneOf = new OneOfValidator([
      new IntValidator(),
      new LiteralValidator('x'),
    ]).deepStrict();
    await expect(oneOf['validate']('1')).resolves.toMatchObject({
      errors: expect.any(Array),
    });

    const bag = new ObjectValidator()
      .additional({ value: new IntValidator() })
      .deepStrict();
    await expect(bag['validate']({ n: '1' })).resolves.toStrictEqual(
      ValidateResult.accept({}),
    );

    expect(new ObjectValidator().deepStrict()['config'].strict).toBe(true);
    expect(new ObjectValidator().additional().deepStrict()['config'].keepAdditional).toBe(
      true,
    );
    expect(new ArrayValidator().deepStrict()['config'].itemValidator).toBeUndefined();
    expect(
      new ArrayValidator(new IntValidator()).strict()['config'].itemValidator!['config']
        .strict,
    ).toBe(false);

    const rest = new TupleValidator([new IntValidator()])
      .rest(new IntValidator())
      .deepStrict();
    await expect(rest['validate']([1, '2'])).resolves.toMatchObject({
      errors: expect.any(Array),
    });

    const allOf = new AllOfValidator([
      new IntValidator(),
      new IntValidator().min(0),
    ]).deepStrict();
    await expect(allOf['validate']('1')).resolves.toMatchObject({
      errors: expect.any(Array),
    });
    const anyOf = new AnyOfValidator([
      new IntValidator(),
      new LiteralValidator('x'),
    ]).deepStrict();
    await expect(anyOf['validate']('1')).resolves.toMatchObject({
      errors: expect.any(Array),
    });
  });

  test('default', () => {
    const v1 = validator['default']('');
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
  });

  test('docs', () => {
    const v1 = validator.docs({ title: 'a' });
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
    expect(v1['config'].docs).toEqual({ title: 'a' });
  });

  test('optional', () => {
    const v1 = validator['optional']();
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
  });

  test('required', () => {
    const v1 = validator['required']();
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
  });

  test('nullable', () => {
    const v1 = validator['nullable']();
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
  });

  test('transform', () => {
    const v1 = validator.transform(() => {});
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
  });

  test('refine', () => {
    const v1 = validator.refine(() => true);
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
  });

  test('transform 之后仍可 docs / strict / deepStrict', () => {
    const v1 = validator
      .transform((data) => data)
      .docs({ title: 't' })
      .strict();
    expect(v1).toBeInstanceOf(MockValidator);
    expect(v1).not.toBe(validator);
    expect(v1['config'].docs).toEqual({ title: 't' });
    expect(v1['config'].strict).toBe(true);
    expect(v1.deepStrict()['config'].strict).toBe(true);
  });
});

describe('transform()', () => {
  test('正常执行指定的transform函数', async () => {
    const validator = new MockValidator().transform((data) => data + '-hello');
    const result = await validator['validate']('test');
    expect(result).toStrictEqual(ValidateResult.accept('test-hello'));
  });

  test('可选的情况下也要执行transform', async () => {
    const validator = new MockValidator()
      ['optional']()
      .transform((data) => data + '-hello');
    const result1 = await validator['validate'](undefined);
    expect(result1).toStrictEqual(ValidateResult.accept('undefined-hello'));
    const result2 = await validator['validate']('');
    expect(result2).toStrictEqual(ValidateResult.accept('undefined-hello'));
    const result3 = await validator['validate'](null);
    expect(result3).toStrictEqual(ValidateResult.accept('undefined-hello'));
  });

  test('开启nullable时也要执行transform', async () => {
    const validator = new MockValidator()
      ['nullable']()
      .transform((data) => data + '-hello');
    const result3 = await validator['validate'](null);
    expect(result3).toStrictEqual(ValidateResult.accept('null-hello'));
  });

  test('transform 之后再 optional，空值不执行先前的 transform', async () => {
    const validator = new MockValidator()
      .transform((data) => data + '-hello')
      ['optional']();
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    await expect(validator['validate']('test')).resolves.toStrictEqual(
      ValidateResult.accept('test-hello'),
    );
  });

  test('transform 之后再 nullable，null 不执行先前的 transform', async () => {
    const validator = new MockValidator()
      .transform((data) => data + '-hello')
      ['nullable']();
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    await expect(validator['validate']('test')).resolves.toStrictEqual(
      ValidateResult.accept('test-hello'),
    );
  });

  test('支持异步transform函数', async () => {
    const validator = new MockValidator().transform(async (data) => {
      await sleep(100);
      return data + '-hello';
    });
    const result = await validator['validate']('test');
    expect(result).toStrictEqual(ValidateResult.accept('test-hello'));
  });

  test('default 之后再 transform，缺省值会进入 transform', async () => {
    const validator = new MockValidator()
      ['default']('ab')
      .transform((data) => String(data).length);
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(2),
    );
  });

  test('transform 之后再 default：缺省值仍按原输入规则校验', async () => {
    const rejected = new StringValidator()
      .transform((value) => value.length)
      ['default'](0);
    await expect(rejected['validate'](undefined, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL必须为字符串'],
    });
    const accepted = new StringValidator()
      .transform((value) => value.length)
      ['default']('ab');
    await expect(accepted['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(2),
    );
  });

  test('后一次 copy 不会改到前一份 transform 列表', async () => {
    const first = new StringValidator().transform((value) => `${value}!`);
    const second = first.transform((value) => `${value}?`);
    await expect(first['validate']('a')).resolves.toStrictEqual(
      ValidateResult.accept('a!'),
    );
    await expect(second['validate']('a')).resolves.toStrictEqual(
      ValidateResult.accept('a!?'),
    );
  });
});

describe('optional()', async () => {
  const validator = new MockValidator();
  const empty = ['', null, undefined];

  test('空数据合集', async () => {
    for (const value of empty) {
      await expect(validator['validate'](value, '', 'LABEL')).resolves.toStrictEqual({
        errors: ['LABEL为必填项'],
      });
    }
  });

  test('允许为空', async () => {
    for (const value of empty) {
      await expect(validator['optional']()['validate'](value, '')).resolves.toStrictEqual(
        ValidateResult.accept(undefined),
      );
    }
  });
});

describe('required()', async () => {
  const empty = ['', null, undefined];

  test('optional 后再 required，空值重新拒绝', async () => {
    const validator = new MockValidator()['optional']()['required']();
    expect(validator['config'].required).toBe(true);
    for (const value of empty) {
      await expect(validator['validate'](value, '', 'LABEL')).resolves.toStrictEqual({
        errors: ['LABEL为必填项'],
      });
    }
  });

  test('已是必填再 required：仍拒绝空值', async () => {
    const validator = new MockValidator()['required']();
    expect(validator['config'].required).toBe(true);
    await expect(validator['validate'](undefined, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL为必填项'],
    });
  });

  test('有 default 时 required 为 no-op，缺省仍走默认值', async () => {
    const validator = new MockValidator()['default']('test1')['required']();
    expect(validator['config'].required).toBe(false);
    expect(validator['config'].defaultValue).toBe('test1');
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('test1'),
    );
  });

  test('optional + nullable 后再 required：拒绝 undefined，仍接受 null', async () => {
    const validator = new MockValidator()['optional']()['nullable']()['required']();
    expect(validator['config'].required).toBe(true);
    expect(validator['config'].nullable).toBe(true);
    await expect(validator['validate'](undefined, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL为必填项'],
    });
    await expect(validator['validate'](null, '')).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
  });
});

describe('default', () => {
  test('设置默认值后可以不传参数', async () => {
    const validator = new MockValidator()['default']('test1');
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('test1'),
    );
  });

  test('默认值可以是函数', async () => {
    const validator = new MockValidator()['default'](() => 'test1');
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('test1'),
    );
  });
});

test('开启nullable()时允许传递null', async () => {
  const validator = new MockValidator()['nullable']();
  await expect(validator['validate'](null, '')).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
});

describe('Validator.has', () => {
  test('直接命中', () => {
    expect(Validator.has(new StringValidator(), StringValidator)).toBeTruthy();
    expect(Validator.has(new StringValidator(), NumberValidator)).toBeFalsy();
  });

  test('fields 对象', () => {
    expect(
      Validator.has(
        { a: new NumberValidator(), b: new StringValidator() },
        StringValidator,
      ),
    ).toBeTruthy();
    expect(
      Validator.has(
        { a: new NumberValidator(), b: new NumberValidator() },
        StringValidator,
      ),
    ).toBeFalsy();
  });

  test('optional / transform 后仍是同一类型', () => {
    expect(
      Validator.has(new StringValidator()['optional'](), StringValidator),
    ).toBeTruthy();
    expect(
      Validator.has(
        new StringValidator().transform((v) => v),
        StringValidator,
      ),
    ).toBeTruthy();
  });

  test('嵌套 array', () => {
    expect(
      Validator.has(new ArrayValidator(new StringValidator()), StringValidator),
    ).toBeTruthy();
    expect(
      Validator.has(new ArrayValidator(new NumberValidator()), StringValidator),
    ).toBeFalsy();
  });

  test('嵌套 object', () => {
    expect(
      Validator.has(
        new ObjectValidator({ name: new StringValidator() }),
        StringValidator,
      ),
    ).toBeTruthy();
    expect(
      Validator.has(new ObjectValidator({ age: new NumberValidator() }), StringValidator),
    ).toBeFalsy();
  });

  test('嵌套 object.additional', () => {
    expect(
      Validator.has(
        new ObjectValidator().additional({ value: new StringValidator() }),
        StringValidator,
      ),
    ).toBeTruthy();
  });

  test('嵌套 anyOf / oneOf / allOf', () => {
    expect(
      Validator.has(
        new AnyOfValidator([new NumberValidator(), new StringValidator()]),
        StringValidator,
      ),
    ).toBeTruthy();
    expect(
      Validator.has(
        new OneOfValidator([new NumberValidator(), new StringValidator()]),
        StringValidator,
      ),
    ).toBeTruthy();
    expect(
      Validator.has(
        new AllOfValidator([new NumberValidator(), new StringValidator()]),
        StringValidator,
      ),
    ).toBeTruthy();
    expect(
      Validator.has(
        new AnyOfValidator([new NumberValidator(), new NumberValidator()]),
        StringValidator,
      ),
    ).toBeFalsy();
  });

  test('多层嵌套', () => {
    expect(
      Validator.has(
        {
          list: new ArrayValidator(
            new ObjectValidator({
              tags: new AnyOfValidator([new NumberValidator(), new StringValidator()]),
            }),
          ),
        },
        StringValidator,
      ),
    ).toBeTruthy();
  });
});
