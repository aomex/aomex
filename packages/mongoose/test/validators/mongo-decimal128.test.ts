import { describe, expect, test } from 'vitest';
import { MongoDecimal128Validator } from '../../src';
import { toDocument, ValidateResult } from '@aomex/common';
import { mongo } from 'mongoose';

describe('链式调用返回新的实例', () => {
  const validator = new MongoDecimal128Validator();

  test('min', () => {
    const next = validator.min(1);
    expect(next).toBeInstanceOf(MongoDecimal128Validator);
    expect(next).not.toBe(validator);
  });

  test('max', () => {
    const next = validator.max(12);
    expect(next).toBeInstanceOf(MongoDecimal128Validator);
    expect(next).not.toBe(validator);
  });
});

test('检测decimal类型', async () => {
  const validator = new MongoDecimal128Validator();
  const value = mongo.Decimal128.fromString('123');
  await expect(validator['validate'](value)).resolves.toStrictEqual(
    ValidateResult.accept(value),
  );
});

test('从字符串转换', async () => {
  const validator = new MongoDecimal128Validator();
  const result = await validator['validate']('123.45');
  expect(result).toMatchObject({ data: mongo.Decimal128.fromString('123.45') });
});

test('严格模式只接受 Decimal128 实例', async () => {
  const validator = new MongoDecimal128Validator().strict();
  const value = mongo.Decimal128.fromString('123.45');
  await expect(validator['validate'](value)).resolves.toStrictEqual(
    ValidateResult.accept(value),
  );
  await expect(validator['validate']('123.45', '', 'LABEL')).resolves.toMatchObject({
    errors: ['LABEL必须是 Decimal128 类型'],
  });
});

test('非decimal类型', async () => {
  const validator = new MongoDecimal128Validator();
  await expect(validator['validate']('abc', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL无法无损转换为 Decimal128",
      ],
    }
  `);
  await expect(validator['validate'](123, '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须是 Decimal128 类型",
      ],
    }
  `);
});

test('最小值（包含自身）', async () => {
  const validator = new MongoDecimal128Validator().min('10.5');
  await expect(validator['validate']('1', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL超出允许的数值范围",
      ],
    }
  `);
  await expect(validator['validate']('10.5')).resolves.toMatchObject({
    data: mongo.Decimal128.fromString('10.5'),
  });
  await expect(validator['validate']('101')).resolves.toMatchObject({
    data: mongo.Decimal128.fromString('101'),
  });
});

test('最小值（不包含自身）', async () => {
  const validator = new MongoDecimal128Validator().min('10.5', false);
  await expect(validator['validate']('10.5', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL超出允许的数值范围",
      ],
    }
  `);
  await expect(validator['validate']('10.6')).resolves.toMatchObject({
    data: mongo.Decimal128.fromString('10.6'),
  });
});

test('最大值（包含自身）', async () => {
  const validator = new MongoDecimal128Validator().max('10.5');
  await expect(validator['validate']('101', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL超出允许的数值范围",
      ],
    }
  `);
  await expect(validator['validate']('10.5')).resolves.toMatchObject({
    data: mongo.Decimal128.fromString('10.5'),
  });
  await expect(validator['validate']('1')).resolves.toMatchObject({
    data: mongo.Decimal128.fromString('1'),
  });
});

test('最大值（不包含自身）', async () => {
  const validator = new MongoDecimal128Validator().max('10.5', false);
  await expect(validator['validate']('10.5', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL超出允许的数值范围",
      ],
    }
  `);
  await expect(validator['validate']('10.4')).resolves.toMatchObject({
    data: mongo.Decimal128.fromString('10.4'),
  });
});

test('范围边界支持 number / Decimal128', async () => {
  const min = new MongoDecimal128Validator().min(10);
  await expect(min['validate']('9')).resolves.toMatchObject({
    errors: ['超出允许的数值范围'],
  });
  const max = new MongoDecimal128Validator().max(mongo.Decimal128.fromString('10'));
  await expect(max['validate'](mongo.Decimal128.fromString('11'))).resolves.toMatchObject(
    {
      errors: ['超出允许的数值范围'],
    },
  );
});

test('默认值传入数字或者字符串自动转为decimal', async () => {
  expect(new MongoDecimal128Validator().default('0')['config'].defaultValue)
    .toMatchInlineSnapshot(`
    {
      "$numberDecimal": "0",
    }
  `);

  expect(new MongoDecimal128Validator().default(123)['config'].defaultValue)
    .toMatchInlineSnapshot(`
    {
      "$numberDecimal": "123",
    }
  `);

  const raw = mongo.Decimal128.fromString('1.5');
  expect(new MongoDecimal128Validator().default(raw)['config'].defaultValue).toBe(raw);
});

test('获取文档', () => {
  expect(new MongoDecimal128Validator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "default": undefined,
      "example": "123.45",
      "exclusiveMaximum": undefined,
      "exclusiveMinimum": undefined,
      "maximum": undefined,
      "minimum": undefined,
      "type": "string",
    }
  `);
  expect(new MongoDecimal128Validator().default('0')['toDocument']())
    .toMatchInlineSnapshot(`
      {
        "default": "0",
        "example": "123.45",
        "exclusiveMaximum": undefined,
        "exclusiveMinimum": undefined,
        "maximum": undefined,
        "minimum": undefined,
        "type": "string",
      }
    `);
  expect(
    new MongoDecimal128Validator()
      .min('10')
      .max('20', false)
      .default('15')
      ['toDocument'](),
  ).toMatchInlineSnapshot(`
    {
      "default": "15",
      "example": "123.45",
      "exclusiveMaximum": 20,
      "exclusiveMinimum": undefined,
      "maximum": undefined,
      "minimum": 10,
      "type": "string",
    }
  `);
  expect(
    new MongoDecimal128Validator().min('10', false).max('20')['toDocument'](),
  ).toMatchObject({
    minimum: undefined,
    exclusiveMinimum: 10,
    maximum: 20,
    exclusiveMaximum: undefined,
  });
});

test('nullable 文档使用 OpenAPI 3.2 联合类型', () => {
  expect(toDocument(new MongoDecimal128Validator().nullable()).schema)
    .toMatchInlineSnapshot(`
    {
      "example": "123.45",
      "type": [
        "string",
        "null",
      ],
    }
  `);
});
