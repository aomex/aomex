import { expect, test } from 'vitest';
import { ObjectValidator, rule, toDocument, ValidateResult } from '../../../src';
import { describe } from 'node:test';

describe('链式调用返回新的实例', () => {
  const validator = new ObjectValidator();

  test('additional', () => {
    const v1 = validator.additional();
    expect(v1).toBeInstanceOf(ObjectValidator);
    expect(v1).not.toBe(validator);
  });
});

test('对象仍把空字符串当成空值', async () => {
  const validator = new ObjectValidator();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL为必填项",
      ],
    }
  `);
  await expect(validator.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
  await expect(validator['default']({})['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept({}),
  );
});

test('strict 下空字符串按对象类型拒绝', async () => {
  const validator = new ObjectValidator().strict();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为对象",
      ],
    }
  `);
});

test('strict 不改子规则，嵌套空串仍按缺省处理', async () => {
  const validator = new ObjectValidator({ name: rule.string() }).strict();
  await expect(validator['validate']({ name: '' }, '', 'LABEL')).resolves.toMatchObject({
    errors: expect.any(Array),
  });
});

test('deepStrict 下嵌套字符串接受空串', async () => {
  const validator = new ObjectValidator({ name: rule.string() }).deepStrict();
  await expect(validator['validate']({ name: '' })).resolves.toStrictEqual(
    ValidateResult.accept({ name: '' }),
  );
});

test('deepStrict 下 additional 字符串接受空串', async () => {
  const validator = new ObjectValidator()
    .additional({ value: rule.string() })
    .deepStrict();
  await expect(validator['validate']({ nick: '' })).resolves.toStrictEqual(
    ValidateResult.accept({ nick: '' }),
  );
});

test('返回副本', async () => {
  const validator = new ObjectValidator();
  const data = { key: 'value' };
  const result = await validator['validate'](data);
  // @ts-expect-error
  expect(result['data']).toStrictEqual(data);
  // @ts-expect-error
  expect(result['data']).not.toBe(data);
});

test('提供属性验证器后，仅保留指定部分', async () => {
  const validator = new ObjectValidator({
    data: new ObjectValidator(),
  });
  const result = await validator['validate']({ data: {}, key: 'value' });
  expect(result).toStrictEqual(ValidateResult.accept({ data: {} }));
});

test('属性验证失败报错', async () => {
  const validator = new ObjectValidator({
    data: new ObjectValidator(),
  });
  const result = await validator['validate'](
    { data: 0, key: 'value' },
    'path_1',
    'path_1',
  );
  expect(result).toMatchInlineSnapshot(`
    {
      "errors": [
        "path_1.data必须为对象",
      ],
    }
  `);
});

describe('解析字符串', () => {
  test('非严格模式，自动从字符串中恢复', async () => {
    const validator = new ObjectValidator();
    const data = { key: 'value' };
    const result = await validator['validate'](JSON.stringify(data));
    expect(result).toStrictEqual(ValidateResult.accept(data));
  });

  test('非法字符串', async () => {
    const validator = new ObjectValidator();
    const result1 = await validator['validate']('abc', '', 'LABEL');
    expect(result1).toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为对象",
        ],
      }
    `);
    const result2 = await validator['validate'](JSON.stringify('abc'), '', 'LABEL');
    expect(result2).toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为对象",
        ],
      }
    `);
  });

  test('严格模式，不从字符串恢复', async () => {
    const validator = new ObjectValidator().strict();
    const data = { key: 'value' };
    const result = await validator['validate'](JSON.stringify(data), '', 'LABEL');
    expect(result).toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为对象",
        ],
      }
    `);
  });
});

describe('保留属性', () => {
  test('无其他验证器时保留所有剩余文档', async () => {
    const validator = new ObjectValidator().additional();
    const data = { foo: 'foo', bar: 123, baz: true, test: '456' };
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(ValidateResult.accept(data));
  });

  test('无其他验证器时保留所有满足验证器的剩余文档', async () => {
    const validator = new ObjectValidator().additional({
      value: rule.anyOf([rule.string(), rule.number()]),
    });
    const data = { foo: 'foo', bar: 123, baz: true, test: '456' };
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(
      ValidateResult.accept({ foo: 'foo', bar: 123, test: 456 }),
    );
  });

  test('有其他验证器时保留所有剩余文档', async () => {
    const validator = new ObjectValidator({ foo: rule.string() }).additional();
    const data = { foo: 'foo', bar: 123, baz: true, test: '456' };
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(ValidateResult.accept(data));
  });

  test('有其他验证器时保留所有满足验证器的剩余文档', async () => {
    const validator = new ObjectValidator({ test: rule.string() }).additional({
      value: rule.boolean(),
    });
    const data = { foo: 'foo', bar: 123, baz: true, test: '456' };
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(ValidateResult.accept({ baz: true, test: '456' }));
  });

  test('additional.value 支持嵌套裸对象字段表', async () => {
    const validator = new ObjectValidator().additional({
      value: {
        id: rule.int(),
      },
    });
    const result = await validator['validate']({
      a: { id: '1' },
      b: 'x',
    });
    expect(result).toStrictEqual(ValidateResult.accept({ a: { id: 1 } }));
  });

  test('满足key规则', async () => {
    const validator = new ObjectValidator().additional({
      key: /^ba/,
    });
    const data = { foo: 'foo', bar: 123, baz: true, test: '456' };
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(ValidateResult.accept({ bar: 123, baz: true }));
  });

  test('满足key和value规则', async () => {
    const validator = new ObjectValidator().additional({
      key: /^ba/,
      value: rule.boolean(),
    });
    const data = { foo: 'foo', bar: 123, baz: true, test: '456' };
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(ValidateResult.accept({ baz: true }));
  });

  test('开放对象丢掉危险键', async () => {
    const validator = new ObjectValidator();
    const data = JSON.parse('{"id":1,"__proto__":{"polluted":true},"constructor":1}');
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(ValidateResult.accept({ id: 1 }));
  });

  test('additional 动态键也丢掉危险键', async () => {
    const validator = new ObjectValidator({ id: rule.int() }).additional();
    const data = JSON.parse('{"id":1,"blob":"YQ==","constructor":1,"prototype":2}');
    const result = await validator['validate'](data);
    expect(result).toStrictEqual(ValidateResult.accept({ id: 1, blob: 'YQ==' }));
  });
});

test('获取文档', () => {
  expect(new ObjectValidator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "additionalProperties": true,
      "properties": undefined,
      "required": undefined,
      "type": "object",
    }
  `);

  expect(
    new ObjectValidator({
      my_key1: new ObjectValidator(),
      my_key2: new ObjectValidator().optional(),
    })
      .additional()
      ['toDocument'](),
  ).toMatchInlineSnapshot(`
    {
      "additionalProperties": true,
      "properties": {
        "my_key1": {
          "additionalProperties": true,
          "type": "object",
        },
        "my_key2": {
          "additionalProperties": true,
          "type": "object",
        },
      },
      "required": [
        "my_key1",
      ],
      "type": "object",
    }
  `);

  expect(
    new ObjectValidator({
      my_key1: new ObjectValidator(),
    })
      .additional({ key: /^x/ })
      ['toDocument'](),
  ).toMatchInlineSnapshot(`
    {
      "additionalProperties": true,
      "properties": {
        "my_key1": {
          "additionalProperties": true,
          "type": "object",
        },
      },
      "required": [
        "my_key1",
      ],
      "type": "object",
    }
  `);

  expect(
    new ObjectValidator({
      my_key1: new ObjectValidator(),
    })
      .additional({ value: rule.int().max(1200) })
      ['toDocument'](),
  ).toMatchInlineSnapshot(`
    {
      "additionalProperties": {
        "maximum": 1200,
        "type": "integer",
      },
      "properties": {
        "my_key1": {
          "additionalProperties": true,
          "type": "object",
        },
      },
      "required": [
        "my_key1",
      ],
      "type": "object",
    }
  `);
});

test('nullable 文档快照', () => {
  expect(toDocument(rule.object({ id: rule.int() }).nullable()).schema)
    .toMatchInlineSnapshot(`
    {
      "additionalProperties": false,
      "properties": {
        "id": {
          "type": "integer",
        },
      },
      "required": [
        "id",
      ],
      "type": [
        "object",
        "null",
      ],
    }
  `);
});
