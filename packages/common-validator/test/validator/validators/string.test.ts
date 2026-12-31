import { describe, expect, test } from 'vitest';
import { StringValidator, toDocument, ValidateResult } from '../../../src';

describe('链式调用返回新的实例', () => {
  const validator = new StringValidator();

  test('allowEmptyString', () => {
    const v1 = validator.allowEmptyString();
    expect(v1).toBeInstanceOf(StringValidator);
    expect(v1).not.toBe(validator);
  });
});

test('strict 不改变普通字符串校验', async () => {
  const validator = new StringValidator().strict();
  expect(validator['config'].strict).toBe(true);
  await expect(validator['validate']('ok')).resolves.toStrictEqual(
    ValidateResult.accept('ok'),
  );
});

test('strict 下空字符串是合法值', async () => {
  const validator = new StringValidator().strict();
  await expect(validator['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(validator.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(validator['default']('x')['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(validator.length({ min: 1 })['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL长度不符合要求",
      ],
    }
  `);
  await expect(validator.nullable()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(validator['validate'](1, '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为字符串",
      ],
    }
  `);
});

test('默认允许空字符串', async () => {
  const validator = new StringValidator();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL为必填项",
      ],
    }
  `);
});

test('设置allowEmptyString允许空字符串', async () => {
  const validator = new StringValidator().allowEmptyString();
  await expect(validator['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
});

test('获取文档', () => {
  expect(new StringValidator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "maxLength": undefined,
      "minLength": undefined,
      "pattern": undefined,
      "type": "string",
    }
  `);
  expect(new StringValidator().length(10).match(/x$/)['toDocument']())
    .toMatchInlineSnapshot(`
    {
      "maxLength": 10,
      "minLength": 10,
      "pattern": "x$",
      "type": "string",
    }
  `);
});

test('nullable 文档快照', () => {
  expect(toDocument(new StringValidator().nullable()).schema).toMatchInlineSnapshot(`
    {
      "type": [
        "string",
        "null",
      ],
    }
  `);
});
