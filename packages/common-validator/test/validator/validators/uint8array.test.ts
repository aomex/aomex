import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { toDocument, Uint8ArrayValidator, ValidateResult } from '../../../src';

describe('链式调用返回新的实例', () => {
  const validator = new Uint8ArrayValidator();

  test('strict', () => {
    const v1 = validator.strict();
    expect(v1).toBeInstanceOf(Uint8ArrayValidator);
    expect(v1).not.toBe(validator);
  });
});

test('检测 Uint8Array', async () => {
  const validator = new Uint8ArrayValidator();
  const bytes = new Uint8Array([0, 1]);
  await expect(validator['validate'](bytes)).resolves.toStrictEqual(
    ValidateResult.accept(bytes),
  );
});

test('Buffer 是 Uint8Array 子类，应被接受', async () => {
  const validator = new Uint8ArrayValidator();
  const buffer = Buffer.from([0, 1]);
  await expect(validator['validate'](buffer)).resolves.toStrictEqual(
    ValidateResult.accept(buffer),
  );
});

test('跨 realm 的 Uint8Array 也应被接受', async () => {
  const validator = new Uint8ArrayValidator();
  const bytes = runInNewContext('new Uint8Array([7])') as Uint8Array;
  expect(bytes instanceof Uint8Array).toBe(false);
  await expect(validator['validate'](bytes)).resolves.toStrictEqual(
    ValidateResult.accept(bytes),
  );
});

test('非 Uint8Array 类型', async () => {
  const validator = new Uint8ArrayValidator();
  for (const value of [
    [],
    new ArrayBuffer(1),
    new Uint8ClampedArray([1]),
    new DataView(new ArrayBuffer(1)),
    1,
  ]) {
    await expect(validator['validate'](value, '', 'LABEL')).resolves.toMatchObject({
      errors: ['LABEL必须为 Uint8Array'],
    });
  }
});

test('非严格模式从十六进制恢复', async () => {
  const validator = new Uint8ArrayValidator();
  for (const data of ['0001', '0x0001', '0X0001']) {
    await expect(validator['validate'](data)).resolves.toStrictEqual(
      ValidateResult.accept(new Uint8Array([0, 1])),
    );
  }
  for (const data of ['ff', '0xFF']) {
    await expect(validator['validate'](data)).resolves.toStrictEqual(
      ValidateResult.accept(new Uint8Array([255])),
    );
  }
  await expect(validator['validate']('zzz', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为 Uint8Array",
      ],
    }
  `);
  // 奇数长度会被 Buffer.from(..., 'hex') 静默截断，必须拒绝
  for (const data of ['a', 'abc', '0xa', '0xabc', 'ABC']) {
    await expect(validator['validate'](data, '', 'LABEL')).resolves.toMatchObject({
      errors: ['LABEL必须为 Uint8Array'],
    });
  }
});

test('非严格模式从base64字符串恢复', async () => {
  const validator = new Uint8ArrayValidator();
  await expect(validator['validate']('AAE=')).resolves.toStrictEqual(
    ValidateResult.accept(new Uint8Array([0, 1])),
  );
  await expect(validator['validate']('AAE', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为 Uint8Array",
      ],
    }
  `);
});

test('同时像 hex 与 base64 时先按 hex 还原', async () => {
  const validator = new Uint8ArrayValidator();
  await expect(validator['validate']('0001')).resolves.toStrictEqual(
    ValidateResult.accept(new Uint8Array(Buffer.from('0001', 'hex'))),
  );
});

test('严格模式只接受 Uint8Array', async () => {
  const validator = new Uint8ArrayValidator().strict();
  const bytes = new Uint8Array([0, 1]);
  await expect(validator['validate'](bytes)).resolves.toStrictEqual(
    ValidateResult.accept(bytes),
  );
  const buffer = Buffer.from([0, 1]);
  await expect(validator['validate'](buffer)).resolves.toStrictEqual(
    ValidateResult.accept(buffer),
  );
  await expect(validator['validate']('0001', '', 'LABEL')).resolves.toMatchObject({
    errors: ['LABEL必须为 Uint8Array'],
  });
  await expect(validator['validate']('AAE=', '', 'LABEL')).resolves.toMatchObject({
    errors: ['LABEL必须为 Uint8Array'],
  });
});

test('已是 Uint8Array 时不再走编码恢复', async () => {
  const validator = new Uint8ArrayValidator();
  const bytes = new Uint8Array([9]);
  await expect(validator['validate'](bytes)).resolves.toStrictEqual(
    ValidateResult.accept(bytes),
  );
});

test('获取文档', () => {
  expect(new Uint8ArrayValidator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "default": undefined,
      "format": "byte",
      "type": "string",
    }
  `);
  expect(new Uint8ArrayValidator().default(new Uint8Array([0, 1]))['toDocument']())
    .toMatchInlineSnapshot(`
    {
      "default": "AAE=",
      "format": "byte",
      "type": "string",
    }
  `);
});

test('nullable 文档快照', () => {
  expect(toDocument(new Uint8ArrayValidator().nullable()).schema).toMatchInlineSnapshot(`
    {
      "format": "byte",
      "type": [
        "string",
        "null",
      ],
    }
  `);
});
