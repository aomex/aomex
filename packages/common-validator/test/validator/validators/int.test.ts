import { expect, test } from 'vitest';
import { IntValidator, toDocument, ValidateResult } from '../../../src';

test('只允许整数', async () => {
  const validator = new IntValidator();

  await expect(validator['validate'](123)).resolves.toStrictEqual(
    ValidateResult.accept(123),
  );
  await expect(validator['validate'](123.4, '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为整数",
      ],
    }
  `);
});

test('非严格模式下空字符串是空值', async () => {
  const validator = new IntValidator();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL为必填项",
      ],
    }
  `);
});

test('strict 下空字符串按类型错误拒绝', async () => {
  const validator = new IntValidator().strict();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为数字",
      ],
    }
  `);
  await expect(validator.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为数字",
      ],
    }
  `);
});

test('获取文档', () => {
  expect(new IntValidator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "exclusiveMaximum": undefined,
      "exclusiveMinimum": undefined,
      "maximum": undefined,
      "minimum": undefined,
      "type": "integer",
    }
  `);
  expect(new IntValidator().min(10).max(20)['toDocument']()).toMatchInlineSnapshot(`
    {
      "exclusiveMaximum": undefined,
      "exclusiveMinimum": undefined,
      "maximum": 20,
      "minimum": 10,
      "type": "integer",
    }
  `);
});

test('nullable 文档快照', () => {
  expect(toDocument(new IntValidator().nullable()).schema).toMatchInlineSnapshot(`
    {
      "type": [
        "integer",
        "null",
      ],
    }
  `);
});
