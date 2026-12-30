import { mongo } from 'mongoose';
import { describe, expect, test } from 'vitest';
import {
  field,
  isField,
  isFieldTable,
  normalizeFieldTable,
  normalizeFieldToken,
} from '../src/field/field';

describe('field', () => {
  test('链式方法返回新实例，不改原字段', () => {
    const base = field.string();
    const next = base.optional().nullable().default('a').minLength(1);
    expect(base.read().required).toBe(true);
    expect(next.read().required).toBe(false);
    expect(next.read().nullable).toBe(true);
    expect(next.read().hasDefault).toBe(true);
    expect(next.read().minLength).toBe(1);
  });

  test('string / number 枚举与 shape', () => {
    expect(field.string().enum(['on', 'off']).read().enumValues).toEqual(['on', 'off']);
    expect(field.string().enum({ On: 'on', Off: 'off' }).read().enumValues).toEqual([
      'on',
      'off',
    ]);
    expect(field.string().shape('email').read().shape).toBe('email');
    expect(field.string().shape('ip', 'v6').read().ipVersion).toBe('v6');
    expect(field.string().shape('hash', 'sha256').read().hashAlgorithm).toBe('sha256');
    expect(field.number().enum([1, 2]).read().enumValues).toEqual([1, 2]);
    expect(field.int().enum({ One: 1, Two: 2 }).read().enumValues).toEqual([1, 2]);
    expect(field.int().enum([1, 2]).kind).toBe('int');
  });

  test('嵌套裸对象会规范化成 ObjectField', () => {
    const token = normalizeFieldToken({ name: field.string() });
    expect(isField(token)).toBe(true);
    expect(token.kind).toBe('object');
    expect(normalizeFieldTable({ name: field.string() })['name']?.kind).toBe('string');
    expect(isFieldTable({ name: field.string() })).toBe(true);
    expect(isFieldTable(field.string())).toBe(false);
    expect(isFieldTable(null)).toBe(false);
    expect(isFieldTable([])).toBe(false);
  });

  test('array / tuple / object / record / map / anyOf 保留形状', () => {
    expect(field.array({ sku: field.string() }).read().item?.kind).toBe('object');
    expect(field.tuple([field.string(), field.number()]).read().items).toHaveLength(2);
    expect(field.tuple([field.string()]).rest(field.int()).read().rest?.kind).toBe('int');
    expect(field.record(field.number()).read().additional?.kind).toBe('number');
    expect(field.map(field.string()).read().mapValue?.kind).toBe('string');
    expect(field.anyOf([field.string(), field.number()]).read().members).toHaveLength(2);
  });

  test('ObjectId / Decimal128 默认值会收成 mongoose 类型', () => {
    const oid = field.objectId().default('67e4c72dd163c5dbf922b752');
    expect(oid.read().defaultValue).toBeInstanceOf(mongo.ObjectId);
    const amount = field.decimal128().default('1.25');
    expect(amount.read().defaultValue).toBeInstanceOf(mongo.Decimal128);
    expect(
      field.decimal128().default(mongo.Decimal128.fromString('2')).read().defaultValue,
    ).toBeInstanceOf(mongo.Decimal128);
    expect(
      field
        .objectId()
        .default(() => new mongo.ObjectId())
        .read().hasDefault,
    ).toBe(true);
  });

  test('各字段的 required / nullable / default 会返回新实例', () => {
    const when = new Date('2026-01-01T00:00:00.000Z');
    expect(field.string().optional().required().read().required).toBe(true);
    expect(
      field.number().min(0).max(1).required().nullable().default(1).read(),
    ).toMatchObject({
      min: 0,
      max: 1,
      nullable: true,
      hasDefault: true,
    });
    expect(
      field.int().enum([1, 2]).required().nullable().default(1).read().max,
    ).toBeUndefined();
    expect(
      field.boolean().optional().required().nullable().default(true).read().hasDefault,
    ).toBe(true);
    expect(
      field.date().min(when).max(when).required().nullable().default(when).read().max,
    ).toBe(when);
    expect(
      field.buffer().optional().required().nullable().default(Buffer.from('a')).read()
        .hasDefault,
    ).toBe(true);
    expect(field.bigint().required().nullable().default(2n).read().hasDefault).toBe(true);
    expect(field.decimal128().required().read().required).toBe(true);
    expect(field.objectId().required().read().required).toBe(true);
    expect(
      field
        .uuid()
        .optional()
        .required()
        .nullable()
        .default(new mongo.UUID('550e8400-e29b-41d4-a716-446655440000'))
        .read().hasDefault,
    ).toBe(true);
    expect(
      field.literal('admin').optional().required().nullable().default('admin').read()
        .hasDefault,
    ).toBe(true);
    expect(
      field.array(field.string()).optional().required().nullable().default(['a']).read()
        .required,
    ).toBe(false);
    expect(
      field.tuple([field.string()]).optional().required().nullable().default(['a']).read()
        .nullable,
    ).toBe(true);
    expect(
      field
        .object({ name: field.string() })
        .required()
        .nullable()
        .default({ name: 'neo' })
        .read().nullable,
    ).toBe(true);
    expect(
      field.map(field.string()).optional().required().nullable().default(new Map()).read()
        .nullable,
    ).toBe(true);
    expect(
      field
        .anyOf([field.string(), field.number()])
        .required()
        .nullable()
        .default('a')
        .read().hasDefault,
    ).toBe(true);
  });
});
