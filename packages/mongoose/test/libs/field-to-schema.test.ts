import { mongo, Schema, SchemaTypes } from 'mongoose';
import { describe, expect, test } from 'vitest';
import { field } from '../../src';
import { AnyOfField, TupleField } from '../../src/field/field';
import { fieldToSchema } from '../../src/libs/field-to-schema';
import { i18n } from '../../src/i18n';

describe('fieldToSchema', () => {
  test('基础类型落到对应 SchemaType', () => {
    expect(fieldToSchema(field.string()).type).toBe(SchemaTypes.String);
    expect(fieldToSchema(field.string().shape('email')).type).toBe(SchemaTypes.String);
    expect(fieldToSchema(field.string().shape('url')).type).toBe(SchemaTypes.String);
    expect(fieldToSchema(field.string().shape('ulid')).type).toBe(SchemaTypes.String);
    expect(fieldToSchema(field.string().shape('ip', 'v4')).type).toBe(SchemaTypes.String);
    expect(fieldToSchema(field.string().shape('hash', 'sha256')).type).toBe(
      SchemaTypes.String,
    );
    expect(fieldToSchema(field.number()).type).toBe(SchemaTypes.Number);
    expect(fieldToSchema(field.int()).type).toBe(SchemaTypes.Int32);
    expect(fieldToSchema(field.boolean()).type).toBe(SchemaTypes.Boolean);
    expect(fieldToSchema(field.date()).type).toBe(SchemaTypes.Date);
    expect(fieldToSchema(field.buffer()).type).toBe(SchemaTypes.Buffer);
    expect(fieldToSchema(field.bigint()).type).toBe(SchemaTypes.BigInt);
    expect(fieldToSchema(field.decimal128()).type).toBe(SchemaTypes.Decimal128);
    expect(fieldToSchema(field.objectId()).type).toBe(SchemaTypes.ObjectId);
    expect(fieldToSchema(field.uuid()).type).toBe(SchemaTypes.UUID);
  });

  test('枚举、字面量与长度约束写入 Schema', () => {
    expect(fieldToSchema(field.string().enum(['on', 'off']))).toMatchObject({
      type: SchemaTypes.String,
      enum: ['on', 'off'],
    });
    expect(fieldToSchema(field.number().enum([1, 2]))).toMatchObject({
      type: SchemaTypes.Number,
      enum: [1, 2],
    });
    expect(fieldToSchema(field.literal('admin'))).toMatchObject({
      type: SchemaTypes.String,
      enum: ['admin'],
    });
    expect(fieldToSchema(field.literal(1))).toMatchObject({
      type: SchemaTypes.Number,
      enum: [1],
    });
    expect(fieldToSchema(field.literal(true))).toEqual({
      type: SchemaTypes.Boolean,
      required: true,
    });
    expect(fieldToSchema(field.literal(false))).toEqual({
      type: SchemaTypes.Boolean,
      required: true,
    });
    expect(fieldToSchema(field.literal(null))).toEqual({
      type: SchemaTypes.Mixed,
      required: false,
    });
    expect(fieldToSchema(field.array(field.literal(null))).type).toEqual([
      expect.objectContaining({ type: SchemaTypes.Mixed, required: false }),
    ]);
    expect(fieldToSchema(field.map(field.literal(null)))).toMatchObject({
      type: SchemaTypes.Map,
      of: expect.objectContaining({ type: SchemaTypes.Mixed, required: false }),
    });
    expect(
      fieldToSchema(field.tuple([field.literal(null), field.literal(null)])).type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.Mixed, required: false })]);
    expect(
      fieldToSchema(
        field.tuple([field.literal(null), field.tuple([field.string(), field.number()])]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.anyOf([field.array(field.literal(null)), field.array(field.literal(null))]),
      ),
    ).toMatchObject({
      type: SchemaTypes.Union,
      of: [
        expect.objectContaining({
          type: [expect.objectContaining({ type: SchemaTypes.Mixed, required: false })],
        }),
        expect.objectContaining({
          type: [expect.objectContaining({ type: SchemaTypes.Mixed, required: false })],
        }),
      ],
    });
    expect(fieldToSchema(field.literal(true).optional()).required).toBe(false);
    expect(fieldToSchema(field.literal(null).optional()).required).toBe(false);
    expect(
      fieldToSchema(
        field
          .string()
          .minLength(1)
          .maxLength(8)
          .match(/^[a-z]+$/),
      ),
    ).toMatchObject({
      minlength: 1,
      maxlength: 8,
      match: /^[a-z]+$/,
    });
    expect(fieldToSchema(field.number().min(0).max(10))).toMatchObject({
      min: 0,
      max: 10,
    });
    expect(fieldToSchema(field.int().enum([1, 2]))).toEqual({
      type: SchemaTypes.Int32,
      required: true,
    });
    expect(fieldToSchema(field.bigint())).toEqual({
      type: SchemaTypes.BigInt,
      required: true,
    });
    expect(fieldToSchema(field.decimal128())).toEqual({
      type: SchemaTypes.Decimal128,
      required: true,
    });
    expect(fieldToSchema(field.date().min(new Date('2026-01-01')))).toMatchObject({
      min: new Date('2026-01-01'),
    });
    expect(fieldToSchema(field.date().max(new Date('2026-12-31')))).toMatchObject({
      max: new Date('2026-12-31'),
    });
  });

  test('可选、可空与默认值', () => {
    expect(fieldToSchema(field.string().optional())).toMatchObject({
      required: false,
    });
    expect(fieldToSchema(field.string().nullable())).toMatchObject({
      default: null,
      required: false,
    });
    expect(fieldToSchema(field.int().default(1))).toMatchObject({
      default: 1,
      required: false,
    });
    expect(
      fieldToSchema(field.decimal128().default(mongo.Decimal128.fromString('1.25'))),
    ).toMatchObject({
      required: false,
    });
  });

  test('数组、元组、对象、record、map 与 anyOf', () => {
    expect(fieldToSchema(field.array(field.string())).type).toEqual([
      expect.objectContaining({ type: SchemaTypes.String }),
    ]);
    expect(fieldToSchema(field.tuple([field.string(), field.string()])).type).toEqual([
      expect.objectContaining({ type: SchemaTypes.String }),
    ]);
    expect(
      fieldToSchema(field.tuple([field.string()]).rest(field.string())).type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.String })]);
    expect(fieldToSchema(field.tuple([field.string(), field.number()])).type).toEqual([
      { type: SchemaTypes.Mixed },
    ]);
    const nested = fieldToSchema(field.object({ name: field.string() })).type as Schema;
    expect(nested).toBeInstanceOf(Schema);
    expect(nested.get('strict')).not.toBe(false);
    const opened = fieldToSchema(
      field.object({ name: field.string() }).additional(field.number()),
    ).type as Schema;
    expect(opened.get('strict')).toBe(false);
    const record = fieldToSchema(field.record(field.number())).type as Schema;
    expect(record.get('strict')).toBe(false);
    expect(fieldToSchema(field.map(field.string()))).toMatchObject({
      type: SchemaTypes.Map,
    });
    expect(fieldToSchema(field.anyOf([field.string(), field.number()]))).toMatchObject({
      type: SchemaTypes.Union,
    });
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.string()),
          field.array(field.string().shape('email')),
        ]),
      ),
    ).toMatchObject({
      type: SchemaTypes.Union,
      of: [
        expect.objectContaining({
          type: [expect.objectContaining({ type: SchemaTypes.String })],
        }),
        expect.objectContaining({
          type: [expect.objectContaining({ type: SchemaTypes.String })],
        }),
      ],
    });
    expect(
      fieldToSchema(
        field.anyOf([field.array(field.string()), field.array(field.number())]),
      ),
    ).toMatchObject({
      type: SchemaTypes.Union,
    });
    expect(
      fieldToSchema(
        field.anyOf([field.array(field.string()), field.array(field.number())]),
      ).default,
    ).toBeUndefined();
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.string().enum(['a'])),
          field.array(field.string().enum(['b'])),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(field.tuple([field.string().enum(['a']), field.string().enum(['b'])]))
        .type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([field.array(field.string()), field.array(field.string())]),
      ).type,
    ).toEqual([
      expect.objectContaining({
        type: [expect.objectContaining({ type: SchemaTypes.String })],
      }),
    ]);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ a: field.string() }),
          field.object({ b: field.string() }),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.string().minLength(1)),
          field.array(field.string().minLength(2)),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(
            field
              .string()
              .minLength(1)
              .match(/^[a-z]+$/),
          ),
          field.array(
            field
              .string()
              .minLength(1)
              .match(/^[a-z]+$/),
          ),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.date().min(new Date('2026-01-01'))),
          field.array(field.date().min(new Date('2026-01-01'))),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.map(field.string())),
          field.array(field.map(field.string())),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.anyOf([field.string(), field.number()])),
          field.array(field.anyOf([field.string(), field.number()])),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(
        field.anyOf([field.array(field.decimal128()), field.array(field.decimal128())]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(fieldToSchema(field.int().enum([1, 2]))).toEqual({
      type: SchemaTypes.Int32,
      required: true,
    });
    expect(
      fieldToSchema(
        field.anyOf([field.string().default('user'), field.string().default('user')]),
      ),
    ).toMatchObject({
      type: SchemaTypes.Union,
      required: false,
    });
    expect(
      fieldToSchema(
        field.anyOf([field.string().default('user'), field.string().default('user')]),
      ).default,
    ).toBeUndefined();
    expect(
      fieldToSchema(field.anyOf([field.string().optional(), field.number()])).required,
    ).toBe(false);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ name: field.string() }),
          field.object({ name: field.string() }),
        ]),
      ).type,
    ).toEqual([
      expect.objectContaining({
        type: expect.any(Schema),
      }),
    ]);
    expect(fieldToSchema(new AnyOfField([])).type).toBe(SchemaTypes.Union);
    expect(fieldToSchema(new TupleField([])).type).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.anyOf([
          field.tuple([field.string(), field.string()]),
          field.tuple([field.string(), field.string()]),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.map(field.string())),
          field.array(field.map(field.number())),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.string()),
          field.array(field.string().nullable()),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    const optionalAge = fieldToSchema(
      field.anyOf([
        field.array(field.object({ name: field.string(), age: field.number() })),
        field.array(
          field.object({ name: field.string(), age: field.number().optional() }),
        ),
      ]),
    );
    expect(optionalAge.type).toBe(SchemaTypes.Union);
    const openedRows = fieldToSchema(
      field.anyOf([
        field.array(field.object({ name: field.string() })),
        field.array(field.object({ name: field.string() }).additional(field.string())),
      ]),
    );
    expect(openedRows.type).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(field.tuple([field.string().nullable(), field.string()])).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(field.tuple([field.string(), field.string().nullable()])).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ name: field.string() }),
          field.object({ name: field.string() }).additional(field.string()),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.array(field.string()),
          field.array(field.string().nullable()),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.array(field.string().enum(['a'])),
          field.array(field.string().enum(['b'])),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([field.map(field.literal(null)), field.map(new TupleField([]))]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([field.map(field.string()), field.map(field.string().nullable())]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.anyOf([
          field.array(field.map(field.string())),
          field.array(field.map(field.string().nullable())),
        ]),
      ).type,
    ).toBe(SchemaTypes.Union);
    expect(
      fieldToSchema(field.tuple([field.literal(null), field.literal(null).optional()]))
        .type,
    ).toEqual([
      expect.objectContaining({
        type: SchemaTypes.Mixed,
        required: false,
      }),
    ]);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ a: field.string() }).default({ a: 'x' }),
          field.object({ a: field.string() }).default({ a: 'x' }),
        ]),
      ).type,
    ).toEqual([
      expect.objectContaining({
        type: expect.any(Schema),
        default: { a: 'x' },
      }),
    ]);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ a: field.string() }).default({ a: 'x' }),
          field.object({ a: field.string() }).default({ a: 'y' }),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.anyOf([field.string(), field.number()]),
          field.anyOf([field.string(), field.number().optional()]),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.date().default(new Date('2026-01-01')),
          field.date().default(new Date('2026-01-01')),
        ]),
      ).type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.Date })]);
    expect(
      fieldToSchema(
        field.tuple([
          field.date().min(new Date('2026-01-01')).max(new Date('2026-12-31')),
          field.date().min(new Date('2026-01-01')).max(new Date('2026-12-31')),
        ]),
      ).type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.Date })]);
    expect(
      fieldToSchema(
        field.tuple([field.string().match(/^[a-z]+$/), field.string().match(/^[a-z]+$/)]),
      ).type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.String })]);
    expect(
      fieldToSchema(
        field.tuple([
          field.decimal128().default(mongo.Decimal128.fromString('1.5')),
          field.decimal128().default(mongo.Decimal128.fromString('1.5')),
        ]),
      ).type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.Decimal128 })]);
    expect(
      fieldToSchema(field.tuple([field.map(field.string()), field.map(field.string())]))
        .type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.Map })]);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ a: field.string() }).additional(field.number()),
          field.object({ a: field.string() }).additional(field.number()),
        ]),
      ).type,
    ).toEqual([expect.objectContaining({ type: expect.any(Schema) })]);
    expect(
      fieldToSchema(
        field.tuple([field.string().minLength(1), field.string().maxLength(8)]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(field.tuple([field.number().min(0), field.number().max(9)])).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(field.tuple([field.date().min(new Date('2026-01-01')), field.date()]))
        .type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(field.tuple([field.map(field.string()), field.map(field.number())]))
        .type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.anyOf([field.string(), field.number()]),
          field.anyOf([field.string(), field.number()]),
        ]),
      ).type,
    ).toEqual([expect.objectContaining({ type: SchemaTypes.Union })]);
    expect(
      fieldToSchema(field.tuple([field.number().max(1), field.number().max(2)])).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([field.string().maxLength(1), field.string().maxLength(2)]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([field.string().match(/^a$/), field.string().match(/^b$/)]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.string().match(/^[a-z]+$/i),
          field.string().match(/^[a-z]+$/),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.date().max(new Date('2026-12-31')),
          field.date().max(new Date('2026-01-01')),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ a: field.string() }).default({ a: 'x' }),
          field.object({ a: field.string() }).default({ a: 'x', b: 'y' } as never),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.object({ a: field.string() }),
          field.object({ a: field.string(), b: field.string() }),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
    expect(
      fieldToSchema(
        field.tuple([
          field.decimal128().default(mongo.Decimal128.fromString('1.5')),
          field.decimal128().default(mongo.Decimal128.fromString('2.5')),
        ]),
      ).type,
    ).toEqual([{ type: SchemaTypes.Mixed }]);
  });

  test('缺省成员配置按空结构映射', () => {
    const anyOf = new AnyOfField([field.string()]);
    delete anyOf.read().members;
    expect(fieldToSchema(anyOf)).toMatchObject({
      type: SchemaTypes.Union,
      of: [],
      required: true,
    });

    const tuple = new TupleField([field.string()]);
    delete tuple.read().items;
    expect(fieldToSchema(tuple).type).toEqual([{ type: SchemaTypes.Mixed }]);

    const object = field.object({ name: field.string() });
    delete object.read().properties;
    const nested = fieldToSchema(object).type as Schema;
    expect(nested).toBeInstanceOf(Schema);
    expect(Object.keys(nested.obj)).toEqual([]);
  });

  test('未知字段类型抛错', () => {
    const unknown = field.string();
    (unknown as { kind: string }).kind = 'unknown';
    expect(() => fieldToSchema(unknown)).toThrow(
      i18n.t('mongoose.unsupported_field', { field: 'unknown' }),
    );
  });
});
