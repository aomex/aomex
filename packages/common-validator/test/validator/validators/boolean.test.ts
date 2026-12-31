import { describe, expect, test } from 'vitest';
import { BooleanValidator, toDocument, ValidateResult } from '../../../src';

describe('链式调用返回新的实例', () => {
  const validator = new BooleanValidator();

  test('setTrueValues', () => {
    const v1 = validator.setTruthyValues([]);
    expect(v1).toBeInstanceOf(BooleanValidator);
    expect(v1).not.toBe(validator);
  });

  test('setFalseValues', () => {
    const v1 = validator.setFalsyValues([]);
    expect(v1).toBeInstanceOf(BooleanValidator);
    expect(v1).not.toBe(validator);
  });
});

test('测试真值', async () => {
  const validator = new BooleanValidator();
  for (const data of [true, 'true']) {
    await expect(validator['validate'](data)).resolves.toStrictEqual(
      ValidateResult.accept(true),
    );
  }
});

test('测试假值', async () => {
  const validator = new BooleanValidator();
  for (const data of [false, 'false']) {
    await expect(validator['validate'](data)).resolves.toStrictEqual(
      ValidateResult.accept(false),
    );
  }
});

test('1 和 0 不作为默认真假值', async () => {
  const validator = new BooleanValidator();
  for (const data of [1, 0, '1', '0']) {
    await expect(validator['validate'](data, '', 'LABEL')).resolves.toMatchObject({
      errors: ['LABEL必须为布尔值'],
    });
  }
});

test('严格模式默认只接受布尔值本身', async () => {
  const validator = new BooleanValidator().strict();
  await expect(validator['validate'](true)).resolves.toStrictEqual(
    ValidateResult.accept(true),
  );
  await expect(validator['validate'](false)).resolves.toStrictEqual(
    ValidateResult.accept(false),
  );
  for (const data of [1, '1', 'true', 0, '0', 'false', '']) {
    await expect(validator['validate'](data, '', 'LABEL')).resolves.toMatchObject({
      errors: ['LABEL必须为布尔值'],
    });
  }
});

test('严格模式下自定义真假值仍然生效', async () => {
  await expect(
    new BooleanValidator().strict().setTruthyValues(['yes'])['validate']('yes'),
  ).resolves.toStrictEqual(ValidateResult.accept(true));
  await expect(
    new BooleanValidator().setTruthyValues(['yes']).strict()['validate']('yes'),
  ).resolves.toStrictEqual(ValidateResult.accept(true));
  await expect(
    new BooleanValidator().strict().setFalsyValues(['no'])['validate']('no'),
  ).resolves.toStrictEqual(ValidateResult.accept(false));
  await expect(
    new BooleanValidator().setFalsyValues(['no']).strict()['validate']('no'),
  ).resolves.toStrictEqual(ValidateResult.accept(false));
  await expect(
    new BooleanValidator()
      .strict()
      .setTruthyValues(['yes'])
      ['validate']('true', '', 'LABEL'),
  ).resolves.toMatchObject({
    errors: ['LABEL必须为布尔值'],
  });
});

test('不在范围内则报错', async () => {
  const validator = new BooleanValidator();
  await expect(validator['validate']('yes', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为布尔值",
      ],
    }
  `);
});

test('自定义范围', async () => {
  await expect(
    new BooleanValidator().setTruthyValues(['yes'])['validate']('yes'),
  ).resolves.toStrictEqual(ValidateResult.accept(true));
  await expect(
    new BooleanValidator().setFalsyValues(['yes'])['validate']('yes'),
  ).resolves.toStrictEqual(ValidateResult.accept(false));
});

test('获取文档', () => {
  expect(new BooleanValidator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "type": "boolean",
    }
  `);
});

test('nullable 文档快照', () => {
  expect(toDocument(new BooleanValidator().nullable()).schema).toMatchInlineSnapshot(`
    {
      "type": [
        "boolean",
        "null",
      ],
    }
  `);
});
