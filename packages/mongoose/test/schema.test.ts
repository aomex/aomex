import { Decimal, validate, ValidateDeniedError } from '@aomex/common';
import mongoose, { mongo } from 'mongoose';
import { afterEach, describe, expect, test } from 'vitest';
import {
  defineMongooseModel,
  mongooseInput,
  mongooseOutput,
  toMongooseOutput,
  field,
} from '../src';
import { i18n } from '../src/i18n';
import { MongooseSchema } from '../src/schema';

afterEach(() => {
  Object.keys(mongoose.models).forEach((modelName) => {
    mongoose.deleteModel(modelName);
  });
});

describe('mongooseInput', () => {
  test('必填字段必须出现，可空 / 可选 / 默认值可以省略', async () => {
    const model = defineMongooseModel('input_basic', {
      schemas: {
        required: field.string(),
        optional: field.string().optional(),
        nullable: field.string().nullable(),
        withDefault: field.string().default('abc'),
        nullableWithDefault: field.string().nullable().default('abc'),
      },
    });
    const input = mongooseInput(model);

    await expect(validate({ required: 'a' }, input)).resolves.toEqual({
      required: 'a',
    });
    await expect(
      validate(
        {
          required: 'a',
          optional: 'b',
          nullable: null,
          withDefault: 'c',
          nullableWithDefault: null,
        },
        input,
      ),
    ).resolves.toEqual({
      required: 'a',
      optional: 'b',
      nullable: null,
      withDefault: 'c',
      nullableWithDefault: null,
    });
    await expect(validate({}, input)).rejects.toThrow();
    await expect(validate({ required: 1 }, input)).rejects.toThrow();
    await expect(validate({ required: 'a', nullable: 'x' }, input)).resolves.toEqual({
      required: 'a',
      nullable: 'x',
    });
  });

  test('默认值不会在请求校验阶段填进结果', async () => {
    const model = defineMongooseModel('input_default', {
      schemas: {
        name: field.string(),
        role: field.string().default('user'),
      },
    });
    await expect(validate({ name: 'neo' }, mongooseInput(model))).resolves.toEqual({
      name: 'neo',
    });
  });

  test('嵌套裸对象与 rule.object 等价', async () => {
    const viaLiteral = defineMongooseModel('input_nested_literal', {
      schemas: {
        profile: { bio: field.string(), age: field.number().optional() },
      },
    });
    const viaObject = defineMongooseModel('input_nested_object', {
      schemas: {
        profile: field.object({ bio: field.string(), age: field.number().optional() }),
      },
    });
    const payload = { profile: { bio: 'hi' } };
    await expect(validate(payload, mongooseInput(viaLiteral))).resolves.toEqual(payload);
    await expect(validate(payload, mongooseInput(viaObject))).resolves.toEqual(payload);
    await expect(
      validate({ profile: { age: 1 } }, mongooseInput(viaLiteral)),
    ).rejects.toThrow();
  });

  test('嵌套可空 / 默认值可以省略，且不会填入默认值', async () => {
    const viaLiteral = defineMongooseModel('input_nested_nullable_default', {
      schemas: {
        profile: {
          bio: field.string().nullable(),
          age: field.number().default(1),
          city: field.string().optional(),
        },
      },
    });
    const viaObject = defineMongooseModel('input_nested_object_nullable_default', {
      schemas: {
        profile: field.object({
          bio: field.string().nullable(),
          age: field.number().default(1),
        }),
      },
    });
    await expect(validate({ profile: {} }, mongooseInput(viaLiteral))).resolves.toEqual({
      profile: {},
    });
    await expect(
      validate({ profile: { bio: null } }, mongooseInput(viaLiteral)),
    ).resolves.toEqual({ profile: { bio: null } });
    await expect(validate({ profile: {} }, mongooseInput(viaObject))).resolves.toEqual({
      profile: {},
    });
    await expect(
      validate({ profile: { age: 2 } }, mongooseInput(viaLiteral)),
    ).resolves.toEqual({ profile: { age: 2 } });

    const viaArray = defineMongooseModel('input_nested_array_nullable_default', {
      schemas: {
        rows: field.array({
          qty: field.number().default(1),
          sku: field.string(),
        }),
      },
    });
    await expect(
      validate({ rows: [{ sku: 'a' }] }, mongooseInput(viaArray)),
    ).resolves.toEqual({ rows: [{ sku: 'a' }] });
    await expect(
      validate({ rows: [{ sku: 'a', qty: 2 }] }, mongooseInput(viaArray)),
    ).resolves.toEqual({ rows: [{ sku: 'a', qty: 2 }] });

    const viaTuple = defineMongooseModel('input_nested_tuple_default', {
      schemas: {
        pair: field.tuple([
          field.object({
            name: field.string(),
            age: field.number().default(1),
          }),
          field.number(),
        ]),
      },
    });
    await expect(
      validate({ pair: [{ name: 'neo' }, 1] }, mongooseInput(viaTuple)),
    ).resolves.toEqual({ pair: [{ name: 'neo' }, 1] });

    const viaPrimitiveCombinator = defineMongooseModel(
      'input_primitive_combinator_default',
      {
        schemas: {
          same: field.anyOf([
            field.string().default('user'),
            field.string().default('user'),
          ]),
          conflict: field.anyOf([
            field.string().default('user'),
            field.string().default('admin'),
          ]),
        },
      },
    );
    await expect(validate({}, mongooseInput(viaPrimitiveCombinator))).resolves.toEqual(
      {},
    );

    const viaCombinator = defineMongooseModel('input_nested_combinator_default', {
      schemas: {
        value: field.anyOf([
          field.object({
            name: field.string(),
            age: field.number().default(1),
          }),
          field.string(),
        ]),
      },
    });
    await expect(
      validate({ value: { name: 'neo' } }, mongooseInput(viaCombinator)),
    ).resolves.toEqual({ value: { name: 'neo' } });

    const viaAdditional = defineMongooseModel('input_props_additional_default', {
      schemas: {
        bag: field.object({ name: field.string() }).additional(
          field.object({
            qty: field.number().default(1),
          }),
        ),
        extra: field.object({ name: field.string() }).additional(field.number()),
      },
    });
    await expect(
      validate(
        { bag: { name: 'neo', dyn: {} }, extra: { name: 'neo', other: 1 } },
        mongooseInput(viaAdditional),
      ),
    ).resolves.toEqual({
      bag: { name: 'neo', dyn: {} },
      extra: { name: 'neo', other: 1 },
    });
    await expect(
      validate(
        { bag: { name: 'neo', dyn: 'oops' }, extra: { name: 'neo' } },
        mongooseInput(viaAdditional),
      ),
    ).resolves.toEqual({
      bag: { name: 'neo' },
      extra: { name: 'neo' },
    });

    const viaKeyed = defineMongooseModel('input_keyed_additional', {
      schemas: {
        keyed: field.object({ name: field.string() }).additional(field.number()),
        ids: field.record(field.objectId()),
      },
    });
    const parsedKeyed = await validate(
      {
        keyed: { name: 'neo', x_1: 2, y_1: 9 },
        ids: { a: '507f1f77bcf86cd799439011' },
      },
      mongooseInput(viaKeyed),
    );
    expect(parsedKeyed.keyed).toEqual({ name: 'neo', x_1: 2, y_1: 9 });
    expect(parsedKeyed.ids['a']).toBeInstanceOf(mongo.ObjectId);
    await expect(
      validate(
        { keyed: { name: 'neo', x_1: 'oops' }, ids: { a: '507f1f77bcf86cd799439011' } },
        mongooseInput(viaKeyed),
      ),
    ).resolves.toEqual({
      keyed: { name: 'neo' },
      ids: { a: expect.any(mongo.ObjectId) },
    });
    await expect(
      validate(
        { keyed: { name: 'neo' }, ids: { a: 'not-an-id' } },
        mongooseInput(viaKeyed),
      ),
    ).resolves.toEqual({
      keyed: { name: 'neo' },
      ids: {},
    });
    await expect(
      validate(
        { keyed: { name: 1 }, ids: { a: '507f1f77bcf86cd799439011' } },
        mongooseInput(viaKeyed),
      ),
    ).rejects.toThrow();

    const viaOptionalItems = defineMongooseModel('input_optional_structured_items', {
      schemas: {
        rows: field.array(field.object({ name: field.string() }).optional()),
        pair: field.tuple([
          field.object({ name: field.string() }).optional(),
          field.number(),
        ]),
      },
    });
    await expect(
      validate(
        { rows: [{ name: 'neo' }, undefined], pair: [undefined, 1] },
        mongooseInput(viaOptionalItems),
      ),
    ).resolves.toEqual({
      rows: [{ name: 'neo' }, undefined],
      pair: [undefined, 1],
    });
  });

  test('decimal 可空 / 默认值可以省略', async () => {
    const model = defineMongooseModel('input_decimal_optional', {
      schemas: {
        amount: field.decimal128().nullable(),
        fee: field.decimal128().default('1.25'),
        nested: { price: field.decimal128().nullable() },
      },
    });
    await expect(validate({ nested: {} }, mongooseInput(model))).resolves.toEqual({
      nested: {},
    });
    const parsed = await validate(
      { amount: '1.5', fee: '2', nested: { price: '3' } },
      mongooseInput(model),
    );
    expect(parsed.amount).toBeInstanceOf(mongo.Decimal128);
    expect(parsed.fee).toBeInstanceOf(mongo.Decimal128);
    expect(parsed.nested.price).toBeInstanceOf(mongo.Decimal128);
  });

  test('无属性对象和无元素数组仍可生成写入 schema', async () => {
    const model = defineMongooseModel('input_plain_nested', {
      schemas: {
        meta: field.object({}),
        tags: field.array(field.string()),
        pair: field.tuple([field.string(), field.decimal128()]),
        rest: field.tuple([field.string()]).rest(field.decimal128()),
      },
    });
    await expect(
      validate(
        { meta: {}, tags: ['a', 'x'], pair: ['n', '2'], rest: ['n', '3'] },
        mongooseInput(model),
      ),
    ).resolves.toMatchObject({ meta: {}, tags: ['a', 'x'] });
  });

  test('decimal 写入先校验再转成 Decimal128', async () => {
    const model = defineMongooseModel('input_decimal', {
      schemas: {
        amount: field.decimal128(),
        items: field.array(field.decimal128()),
        pair: field.tuple([field.decimal128(), field.string()]),
        value: field.anyOf([field.decimal128(), field.string()]),
        exact: field.anyOf([field.decimal128(), field.boolean()]),
        extra: field.record(field.decimal128()),
      },
    });
    const input = mongooseInput(model);
    const payload = {
      amount: '1.25',
      items: ['2'],
      pair: ['3', 'x'] as [string, string],
      value: '4',
      exact: '5',
      extra: { fee: '7' },
    };
    const parsed = await validate(payload, input);
    expect(parsed.amount).toBeInstanceOf(mongo.Decimal128);
    expect(parsed.items[0]).toBeInstanceOf(mongo.Decimal128);
    expect(parsed.pair[0]).toBeInstanceOf(mongo.Decimal128);
    expect(parsed.value).toBeInstanceOf(mongo.Decimal128);
    expect(parsed.exact).toBeInstanceOf(mongo.Decimal128);
    expect(parsed.extra['fee']).toBeInstanceOf(mongo.Decimal128);
    await expect(validate({ ...payload, amount: '-1' }, input)).resolves.toMatchObject({
      amount: expect.any(mongo.Decimal128),
    });
    await expect(validate({ ...payload, amount: '1e6145' }, input)).rejects.toThrow(
      ValidateDeniedError,
    );
    await expect(validate({ ...payload, amount: '1e6145' }, input)).rejects.toThrow(
      i18n.t('mongoose.decimal_not_decimal128', { label: '' }),
    );
  });

  test('ObjectId / Decimal128 仍按原校验器检查', async () => {
    const model = defineMongooseModel('input_mongo_types', {
      schemas: {
        owner: field.objectId(),
        amount: field.decimal128().optional(),
      },
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ owner: id.toHexString() }, mongooseInput(model)),
    ).resolves.toEqual({ owner: id });
    await expect(
      validate({ owner: 'not-an-id' }, mongooseInput(model)),
    ).rejects.toThrow();
  });

  test('同一模型重复调用返回同一个 schema', () => {
    const model = defineMongooseModel('input_cache', {
      schemas: { name: field.string() },
    });
    expect(mongooseInput(model)).toBe(mongooseInput(model));
  });

  test('扩展校验器在写入 schema 中保持原规则', async () => {
    const model = defineMongooseModel('input_extended', {
      schemas: {
        email: field.string().shape('email'),
        count: field.int(),
        status: field.string().enum(['on', 'off']),
        role: field.literal('admin'),
        roleDefault: field.literal('admin').default('admin'),
        payload: field.buffer(),
        big: field.bigint(),
        pair: field.tuple([field.string(), field.number()]),
        value: field.anyOf([field.string(), field.number()]),
      },
    });
    const input = mongooseInput(model);
    const payload = Buffer.from('hi');

    await expect(
      validate(
        {
          email: 'a@example.com',
          count: 2,
          status: 'on',
          role: 'admin',
          payload,
          big: 9n,
          pair: ['neo', 18],
          value: 'ok',
        },
        input,
      ),
    ).resolves.toMatchObject({
      email: 'a@example.com',
      count: 2,
      status: 'on',
      role: 'admin',
      big: 9n,
    });
    await expect(
      validate(
        {
          email: 'not-an-email',
          count: 2,
          status: 'on',
          role: 'admin',
          payload,
          big: 9n,
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          email: 'a@example.com',
          count: 1.5,
          status: 'on',
          role: 'admin',
          payload,
          big: 9n,
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          email: 'a@example.com',
          count: 2,
          status: 'maybe',
          role: 'admin',
          payload,
          big: 9n,
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          email: 'a@example.com',
          count: 2,
          status: 'on',
          role: 'user',
          payload,
          big: 9n,
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          email: 'a@example.com',
          count: 2,
          status: 'on',
          role: 'admin',
          payload,
          big: 9n,
          pair: ['neo', 18],
          value: 1,
          roleDefault: 'admin',
        },
        input,
      ),
    ).resolves.toMatchObject({ roleDefault: 'admin', pair: ['neo', 18], value: 1 });
    await expect(
      validate(
        {
          email: 'a@example.com',
          count: 2,
          status: 'on',
          role: 'admin',
          payload,
          big: 9n,
          pair: ['neo'],
          value: 'ok',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          email: 'a@example.com',
          count: 2,
          status: 'on',
          role: 'admin',
          payload,
          big: 9n,
          pair: ['neo', 18],
          value: true,
        },
        input,
      ),
    ).rejects.toThrow();
  });

  test('timestamps / __v 不进入写入 schema', async () => {
    const model = defineMongooseModel('input_no_meta', {
      schemas: { name: field.string() },
      timestamps: true,
    });
    await expect(
      validate(
        {
          name: 'neo',
          createdAt: new Date(),
          updatedAt: new Date(),
          __v: 0,
          _id: new mongo.ObjectId(),
        },
        mongooseInput(model),
      ),
    ).resolves.toEqual({ name: 'neo' });
  });
});

describe('mongooseOutput', () => {
  test('元组只有带 default 的位置在读出时可以缺值', async () => {
    const model = defineMongooseModel('output_tuple_item_default', {
      schemas: {
        pair: field.tuple([field.string(), field.number().default(1)]),
      },
    });
    const output = mongooseOutput(model);
    const id = new mongo.ObjectId();
    await expect(validate({ id, pair: ['a', 2] }, output)).resolves.toEqual({
      id,
      pair: ['a', 2],
    });
    await expect(validate({ id, pair: ['a', undefined] }, output)).rejects.toThrow();
    await expect(validate({ id, pair: ['a', 1] }, output)).resolves.toEqual({
      id,
      pair: ['a', 1],
    });
    await expect(validate({ id, pair: [undefined, 2] }, output)).rejects.toThrow();
  });

  test('路由读出包含字段与 id，不含 __v / _id', async () => {
    const model = defineMongooseModel('output_basic', {
      schemas: {
        name: field.string(),
        nick: field.string().optional(),
        bio: field.string().nullable(),
        role: field.string().default('user'),
      },
    });
    const output = mongooseOutput(model);
    const id = new mongo.ObjectId();
    await expect(
      validate({ id: id, name: 'neo', bio: null, role: 'user' }, output),
    ).resolves.toEqual({
      id: id,
      name: 'neo',
      bio: null,
      role: 'user',
    });
    await expect(
      validate({ id, name: 'neo', bio: null, role: 'user', __v: 0 }, output),
    ).resolves.toEqual({
      id,
      name: 'neo',
      bio: null,
      role: 'user',
    });
    await expect(
      validate({ name: 'neo', bio: null, role: 'user' }, output),
    ).rejects.toThrow();
    await expect(validate({ id, bio: null, role: 'user' }, output)).rejects.toThrow();
    await expect(validate({ id, name: 'neo', bio: null }, output)).rejects.toThrow();
    await expect(
      validate({ _id: id, name: 'neo', bio: null, role: 'user' }, output),
    ).rejects.toThrow();
  });

  test('timestamps: true 时读出要求 createdAt / updatedAt', async () => {
    const model = defineMongooseModel('output_timestamps_true', {
      schemas: { name: field.string() },
      timestamps: true,
    });
    const id = new mongo.ObjectId();
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const updatedAt = new Date('2026-01-02T00:00:00.000Z');
    await expect(
      validate({ id: id, name: 'neo', createdAt, updatedAt }, mongooseOutput(model)),
    ).resolves.toMatchObject({
      id: id,
      name: 'neo',
      createdAt,
      updatedAt,
    });
  });

  test('timestamps 空对象按默认字段名读出', async () => {
    const model = defineMongooseModel('output_timestamps_empty', {
      schemas: { name: field.string() },
      timestamps: {},
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ id: id, name: 'neo' }, mongooseOutput(model)),
    ).rejects.toThrow();
  });

  test('自定义 timestamps 字段名进入读出 schema', async () => {
    const model = defineMongooseModel('output_meta', {
      schemas: { name: field.string() },
      timestamps: { createdAt: 'created_at', updatedAt: false },
    });
    const id = new mongo.ObjectId();
    const created = new Date('2026-01-01T00:00:00.000Z');
    await expect(
      validate({ id: id, name: 'neo', created_at: created }, mongooseOutput(model)),
    ).resolves.toMatchObject({
      id: id,
      name: 'neo',
      created_at: created,
    });
    await expect(
      validate({ id: id, name: 'neo' }, mongooseOutput(model)),
    ).rejects.toThrow();
  });

  test('字段表里已有 _id 时改名为 id，不再重复补主键', async () => {
    const model = defineMongooseModel('output_custom_id', {
      schemas: { _id: field.objectId(), name: field.string() },
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ id: id, name: 'neo' }, mongooseOutput(model)),
    ).resolves.toEqual({ id: id, name: 'neo' });
    await expect(
      validate({ _id: id, name: 'neo' }, mongooseOutput(model)),
    ).rejects.toThrow();
  });

  test('字段表里已有 id 时主键保留为 _id', async () => {
    const model = defineMongooseModel('output_user_id_field', {
      schemas: { id: field.string(), name: field.string() },
    });
    const oid = new mongo.ObjectId();
    await expect(
      validate({ _id: oid, id: 'custom', name: 'neo' }, mongooseOutput(model)),
    ).resolves.toEqual({ _id: oid, id: 'custom', name: 'neo' });
    await expect(
      validate(
        { _id: oid.toHexString(), id: 'custom', name: 'neo' },
        mongooseOutput(model).deepStrict(),
      ),
    ).rejects.toThrow();
  });

  test('对象上已有业务 id 时，toMongooseOutput 保留主键 _id', async () => {
    const model = defineMongooseModel('output_optional_user_id_field', {
      schemas: { id: field.string().optional(), name: field.string() },
    });
    const oid = new mongo.ObjectId();
    await expect(
      validate(
        toMongooseOutput({ _id: oid, id: 'custom', name: 'neo' }, model),
        mongooseOutput(model),
      ),
    ).resolves.toEqual({ _id: oid, id: 'custom', name: 'neo' });
  });

  test('字段表同时声明 id 与 _id 时两者都保留', async () => {
    const model = defineMongooseModel('output_both_ids', {
      schemas: { _id: field.objectId(), id: field.string(), name: field.string() },
    });
    const oid = new mongo.ObjectId();
    await expect(
      validate({ _id: oid, id: 'custom', name: 'neo' }, mongooseOutput(model)),
    ).resolves.toEqual({ _id: oid, id: 'custom', name: 'neo' });
    await expect(
      validate(
        { _id: oid.toHexString(), id: 'custom', name: 'neo' },
        mongooseOutput(model).deepStrict(),
      ),
    ).rejects.toThrow();
  });

  test('自定义 updatedAt 字段名进入读出 schema', async () => {
    const model = defineMongooseModel('output_updated_name', {
      schemas: { name: field.string() },
      timestamps: { createdAt: false, updatedAt: 'updated_at' },
    });
    const id = new mongo.ObjectId();
    const updated_at = new Date('2026-01-02T00:00:00.000Z');
    await expect(
      validate({ id: id, name: 'neo', updated_at }, mongooseOutput(model)),
    ).resolves.toMatchObject({ updated_at });
  });

  test('timestamps 可单独关闭 createdAt 或 updatedAt', async () => {
    const createdOnly = defineMongooseModel('output_created_only', {
      schemas: { name: field.string() },
      timestamps: { createdAt: true, updatedAt: false },
    });
    const updatedOnly = defineMongooseModel('output_updated_only', {
      schemas: { name: field.string() },
      timestamps: { createdAt: false, updatedAt: true },
    });
    const id = new mongo.ObjectId();
    const now = new Date('2026-01-01T00:00:00.000Z');
    await expect(
      validate({ id, name: 'neo', createdAt: now }, mongooseOutput(createdOnly)),
    ).resolves.toMatchObject({ createdAt: now });
    await expect(
      validate({ id, name: 'neo', updatedAt: now }, mongooseOutput(updatedOnly)),
    ).resolves.toMatchObject({ updatedAt: now });
  });

  test('关闭 timestamps 后读出不再要求这些字段', async () => {
    const model = defineMongooseModel('output_plain', {
      schemas: { name: field.string() },
      timestamps: false,
    });
    const id = new mongo.ObjectId();
    await expect(validate({ id, name: 'neo' }, mongooseOutput(model))).resolves.toEqual({
      id,
      name: 'neo',
    });
  });

  test('扩展校验器进入读出 schema，literal 仍按原值检查', async () => {
    const model = defineMongooseModel('output_extended', {
      schemas: {
        role: field.literal('admin'),
        status: field.string().enum(['on', 'off']).default('on'),
        count: field.int(),
      },
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ id, role: 'admin', status: 'on', count: 1 }, mongooseOutput(model)),
    ).resolves.toMatchObject({ role: 'admin', status: 'on', count: 1 });
    await expect(
      validate({ id, role: 'user', status: 'on', count: 1 }, mongooseOutput(model)),
    ).rejects.toThrow();
    await expect(
      validate({ id, role: 'admin', count: 1 }, mongooseOutput(model)),
    ).rejects.toThrow();
  });

  test('decimal 读出转为 Decimal，ObjectId 保持实例', async () => {
    const model = defineMongooseModel('output_decimal', {
      schemas: {
        owner: field.objectId(),
        amount: field.decimal128(),
        maybe: field.decimal128().optional(),
        empty: field.decimal128().nullable(),
        items: field.array(field.decimal128()),
        nested: field.object({
          owner: field.objectId(),
          amount: field.decimal128(),
        }),
      },
    });
    const id = new mongo.ObjectId();
    const owner = new mongo.ObjectId();
    const amount = new Decimal('8.5');
    const parsed = (await validate(
      {
        id,
        owner,
        amount,
        empty: null,
        items: [amount],
        nested: { owner, amount },
      },
      mongooseOutput(model),
    )) as {
      amount: Decimal;
      items: Decimal[];
      nested: { amount: Decimal };
    };
    expect(parsed.amount).toBeInstanceOf(Decimal);
    expect(parsed.amount.toString()).toBe('8.5');
    expect(parsed.items[0]!.toString()).toBe('8.5');
    expect(parsed.nested.amount.toString()).toBe('8.5');
    const coerced = (await validate(
      {
        id,
        owner,
        amount: '8.5',
        empty: null,
        items: ['8.5'],
        nested: { owner, amount: '8.5' },
      },
      mongooseOutput(model),
    )) as { amount: Decimal };
    expect(coerced.amount).toBeInstanceOf(Decimal);
    expect(coerced.amount.toString()).toBe('8.5');
    await expect(
      validate(
        {
          id: id.toHexString(),
          owner: owner.toHexString(),
          amount: '8.5',
          empty: null,
          items: ['8.5'],
          nested: { owner: owner.toHexString(), amount: '8.5' },
        },
        mongooseOutput(model).deepStrict(),
      ),
    ).rejects.toThrow();
    const roundtrip = (await validate(
      toMongooseOutput(
        {
          _id: id,
          owner,
          amount: new mongo.Decimal128('8.5'),
          empty: null,
          items: [new mongo.Decimal128('8.5')],
          nested: { owner, amount: new mongo.Decimal128('8.5') },
          maybe: new mongo.Decimal128('8.5'),
        },
        model,
      ),
      mongooseOutput(model).deepStrict(),
    )) as { maybe: Decimal };
    expect(roundtrip.maybe.toString()).toBe('8.5');
    expect(roundtrip.maybe.toJSON()).toBe('8.5');
    await expect(
      validate(
        {
          id: 'not-an-id',
          owner,
          amount,
          empty: null,
          items: [amount],
          nested: { owner, amount },
        },
        mongooseOutput(model),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          id,
          owner,
          amount: new mongo.Decimal128('8.5'),
          empty: null,
          items: [new mongo.Decimal128('8.5')],
          nested: { owner, amount: new mongo.Decimal128('8.5') },
        },
        mongooseOutput(model),
      ),
    ).rejects.toThrow();
  });

  test('decimal 读出按 Decimal 校验', async () => {
    const model = defineMongooseModel('output_decimal_range', {
      schemas: {
        amount: field.decimal128(),
        score: field.decimal128(),
        maybe: field.decimal128().optional(),
        empty: field.decimal128().nullable(),
      },
    });
    const output = mongooseOutput(model);
    const id = new mongo.ObjectId();
    const parsed = (await validate(
      {
        id,
        amount: new Decimal('8.5'),
        score: new Decimal('1'),
        empty: null,
      },
      output,
    )) as { amount: Decimal; score: Decimal };
    expect(parsed.amount.toString()).toBe('8.5');
    expect(parsed.score.toString()).toBe('1');
    await expect(
      validate({ id, amount: '8.5', score: '2', empty: null }, output),
    ).resolves.toMatchObject({ empty: null });
    await expect(
      validate({ id, amount: '-1', score: '1', empty: null }, output),
    ).resolves.toMatchObject({ empty: null });
    await expect(
      validate({ id, amount: 'NaN', score: '1', empty: null }, output),
    ).rejects.toThrow();
    await expect(
      validate({ id, amount: '8.5', score: '1', empty: null }, output.deepStrict()),
    ).rejects.toThrow();
    const withMaybe = (await validate(
      {
        id,
        amount: new Decimal('8.5'),
        score: new Decimal('1'),
        empty: null,
        maybe: new Decimal('-1'),
      },
      output,
    )) as { maybe: Decimal };
    expect(withMaybe.maybe.toString()).toBe('-1');
  });

  test('buffer 读出保持 Buffer，空 Buffer 仍是空 Buffer', async () => {
    const model = defineMongooseModel('output_buffer_native', {
      schemas: {
        payload: field.buffer(),
        maybe: field.buffer().optional(),
        empty: field.buffer().nullable(),
      },
    });
    const output = mongooseOutput(model);
    const id = new mongo.ObjectId();
    const payload = Buffer.from('hi');
    await expect(validate({ id, payload, empty: null }, output)).resolves.toMatchObject({
      payload,
      empty: null,
    });
    await expect(
      validate({ id, payload: Buffer.alloc(0), empty: null }, output),
    ).resolves.toMatchObject({ payload: Buffer.alloc(0), empty: null });
    await expect(
      validate({ id, payload: 'aGk=', empty: null }, output.deepStrict()),
    ).rejects.toThrow();
    await expect(validate({ id, payload: 'aGk', empty: null }, output)).rejects.toThrow();
    await expect(
      validate(
        toMongooseOutput(
          {
            _id: id,
            payload,
            empty: null,
          },
          model,
        ),
        output,
      ),
    ).resolves.toMatchObject({ payload });
  });

  test('bigint 读出保持 bigint 并检查 int64 范围', async () => {
    const model = defineMongooseModel('output_bigint_range', {
      schemas: {
        big: field.bigint(),
        maybe: field.bigint().optional(),
        empty: field.bigint().nullable(),
      },
    });
    const output = mongooseOutput(model);
    const id = new mongo.ObjectId();
    await expect(validate({ id, big: 9n, empty: null }, output)).resolves.toMatchObject({
      big: 9n,
      empty: null,
    });
    await expect(
      validate({ id, big: '9', empty: null }, output.deepStrict()),
    ).rejects.toThrow();
    await expect(
      validate({ id, big: 9223372036854775807n, empty: null }, output),
    ).resolves.toMatchObject({ big: 9223372036854775807n });
    await expect(
      validate({ id, big: 9223372036854775808n, empty: null }, output),
    ).rejects.toThrow();
    await expect(
      validate(
        toMongooseOutput(
          {
            _id: id,
            big: 9n,
            empty: null,
          },
          model,
        ),
        output,
      ),
    ).resolves.toMatchObject({ big: 9n });
  });

  test('可空 ObjectId / Decimal128 的 null 不会被收成字符串', async () => {
    const model = defineMongooseModel('output_nullable_mongo', {
      schemas: {
        owner: field.objectId().nullable(),
        amount: field.decimal128().nullable(),
        maybeOwner: field.objectId().optional(),
        maybeAmount: field.decimal128().optional(),
      },
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ id, owner: null, amount: null }, mongooseOutput(model)),
    ).resolves.toEqual({ id, owner: null, amount: null });
    await expect(
      validate(
        {
          id,
          owner: null,
          amount: null,
          maybeOwner: undefined,
          maybeAmount: undefined,
        },
        mongooseOutput(model),
      ),
    ).resolves.toMatchObject({ id, owner: null, amount: null });
  });

  test('无属性对象和无元素数组仍可生成读出 schema', async () => {
    const model = defineMongooseModel('output_plain_nested', {
      schemas: {
        meta: field.object({}),
        tags: field.array(field.string()),
        pair: field.tuple([field.string()]).rest(field.decimal128()),
      },
    });
    const id = new mongo.ObjectId();
    const parsed = (await validate(
      { id, meta: {}, tags: ['a'], pair: ['n', '1'] },
      mongooseOutput(model),
    )) as unknown as { pair: [string, Decimal] };
    expect(parsed.pair[0]).toBe('n');
    expect(parsed.pair[1]).toBeInstanceOf(Decimal);
    expect(parsed.pair[1].toString()).toBe('1');
  });

  test('同一模型重复调用返回同一个 schema', () => {
    const model = defineMongooseModel('output_cache', {
      schemas: { name: field.string() },
    });
    expect(mongooseOutput(model)).toBe(mongooseOutput(model));
  });

  test('UUID 读出按 uuid 字符串校验', async () => {
    const model = defineMongooseModel('output_uuid', {
      schemas: {
        uuid: field.uuid(),
        maybe: field.uuid().optional(),
        empty: field.uuid().nullable(),
      },
    });
    const id = new mongo.ObjectId();
    const uuid = '550e8400-e29b-41d4-a716-446655440000';
    await expect(
      validate({ id, uuid, empty: null }, mongooseOutput(model)),
    ).resolves.toEqual({
      id,
      uuid,
      empty: null,
    });
    await expect(
      validate({ id, uuid: 'not-a-uuid', empty: null }, mongooseOutput(model)),
    ).rejects.toThrow();
    await expect(
      validate({ id, uuid: new mongo.UUID(uuid), empty: null }, mongooseOutput(model)),
    ).rejects.toThrow();
    const roundtrip = await validate(
      toMongooseOutput(
        {
          _id: id,
          uuid: new mongo.UUID(uuid),
          empty: null,
        },
        model,
      ),
      mongooseOutput(model).deepStrict(),
    );
    expect(roundtrip).toEqual({
      id,
      uuid,
      empty: null,
    });
  });

  test('toMongooseOutput 的结果能通过 mongooseOutput', async () => {
    const model = defineMongooseModel('output_roundtrip', {
      schemas: {
        name: field.string(),
        owner: field.objectId(),
        amount: field.decimal128(),
      },
      timestamps: true,
    });
    const raw = {
      _id: new mongo.ObjectId(),
      name: 'neo',
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('8.5'),
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    };
    await expect(
      validate(toMongooseOutput(raw, model), mongooseOutput(model)),
    ).resolves.toEqual({
      id: raw._id,
      name: 'neo',
      owner: raw.owner,
      amount: new Decimal('8.5'),
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  });

  test('组合器冲突 default 的读出文档可以通过 mongooseOutput', async () => {
    const model = defineMongooseModel('output_combinator_conflict_default', {
      schemas: {
        payload: field.anyOf([
          field.object({ n: field.number().default(2) }),
          field.object({ n: field.number().default(3) }),
        ]),
        role: field.anyOf([
          field.string().default('user'),
          field.string().default('admin'),
        ]),
        wrap: {
          value: field.anyOf([
            field.object({ n: field.number().default(2) }),
            field.string(),
          ]),
        },
        nestedCombo: field.anyOf([
          field.anyOf([field.string().default('user'), field.string().default('admin')]),
          field.string(),
        ]),
        restPair: field.anyOf([
          field.tuple([field.string()]).rest(field.number().default(1)),
          field.tuple([field.string()]).rest(field.number().default(2)),
        ]),
        pair: field.tuple([
          field.object({ n: field.number().default(2) }),
          field.object({ n: field.number().default(3) }),
        ]),
        items: field.anyOf([
          field.array(field.object({ n: field.number().default(2) })),
          field.array(field.object({ n: field.number().default(3) })),
        ]),
        nestedPair: field.anyOf([
          field.tuple([
            field.object({ n: field.number().default(2) }),
            field.object({ n: field.number().default(3) }),
          ]),
          field.tuple([
            field.object({ n: field.number().default(2) }),
            field.object({ n: field.number().default(3) }),
          ]),
        ]),
        nestedRows: field.tuple([
          field.object({
            rows: field.array(field.object({ n: field.number().default(2) })),
          }),
          field.object({
            rows: field.array(field.object({ n: field.number().default(3) })),
          }),
        ]),
        nestedObjCombo: field.anyOf([
          field.object({
            child: field.anyOf([
              field.object({ n: field.number().default(2) }),
              field.object({ n: field.number().default(3) }),
            ]),
          }),
          field.object({
            child: field.anyOf([
              field.object({ n: field.number().default(2) }),
              field.object({ n: field.number().default(3) }),
            ]),
          }),
        ]),
      },
    });
    const id = new mongo.ObjectId();
    await expect(
      validate(
        {
          id,
          payload: { n: 2 },
          role: 'user',
          wrap: { value: { n: 2 } },
          nestedCombo: 'user',
          restPair: ['a', 1],
          pair: [{ n: 2 }, { n: 3 }],
          items: [{ n: 2 }],
          nestedPair: [{ n: 2 }, { n: 3 }],
          nestedRows: [{ rows: [{ n: 2 }] }, { rows: [{ n: 3 }] }],
          nestedObjCombo: { child: { n: 2 } },
        },
        mongooseOutput(model),
      ),
    ).resolves.toMatchObject({
      id,
      payload: { n: 2 },
      role: 'user',
      wrap: { value: { n: 2 } },
      pair: [{ n: 2 }, { n: 3 }],
      items: [{ n: 2 }],
      nestedPair: [{ n: 2 }, { n: 3 }],
      nestedRows: [{ rows: [{ n: 2 }] }, { rows: [{ n: 3 }] }],
      nestedObjCombo: { child: { n: 2 } },
    });
    await expect(
      validate(
        {
          id,
          payload: {},
          role: 'user',
          wrap: { value: {} },
          nestedCombo: 'user',
          restPair: ['a'],
          pair: [{}, {}],
          items: [{}],
          nestedPair: [{}, {}],
          nestedRows: [{ rows: [{}] }, { rows: [{}] }],
          nestedObjCombo: { child: {} },
        },
        mongooseOutput(model),
      ),
    ).rejects.toThrow();
  });

  test('先生成写入 schema 不影响同一模型的读出校验', async () => {
    const model = defineMongooseModel('output_after_input', {
      schemas: {
        name: field.string(),
        role: field.string().default('user'),
      },
    });
    await expect(validate({ name: 'neo' }, mongooseInput(model))).resolves.toEqual({
      name: 'neo',
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ id, name: 'neo', role: 'user' }, mongooseOutput(model)),
    ).resolves.toEqual({ id, name: 'neo', role: 'user' });
    await expect(validate({ id, name: 'neo' }, mongooseOutput(model))).rejects.toThrow();
  });

  test('字段表已有 timestamps / __v 时保留原校验器', async () => {
    const model = defineMongooseModel('output_keep_meta', {
      schemas: {
        name: field.string(),
        createdAt: field.string(),
        __v: field.string(),
      },
      timestamps: true,
    });
    const id = new mongo.ObjectId();
    await expect(
      validate(
        {
          id,
          name: 'neo',
          createdAt: 'kept',
          updatedAt: new Date('2026-01-02T00:00:00.000Z'),
          __v: 'kept',
        },
        mongooseOutput(model),
      ),
    ).resolves.toMatchObject({
      createdAt: 'kept',
      __v: 'kept',
    });
  });

  test('嵌套默认值读出必须出现，且不会补默认值', async () => {
    const model = defineMongooseModel('output_nested_default', {
      schemas: {
        profile: {
          bio: field.string().nullable(),
          age: field.number().default(1),
        },
      },
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ id, profile: { bio: null, age: 1 } }, mongooseOutput(model)),
    ).resolves.toEqual({ id, profile: { bio: null, age: 1 } });
    await expect(
      validate({ id, profile: { bio: null } }, mongooseOutput(model)),
    ).rejects.toThrow();
  });

  test('record 与 additional 动态键读出时，default 已填充', async () => {
    const nestedValue = field.object({
      n: field.number().default(2),
      bio: field.string().nullable(),
    });
    const model = defineMongooseModel('output_mixed_unfilled_nested', {
      schemas: {
        dict: field.record(nestedValue),
        mixedObj: field.record(nestedValue),
        bag: field
          .object({
            name: field.string(),
            n: field.number().default(2),
            bio: field.string().nullable(),
          })
          .additional(nestedValue),
        hetero: field.anyOf([nestedValue, field.string()]),
        nested: {
          n: field.number().default(2),
          bio: field.string().nullable(),
        },
        mixedRows: field.array(field.record(nestedValue)),
        heteroPair: field.tuple([nestedValue, field.number()]),
      },
    });
    const id = new mongo.ObjectId();
    const output = mongooseOutput(model);
    await expect(
      validate(
        {
          id,
          dict: { a: { n: 2, bio: null } },
          mixedObj: { a: { n: 2, bio: null } },
          bag: { name: 'neo', n: 2, bio: null, extra: { n: 2, bio: null } },
          hetero: { n: 2, bio: null },
          nested: { n: 2, bio: null },
          mixedRows: [{ a: { n: 2, bio: null } }],
          heteroPair: [{ n: 2, bio: null }, 1],
        },
        output,
      ),
    ).resolves.toMatchObject({
      id,
      dict: { a: { n: 2, bio: null } },
      mixedObj: { a: { n: 2, bio: null } },
      bag: { name: 'neo', n: 2, bio: null, extra: { n: 2, bio: null } },
      hetero: { n: 2, bio: null },
      nested: { n: 2, bio: null },
      mixedRows: [{ a: { n: 2, bio: null } }],
      heteroPair: [{ n: 2, bio: null }, 1],
    });
    await expect(
      validate(
        {
          id,
          dict: { a: { n: 3, bio: 'ok' } },
          mixedObj: { a: { n: 3, bio: 'ok' } },
          bag: { name: 'neo', n: 2, bio: null, extra: { n: 3, bio: 'ok' } },
          hetero: { n: 3, bio: 'ok' },
          nested: { n: 2, bio: null },
          mixedRows: [{ a: { n: 3, bio: 'ok' } }],
          heteroPair: [{ n: 3, bio: 'ok' }, 1],
        },
        output,
      ),
    ).resolves.toMatchObject({
      dict: { a: { n: 3, bio: 'ok' } },
      hetero: { n: 3, bio: 'ok' },
    });
    await expect(
      validate(
        {
          id,
          dict: {},
          mixedObj: {},
          bag: { name: 'neo', bio: null, extra: {} },
          hetero: {},
          nested: { n: 2, bio: null },
          mixedRows: [],
          heteroPair: [{}, 1],
        },
        output,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          id,
          dict: {},
          mixedObj: {},
          bag: { name: 'neo', n: 2, bio: null },
          hetero: { n: 'x' },
          nested: { n: 2, bio: null },
          mixedRows: [],
          heteroPair: [{}, 1],
        },
        output,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          id,
          dict: {},
          mixedObj: {},
          bag: { name: 'neo', n: 2, bio: null },
          hetero: 'x',
          nested: { bio: null },
          mixedRows: [],
          heteroPair: [{}, 1],
        },
        output,
      ),
    ).rejects.toThrow();
  });

  test('相同 default 的组合器读出仍要求已填充字段；函数 default 与数组隐式 default 不会被执行', async () => {
    const id = new mongo.ObjectId();
    const sameDefault = defineMongooseModel('output_same_default_required', {
      schemas: {
        same: field.anyOf([
          field.string().default('user'),
          field.string().default('user'),
        ]),
        sameObj: field.anyOf([
          field.object({ role: field.string().default('user') }),
          field.object({ role: field.string().default('user') }),
        ]),
        conflict: field.anyOf([
          field.string().default('user'),
          field.string().default('admin'),
        ]),
      },
    });
    const sameOutput = mongooseOutput(sameDefault);
    await expect(
      validate(
        { id, same: 'user', sameObj: { role: 'user' }, conflict: 'user' },
        sameOutput,
      ),
    ).resolves.toMatchObject({ same: 'user', sameObj: { role: 'user' } });
    await expect(
      validate({ id, sameObj: { role: 'user' } }, sameOutput),
    ).rejects.toThrow();
    await expect(
      validate({ id, same: 'user', sameObj: {}, conflict: 'admin' }, sameOutput),
    ).rejects.toThrow();
    await expect(
      validate({ id, same: 'user', sameObj: { role: 'user' } }, sameOutput),
    ).rejects.toThrow();
    await expect(
      validate(
        { id, same: 'user', sameObj: { role: 'user' }, conflict: 'admin' },
        sameOutput,
      ),
    ).resolves.toMatchObject({ same: 'user', conflict: 'admin' });

    let called = 0;
    const fill = () => {
      called += 1;
      throw new Error('不应执行 default');
    };
    const fnDefault = defineMongooseModel('output_fn_default_not_called', {
      schemas: {
        row: field.anyOf([
          field.object({
            n: field.number().default(fill),
            tags: field.array(field.string()),
          }),
          field.object({
            n: field.number().default(fill),
            tags: field.array(field.string()),
          }),
        ]),
      },
    });
    const fnOutput = mongooseOutput(fnDefault);
    expect(called).toBe(0);
    await expect(
      validate({ id, row: { n: 1, tags: ['a'] } }, fnOutput),
    ).resolves.toMatchObject({ row: { n: 1, tags: ['a'] } });
    expect(called).toBe(0);
    await expect(validate({ id, row: { n: 1 } }, fnOutput)).rejects.toThrow();
    await expect(validate({ id, row: { tags: ['a'] } }, fnOutput)).rejects.toThrow();
  });

  test('嵌套 _id 改成 id，声明的 __v 经 toMongooseOutput 后仍能通过', async () => {
    const model = defineMongooseModel('output_nested_id_version', {
      schemas: {
        child: { _id: field.objectId(), name: field.string() },
        __v: field.string(),
      },
    });
    const id = new mongo.ObjectId();
    const childId = new mongo.ObjectId();
    const raw = {
      _id: id,
      child: { _id: childId, name: 'kid' },
      __v: 'kept',
    };
    await expect(
      validate(toMongooseOutput(raw, model), mongooseOutput(model)),
    ).resolves.toEqual({
      id: id,
      child: { id: childId, name: 'kid' },
      __v: 'kept',
    });
    await expect(
      validate(
        {
          id: id,
          child: { _id: childId, name: 'kid' },
          __v: 'kept',
        },
        mongooseOutput(model),
      ),
    ).rejects.toThrow();
  });

  test('嵌套对象、数组与 additional 值上的 _id 都改成 id', async () => {
    const model = defineMongooseModel('output_nested_id_variants', {
      schemas: {
        bag: { id: field.string(), _id: field.objectId() },
        rows: field.array({ _id: field.objectId(), n: field.number() }),
        extra: field.record(
          field.object({ _id: field.objectId(), label: field.string() }),
        ),
        meta: field.object({ name: field.string() }).additional(field.number()),
        keyed: field.object({ name: field.string() }).additional(field.number()),
      },
    });
    const id = new mongo.ObjectId();
    const bagId = new mongo.ObjectId();
    const rowId = new mongo.ObjectId();
    const extraId = new mongo.ObjectId();
    const raw = {
      _id: id,
      bag: { id: 'custom', _id: bagId },
      rows: [{ _id: rowId, n: 1 }],
      extra: { item: { _id: extraId, label: 'a' } },
      meta: { name: 'm', z: 1 },
      keyed: { name: 'k', x_1: 2 },
    };
    await expect(
      validate(toMongooseOutput(raw, model), mongooseOutput(model)),
    ).resolves.toEqual({
      id: id,
      bag: { id: 'custom', _id: bagId },
      rows: [{ id: rowId, n: 1 }],
      extra: { item: { id: extraId, label: 'a' } },
      meta: { name: 'm', z: 1 },
      keyed: { name: 'k', x_1: 2 },
    });
  });

  test('Mixed 与未声明 _id 的动态键也把 _id 改成 id', async () => {
    const model = defineMongooseModel('output_mixed_business_id', {
      schemas: {
        anyVal: field.object({ _id: field.string(), name: field.string() }),
        bare: field.object({ _id: field.string(), name: field.string() }),
        extra: field
          .object({ name: field.string() })
          .additional(field.object({ _id: field.string(), n: field.number() })),
      },
    });
    const id = new mongo.ObjectId();
    const raw = {
      _id: id,
      anyVal: { _id: 'biz-any', name: 'a' },
      bare: { _id: 'biz-bare', name: 'b' },
      extra: { name: 'e', z: { _id: 'biz-extra', n: 1 } },
    };
    await expect(
      validate(toMongooseOutput(raw, model), mongooseOutput(model)),
    ).resolves.toEqual({
      id: id,
      anyVal: { id: 'biz-any', name: 'a' },
      bare: { id: 'biz-bare', name: 'b' },
      extra: { name: 'e', z: { id: 'biz-extra', n: 1 } },
    });
  });

  test('anyOf 对象读出保留命中分支的字段', async () => {
    const model = defineMongooseModel('output_anyof_objects', {
      schemas: {
        child: field.anyOf([
          field.object({ name: field.string() }),
          field.object({ label: field.string() }),
        ]),
      },
    });
    const id = new mongo.ObjectId();
    await expect(
      validate({ id, child: { name: 'kid' } }, mongooseOutput(model)),
    ).resolves.toEqual({ id, child: { name: 'kid' } });
    await expect(
      validate({ id, child: { label: 'neo' } }, mongooseOutput(model)),
    ).resolves.toEqual({ id, child: { label: 'neo' } });

    const oneOfModel = defineMongooseModel('output_oneof_objects', {
      schemas: {
        child: field.anyOf([
          field.object({ name: field.string() }),
          field.object({ label: field.string() }),
        ]),
      },
    });
    await expect(
      validate({ id, child: { name: 'kid' } }, mongooseOutput(oneOfModel)),
    ).resolves.toEqual({ id, child: { name: 'kid' } });
    await expect(
      validate({ id, child: { label: 'neo' } }, mongooseOutput(oneOfModel)),
    ).resolves.toEqual({ id, child: { label: 'neo' } });
  });

  test('组合器嵌套 _id 改成 id', async () => {
    const model = defineMongooseModel('output_combo_nested_id', {
      schemas: {
        child: field.anyOf([
          field.object({ _id: field.objectId(), name: field.string() }),
          field.object({ title: field.string() }),
        ]),
        exact: field.anyOf([
          field.object({ _id: field.objectId(), name: field.string() }),
          field.object({ _id: field.objectId(), label: field.string() }),
        ]),
      },
    });
    const id = new mongo.ObjectId();
    const childId = new mongo.ObjectId();
    const exactId = new mongo.ObjectId();
    const raw = {
      _id: id,
      child: { _id: childId, name: 'kid' },
      exact: { _id: exactId, label: 'neo' },
    };
    await expect(
      validate(toMongooseOutput(raw, model), mongooseOutput(model)),
    ).resolves.toEqual({
      id: id,
      child: { id: childId, name: 'kid' },
      exact: { id: exactId, label: 'neo' },
    });
  });
});

describe('查询逃生口', () => {
  test('raw 指向原始 mongoose Model', () => {
    const model = defineMongooseModel('loose_query', {
      schemas: { name: field.string() },
    });
    expect(model.raw).toBe(model);
    expect(model.raw.find).toBeTypeOf('function');
    expect(model.raw.aggregate).toBeTypeOf('function');
    expect(model.raw.modelName).toBe('loose_query');
  });
});

describe('非法模型', () => {
  test('普通 mongoose 模型不能生成 schema', () => {
    const raw = mongoose.model('raw_user', new mongoose.Schema({ name: String }));
    expect(() => mongooseInput(raw as never)).toThrow(i18n.t('invalid_model'));
    expect(() => mongooseOutput(raw as never)).toThrow(i18n.t('invalid_model'));
  });

  test('非模型值不能生成 schema', () => {
    expect(() => mongooseInput({} as never)).toThrow(i18n.t('invalid_model'));
    expect(() => mongooseOutput(null as never)).toThrow(i18n.t('invalid_model'));
  });

  test('没有 modelName 时 schema 名称回退为 Model', () => {
    const fake = { modelName: '' };
    MongooseSchema.remember(fake, { name: field.string() }, false);
    expect(mongooseInput(fake as never).pick('name')).toBeTruthy();
    expect(mongooseOutput(fake as never).pick('id')).toBeTruthy();
  });
});
