import { Decimal } from '@aomex/common';
import { expect, test } from 'vitest';
import { defineMongooseModel, toMongooseOutput, field } from '../../src';
import { MongooseSchema } from '../../src/schema';
import { i18n } from '../../src/i18n';
import { mongo } from 'mongoose';

const hex = '67e4c72dd163c5dbf922b752';
const oid = () => mongo.ObjectId.createFromHexString(hex);
const plainModel = defineMongooseModel('output_plain_object', {
  schemas: {},
  timestamps: false,
});

test('null', () => {
  expect(toMongooseOutput(null)).toBeNull();
});

test('undefined 按空值返回 null', () => {
  expect(toMongooseOutput(undefined)).toBeNull();
});

test('原始值原样返回', () => {
  expect(toMongooseOutput('neo')).toBe('neo');
  expect(toMongooseOutput(3)).toBe(3);
});

test('顶层 Date 原样返回', () => {
  const when = new Date('2026-01-01T00:00:00.000Z');
  expect(toMongooseOutput(when)).toBe(when);
});

test('顶层 bigint 保持 bigint', () => {
  expect(toMongooseOutput(9n)).toBe(9n);
  expect(toMongooseOutput(-9223372036854775808n)).toBe(-9223372036854775808n);
});

test('顶层 Buffer 保持 Buffer，Binary 收成 Buffer', () => {
  const payload = Buffer.from('hi');
  expect(toMongooseOutput(payload)).toBe(payload);
  expect(toMongooseOutput(Buffer.alloc(0))).toEqual(Buffer.alloc(0));
  expect(toMongooseOutput(new mongo.Binary(payload))).toEqual(payload);
});

test('顶层 ObjectId 保持实例，Decimal128 转为 Decimal，UUID 转字符串', () => {
  const id = oid();
  const amount = mongo.Decimal128.fromString('1.5');
  const output = toMongooseOutput(amount) as Decimal;
  expect(toMongooseOutput(id)).toBe(id);
  expect(output).toBeInstanceOf(Decimal);
  expect(output.toString()).toBe('1.5');
  expect(output.toJSON()).toBe('1.5');
  expect(amount.toJSON()).toEqual({ $numberDecimal: '1.5' });
  expect(toMongooseOutput(new mongo.UUID('550e8400-e29b-41d4-a716-446655440000'))).toBe(
    '550e8400-e29b-41d4-a716-446655440000',
  );
});

test('UUID 不会被当成普通 Binary 收成 Buffer', () => {
  const uuid = new mongo.UUID('550e8400-e29b-41d4-a716-446655440000');
  expect(toMongooseOutput({ uuid }, plainModel)).toEqual({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
  });
  const fakeUuidBinary = {
    _bsontype: 'Binary',
    sub_type: mongo.Binary.SUBTYPE_UUID,
    buffer: uuid.buffer,
    toString: () => '550e8400-e29b-41d4-a716-446655440000',
  };
  expect(toMongooseOutput({ uuid: fakeUuidBinary }, plainModel)).toEqual({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
  });
  expect(
    toMongooseOutput(
      {
        uuid: {
          _bsontype: 'UUID',
          toString: () => '550e8400-e29b-41d4-a716-446655440000',
        },
      },
      plainModel,
    ),
  ).toEqual({ uuid: '550e8400-e29b-41d4-a716-446655440000' });
  const oldUuid = Object.create({
    constructor: { name: 'UUID' },
    toString() {
      return '550e8400-e29b-41d4-a716-446655440000';
    },
  }) as { _subtype: number; toString: () => string };
  oldUuid._subtype = mongo.Binary.SUBTYPE_UUID_OLD;
  expect(toMongooseOutput({ uuid: oldUuid }, plainModel)).toEqual({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
  });
});

test('_bsontype 标记的 ObjectId 收成实例，Decimal128 转为 Decimal', () => {
  const fakeId = {
    _bsontype: 'ObjectId',
    id: Buffer.from(hex, 'hex'),
    toHexString: () => hex,
  };
  const fakeDecimal = {
    _bsontype: 'Decimal128',
    bytes: Buffer.alloc(16),
    toString: () => '9.5',
  };
  const result = toMongooseOutput(
    { owner: fakeId, amount: fakeDecimal },
    plainModel,
  ) as unknown as {
    owner: mongo.ObjectId;
    amount: Decimal;
  };
  expect(result.owner).toBeInstanceOf(mongo.ObjectId);
  expect(result.owner.toHexString()).toBe(hex);
  expect(result.amount).toBeInstanceOf(Decimal);
  expect(result.amount.toString()).toBe('9.5');
  expect(result.amount.toJSON()).toBe('9.5');
});

test('普通对象保留非 mongo 字段', () => {
  expect(toMongooseOutput({ foo: '123', bar: 456 }, plainModel)).toEqual({
    foo: '123',
    bar: 456,
  });
});

test('数组逐项转换', () => {
  expect(
    toMongooseOutput(
      [
        { foo: '123', bar: 456 },
        { foo: 'ijk', bar: 789 },
      ],
      plainModel,
    ),
  ).toEqual([
    { foo: '123', bar: 456 },
    { foo: 'ijk', bar: 789 },
  ]);
});

test('_id 转为 id，时间戳保留', () => {
  const createdAt = new Date('2025-04-05T14:48:37.381Z');
  const id = oid();
  expect(
    toMongooseOutput(
      {
        _id: id,
        foo: 'abc',
        createdAt,
        updatedAt: createdAt,
        created_at: createdAt,
        updated_at: createdAt,
      },
      plainModel,
    ),
  ).toEqual({
    id,
    foo: 'abc',
    createdAt,
    updatedAt: createdAt,
    created_at: createdAt,
    updated_at: createdAt,
  });
});

test('对象上已有 id 时保留 _id', () => {
  const id = oid();
  expect(
    toMongooseOutput(
      {
        _id: id,
        id: 'custom',
        name: 'neo',
      },
      plainModel,
    ),
  ).toEqual({
    _id: id,
    id: 'custom',
    name: 'neo',
  });
});

test('保留业务字段 __v', () => {
  const id = oid();
  expect(toMongooseOutput({ _id: id, name: 'neo', __v: 0 }, plainModel)).toEqual({
    id,
    name: 'neo',
    __v: 0,
  });
});

test('Decimal128 转为 Decimal，JSON 为十进制字符串', () => {
  const bar = mongo.Decimal128.fromString('1234');
  const result = toMongooseOutput(
    {
      foo: 'abc',
      bar,
    },
    plainModel,
  ) as { foo: string; bar: Decimal };
  expect(result.foo).toBe('abc');
  expect(result.bar).toBeInstanceOf(Decimal);
  expect(result.bar.toString()).toBe('1234');
  expect(result.bar.toJSON()).toBe('1234');
  expect(bar.toJSON()).toEqual({ $numberDecimal: '1234' });
});

test('ObjectId 保持实例', () => {
  const id = oid();
  expect(
    toMongooseOutput(
      {
        foo: 'abc',
        bar: id,
      },
      plainModel,
    ),
  ).toEqual({
    bar: id,
    foo: 'abc',
  });
});

test('递归转换嵌套对象和数组', () => {
  const id = oid();
  const result = toMongooseOutput(
    {
      _id: id,
      owner: id,
      amount: mongo.Decimal128.fromString('8.5'),
      nested: {
        owner: id,
        amount: mongo.Decimal128.fromString('1.25'),
      },
      items: [{ owner: id, amount: mongo.Decimal128.fromString('2') }, null],
    },
    plainModel,
  ) as {
    id: mongo.ObjectId;
    owner: mongo.ObjectId;
    amount: Decimal;
    nested: { owner: mongo.ObjectId; amount: Decimal };
    items: ({ owner: mongo.ObjectId; amount: Decimal } | null)[];
  };
  expect(result.id).toEqual(id);
  expect(result.owner).toEqual(id);
  expect(result.amount.toString()).toBe('8.5');
  expect(result.nested.amount.toString()).toBe('1.25');
  expect(result.items[0]!.amount.toString()).toBe('2');
  expect(result.items[1]).toBeNull();
});

test('所有 _id 都改成 id，已有 id 时保留 _id', () => {
  const id = oid();
  expect(
    toMongooseOutput(
      {
        _id: id,
        child: { _id: id, name: 'kid' },
        extra: { item: { _id: id, label: 'a' } },
        mixed: { _id: 'biz', name: 'm' },
        bag: { id: 'custom', _id: id },
      },
      plainModel,
    ),
  ).toEqual({
    id,
    child: { id, name: 'kid' },
    extra: { item: { id, label: 'a' } },
    mixed: { id: 'biz', name: 'm' },
    bag: { id: 'custom', _id: id },
  });
});

test('数组里的文档主键也会改名为 id', () => {
  const id = oid();
  expect(
    toMongooseOutput(
      [
        { _id: id, name: 'neo' },
        { _id: id, id: 'custom', name: 'ada' },
      ],
      plainModel,
    ),
  ).toEqual([
    { id, name: 'neo' },
    { _id: id, id: 'custom', name: 'ada' },
  ]);
});

test('Date / Buffer / bigint 保持原样', () => {
  const when = new Date('2026-01-01T00:00:00.000Z');
  const payload = Buffer.from('hi');
  const result = toMongooseOutput(
    {
      when,
      payload,
      big: 9n,
      empty: null,
    },
    plainModel,
  ) as { when: Date; payload: Buffer; big: bigint; empty: null };
  expect(result).toEqual({
    when,
    payload,
    big: 9n,
    empty: null,
  });
  expect(result.payload).toBe(payload);
  expect(toMongooseOutput({ payload: Buffer.alloc(0) }, plainModel)).toEqual({
    payload: Buffer.alloc(0),
  });
});

test('BSON Binary 收成 Buffer，Long 收成 bigint', () => {
  const payload = Buffer.from('hi');
  const binary = new mongo.Binary(payload);
  const long = mongo.Long.fromBigInt(9n);
  const result = toMongooseOutput(
    {
      payload: binary,
      big: long,
      nested: { payload: binary, big: long },
    },
    plainModel,
  ) as {
    payload: Buffer;
    big: bigint;
    nested: { payload: Buffer; big: bigint };
  };
  expect(result.payload).toEqual(payload);
  expect(result.big).toBe(9n);
  expect(result.nested.payload).toEqual(payload);
  expect(result.nested.big).toBe(9n);

  const fakeBinary = {
    _bsontype: 'Binary',
    buffer: payload,
    value: () => payload,
  };
  const fakeLong = { _bsontype: 'Long', low: 11, high: 0, toString: () => '11' };
  expect(toMongooseOutput({ payload: fakeBinary, big: fakeLong }, plainModel)).toEqual({
    payload,
    big: 11n,
  });
});

test('BSON Binary 只转换 position 之前的有效字节', () => {
  const binary = new mongo.Binary(Buffer.from('hiXXXX'));
  binary.position = 2;
  const result = toMongooseOutput({ payload: binary }, plainModel) as { payload: Buffer };
  expect(result.payload).toEqual(Buffer.from('hi'));

  const fakeBinary = {
    _bsontype: 'Binary',
    buffer: Buffer.from('abcdef'),
    position: 3,
  };
  const fake = toMongooseOutput({ payload: fakeBinary }, plainModel) as unknown as {
    payload: Buffer;
  };
  expect(fake.payload).toEqual(Buffer.from('abc'));

  const whole = toMongooseOutput(
    {
      payload: { _bsontype: 'Binary', buffer: Buffer.from('xyz') },
    },
    plainModel,
  ) as unknown as { payload: Buffer };
  expect(whole.payload).toEqual(Buffer.from('xyz'));
});

test('Map 展成普通对象并递归转换', () => {
  const id = oid();
  const extra = new Map<string, unknown>([
    ['owner', id],
    ['amount', mongo.Decimal128.fromString('3')],
  ]);
  const mapped = toMongooseOutput({ extra }, plainModel) as {
    extra: { owner: mongo.ObjectId; amount: Decimal };
  };
  expect(mapped.extra.owner).toEqual(id);
  expect(mapped.extra.amount.toString()).toBe('3');
  expect(mapped.extra.amount.toJSON()).toBe('3');
  expect(
    toMongooseOutput(
      {
        extra: new Map<string, unknown>([['_id', id]]),
      },
      plainModel,
    ),
  ).toEqual({
    extra: { id },
  });
  expect(
    toMongooseOutput(
      {
        extra: new Map<string, unknown>([
          ['id', 'custom'],
          ['_id', id],
        ]),
      },
      plainModel,
    ),
  ).toEqual({
    extra: { id: 'custom', _id: id },
  });
  expect(toMongooseOutput(extra)).toEqual({
    owner: id,
    amount: expect.any(Decimal),
  });
});

test('可转换 document 文档', () => {
  const model = defineMongooseModel('output_doc', {
    schemas: { nickname: field.string(), age: field.decimal128() },
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  });
  const user = new model();
  user.nickname = 'foo';
  user.age = mongo.Decimal128.fromString('123');

  const result = toMongooseOutput(user) as unknown as {
    id: mongo.ObjectId;
    nickname: string;
    age: Decimal;
  };
  expect(result.nickname).toBe('foo');
  expect(result.age).toBeInstanceOf(Decimal);
  expect(result.age.toString()).toBe('123');
  expect(result.age.toJSON()).toBe('123');
  expect(result).toHaveProperty('id');
  expect(result).not.toHaveProperty('_id');
  expect(result.id).toBeInstanceOf(mongo.ObjectId);
  expect(toMongooseOutput([user])).toEqual([
    expect.objectContaining({ nickname: 'foo' }),
  ]);
});

test('自有 __proto__ 键不会改掉输出对象原型', () => {
  const input = JSON.parse('{"extra":{"__proto__":{"polluted":"yes"},"ok":1}}') as {
    extra: Record<string, unknown>;
  };
  const result = toMongooseOutput(input, plainModel) as {
    extra: Record<string, unknown>;
  };
  expect(Object.getPrototypeOf(result.extra)).toBe(Object.prototype);
  expect(Object.prototype.hasOwnProperty.call(result.extra, '__proto__')).toBe(true);
  expect(result.extra['ok']).toBe(1);
  expect(Object.prototype).not.toHaveProperty('polluted');
});

test('Map 的 __proto__ 键不会改掉输出对象原型', () => {
  const result = toMongooseOutput(
    {
      extra: new Map<string, unknown>([
        ['__proto__', { polluted: 'map' }],
        ['ok', 1],
      ]),
    },
    plainModel,
  ) as { extra: Record<string, unknown> };
  expect(Object.getPrototypeOf(result.extra)).toBe(Object.prototype);
  expect(Object.prototype.hasOwnProperty.call(result.extra, '__proto__')).toBe(true);
  expect(result.extra['ok']).toBe(1);
});

test('Mixed 里带 _bsontype 的普通对象不会被当成 BSON', () => {
  expect(
    toMongooseOutput(
      {
        payload: { _bsontype: 'Decimal128', note: 'user' },
      },
      plainModel,
    ),
  ).toEqual({
    payload: { _bsontype: 'Decimal128', note: 'user' },
  });
  expect(
    toMongooseOutput(
      {
        payload: { _bsontype: 'ObjectId', note: 'user' },
      },
      plainModel,
    ),
  ).toEqual({
    payload: { _bsontype: 'ObjectId', note: 'user' },
  });
  expect(
    toMongooseOutput(
      {
        payload: { _bsontype: 'Long', note: 'user' },
      },
      plainModel,
    ),
  ).toEqual({
    payload: { _bsontype: 'Long', note: 'user' },
  });
  expect(
    toMongooseOutput(
      {
        payload: { _bsontype: 'Binary', note: 'user' },
      },
      plainModel,
    ),
  ).toEqual({
    payload: { _bsontype: 'Binary', note: 'user' },
  });
});

test('JSON 序列化 Decimal 不再露出 $numberDecimal', () => {
  const json = JSON.stringify(
    toMongooseOutput(
      {
        _id: oid(),
        amount: mongo.Decimal128.fromString('8.5'),
      },
      plainModel,
    ),
  );
  expect(json).toBe(`{"id":"${hex}","amount":"8.5"}`);
});

test('JSON 序列化 ObjectId 仍是 24 位 hex', () => {
  const id = oid();
  expect(JSON.stringify(toMongooseOutput(id))).toBe(`"${hex}"`);
  expect(JSON.stringify(toMongooseOutput({ _id: id }, plainModel))).toBe(
    `{"id":"${hex}"}`,
  );
});

test('普通对象、lean、toObject 未传模型会抛错', () => {
  const model = defineMongooseModel('output_requires_model', {
    schemas: { name: field.string() },
    timestamps: false,
  });
  const user = new model();
  user.name = 'neo';
  expect(() => toMongooseOutput({ name: 'neo' } as never)).toThrow(
    i18n.t('plain_object_requires_model'),
  );
  expect(() => toMongooseOutput([{ name: 'neo' }] as never)).toThrow(
    i18n.t('plain_object_requires_model'),
  );
  expect(() => toMongooseOutput(user.toObject() as never)).toThrow(
    i18n.t('plain_object_requires_model'),
  );
  expect(() => toMongooseOutput({ _id: oid(), name: 'neo' } as never)).toThrow(
    i18n.t('plain_object_requires_model'),
  );
  expect(toMongooseOutput(user)).toMatchObject({ name: 'neo' });
  expect(toMongooseOutput([user])).toEqual([expect.objectContaining({ name: 'neo' })]);
  expect(toMongooseOutput([])).toEqual([]);
  expect(toMongooseOutput([null])).toEqual([null]);
  expect(() => toMongooseOutput([user, { name: 'ada' }] as never)).toThrow(
    i18n.t('plain_object_requires_model'),
  );
});

test('非法模型会抛错', () => {
  expect(() => toMongooseOutput({ name: 'neo' }, {} as never)).toThrow(
    i18n.t('invalid_model'),
  );
  expect(() => toMongooseOutput(null, {} as never)).toThrow(i18n.t('invalid_model'));
});

test('Document 始终按自身模型转换，不读取第二个参数', () => {
  const model = defineMongooseModel('output_doc_ignore_model', {
    schemas: { big: field.bigint() },
    timestamps: false,
  });
  const other = defineMongooseModel('output_doc_ignore_other', {
    schemas: { big: field.number() },
    timestamps: false,
  });
  const user = new model();
  user.big = 9n;
  const convert = toMongooseOutput as (data: unknown, model?: unknown) => unknown;
  expect(convert(user, other)).toMatchObject({ big: 9n });
  expect(convert([user], other)).toEqual([expect.objectContaining({ big: 9n })]);
});

test('传入模型后 lean 的 bigint 数字也会收成 bigint', () => {
  const model = defineMongooseModel('output_lean_bigint', {
    schemas: {
      big: field.bigint(),
      count: field.int(),
      items: field.array(field.bigint()),
      pair: field.tuple([field.bigint(), field.string()]).rest(field.bigint()),
      bag: field.map(field.bigint()),
      nested: field.object({ big: field.bigint() }),
      extra: field.object({ name: field.string() }).additional(field.bigint()),
      value: field.anyOf([field.bigint(), field.string()]),
      mixed: field.anyOf([field.bigint(), field.number()]),
    },
  });
  const id = oid();
  const lean = {
    _id: id,
    big: 9,
    count: 2,
    items: [1, mongo.Long.fromBigInt(9007199254740993n)],
    pair: [3, 'x', 4],
    bag: { n: 5 },
    nested: { big: 6 },
    extra: { name: 'neo', fee: 7 },
    value: 8,
    mixed: 9,
  };
  expect(toMongooseOutput(lean, model)).toEqual({
    id,
    big: 9n,
    count: 2,
    items: [1n, 9007199254740993n],
    pair: [3n, 'x', 4n],
    bag: { n: 5n },
    nested: { big: 6n },
    extra: { name: 'neo', fee: 7n },
    value: 8n,
    mixed: 9,
  });
  expect(
    toMongooseOutput(
      [
        {
          _id: id,
          big: mongo.Long.fromBigInt(11n),
          count: 1,
          items: [],
          pair: [1, 'a'],
          bag: new Map([['n', 2]]),
          nested: { big: 3n },
          extra: { name: 'ada' },
          value: 'ok',
          mixed: 4,
        },
      ],
      model,
    ),
  ).toEqual([
    {
      id,
      big: 11n,
      count: 1,
      items: [],
      pair: [1n, 'a'],
      bag: { n: 2n },
      nested: { big: 3n },
      extra: { name: 'ada' },
      value: 'ok',
      mixed: 4,
    },
  ]);
});

test('文档上的 bigint 保持 bigint', () => {
  const model = defineMongooseModel('output_doc_bigint', {
    schemas: { big: field.bigint() },
    timestamps: false,
  });
  const user = new model();
  user.big = 9n;
  expect(toMongooseOutput(user)).toMatchObject({ big: 9n });
  expect(toMongooseOutput([user])).toEqual([expect.objectContaining({ big: 9n })]);
});

test('bigint 读出转换覆盖空值、异常形态和组合器分支', () => {
  const model = defineMongooseModel('output_bigint_edges', {
    schemas: {
      big: field.bigint().nullable(),
      items: field.array(field.bigint()),
      pair: field.tuple([field.string()]),
      nested: field.object({ big: field.bigint() }),
      bag: field.map(field.bigint()),
      obj: field.anyOf([field.object({ big: field.bigint() }), field.string()]),
      list: field.anyOf([field.array(field.bigint()), field.string()]),
      huge: field.anyOf([field.bigint(), field.string()]),
    },
  });
  expect(
    toMongooseOutput(
      {
        big: null,
        items: 'nope',
        pair: 'nope',
        nested: ['x'],
        bag: 1,
        obj: { big: 4 },
        list: [5, mongo.Long.fromBigInt(6n)],
        huge: mongo.Long.fromBigInt(7n),
      },
      model,
    ),
  ).toMatchObject({
    big: null,
    items: 'nope',
    pair: 'nope',
    nested: ['x'],
    bag: 1,
    obj: { big: 4n },
    list: [5n, 6n],
    huge: 7n,
  });
  expect(
    toMongooseOutput(
      {
        big: 1.5,
        items: [null],
        pair: ['a', 2],
        nested: { big: '8' },
        bag: { n: 9 },
        obj: 'ok',
        list: 'ok',
        huge: '10',
      },
      model,
    ),
  ).toMatchObject({
    big: 1.5,
    items: [null],
    pair: ['a', 2],
    nested: { big: '8' },
    bag: { n: 9n },
    obj: 'ok',
    list: 'ok',
    huge: '10',
  });

  const nestedDocModel = defineMongooseModel('output_nested_doc_bigint', {
    schemas: {
      child: field.object({ big: field.bigint() }),
    },
    timestamps: false,
  });
  const parent = new nestedDocModel();
  parent.child = { big: 3n };
  expect(toMongooseOutput(parent)).toMatchObject({
    child: { big: 3n },
  });
  expect(toMongooseOutput({ child: parent.child }, nestedDocModel)).toMatchObject({
    child: { big: 3n },
  });

  const cleared = defineMongooseModel('output_bigint_cleared_shape', {
    schemas: {
      pair: field.tuple([field.bigint()]),
      value: field.anyOf([field.bigint(), field.string()]),
    },
  });
  const table = MongooseSchema.fieldsOf(cleared)!;
  (table['pair'] as unknown as { config: { items?: unknown } }).config.items = undefined;
  (table['value'] as unknown as { config: { members?: unknown } }).config.members =
    undefined;
  expect(toMongooseOutput({ pair: [1, 2], value: 3 }, cleared)).toEqual({
    pair: [1, 2],
    value: 3,
  });
});

test('传入模型时顶层叶子值与 BSON 数组保持原形态', () => {
  const buf = Buffer.from('hi');
  const when = new Date('2026-01-01T00:00:00.000Z');
  const id = oid();
  const amount = mongo.Decimal128.fromString('1.5');
  const map = new Map<string, unknown>([['owner', id]]);
  const long = mongo.Long.fromBigInt(9n);
  const binary = new mongo.Binary(buf);
  const uuid = new mongo.UUID('550e8400-e29b-41d4-a716-446655440000');

  expect(toMongooseOutput(buf, plainModel)).toBe(buf);
  expect(toMongooseOutput(when, plainModel)).toBe(when);
  expect(toMongooseOutput(id, plainModel)).toBe(id);
  const decimal = toMongooseOutput(amount, plainModel) as Decimal;
  expect(decimal).toBeInstanceOf(Decimal);
  expect(decimal.toJSON()).toBe('1.5');
  expect(toMongooseOutput(map, plainModel)).toEqual({ owner: id });
  expect(toMongooseOutput(long, plainModel)).toBe(9n);
  expect(toMongooseOutput(binary, plainModel)).toEqual(buf);
  expect(toMongooseOutput(uuid, plainModel)).toBe('550e8400-e29b-41d4-a716-446655440000');
  expect(toMongooseOutput([buf, when, id], plainModel)).toEqual([buf, when, id]);
  expect(toMongooseOutput([amount], plainModel)).toEqual([expect.any(Decimal)]);
  expect(toMongooseOutput([map], plainModel)).toEqual([{ owner: id }]);
});

test('anyOf 按运行时形态选择对象、数组、元组或 Map 分支', () => {
  const model = defineMongooseModel('output_anyof_shapes', {
    schemas: {
      objectThenArray: field.anyOf([
        field.object({ n: field.bigint() }),
        field.array(field.bigint()),
      ]),
      arrayThenObject: field.anyOf([
        field.array(field.bigint()),
        field.object({ n: field.bigint() }),
      ]),
      pair: field.anyOf([field.tuple([field.bigint(), field.string()]), field.string()]),
      bag: field.anyOf([field.map(field.bigint()), field.string()]),
      twoObj: field.anyOf([
        field.object({ a: field.bigint() }),
        field.object({ b: field.bigint() }),
      ]),
      objectOrMap: field.anyOf([
        field.object({ n: field.bigint() }),
        field.map(field.string()),
      ]),
      nested: field.anyOf([
        field.anyOf([field.tuple([field.bigint()]), field.string()]),
        field.boolean(),
      ]),
    },
    timestamps: false,
  });

  expect(
    toMongooseOutput(
      {
        objectThenArray: [1, 2],
        arrayThenObject: [3, mongo.Long.fromBigInt(4n)],
        pair: [5, 'x'],
        bag: { n: 6 },
        twoObj: { b: 7 },
        objectOrMap: { n: 8 },
        nested: [9],
      },
      model,
    ),
  ).toEqual({
    objectThenArray: [1n, 2n],
    arrayThenObject: [3n, 4n],
    pair: [5n, 'x'],
    bag: { n: 6n },
    twoObj: { b: 7n },
    objectOrMap: { n: 8n },
    nested: [9n],
  });
  expect(
    toMongooseOutput(
      {
        objectThenArray: { n: 1 },
        arrayThenObject: { n: 2 },
        pair: 'ok',
        bag: 'skip',
        twoObj: { a: 3 },
        objectOrMap: { extra: 'z' },
        nested: true,
      },
      model,
    ),
  ).toEqual({
    objectThenArray: { n: 1n },
    arrayThenObject: { n: 2n },
    pair: 'ok',
    bag: 'skip',
    twoObj: { a: 3n },
    objectOrMap: { extra: 'z' },
    nested: true,
  });
  expect(
    toMongooseOutput(
      {
        objectThenArray: [1, 2],
        arrayThenObject: [3],
        pair: [4, 'y'],
        bag: new Map([['n', 5]]),
        twoObj: { a: 6, extra: 1 },
        objectOrMap: { extra: 'z' },
        nested: 'ok',
      },
      model,
    ),
  ).toMatchObject({
    pair: [4n, 'y'],
    bag: { n: 5n },
    twoObj: { a: 6n, extra: 1 },
  });
});

test('anyOf 覆盖 tuple rest、additional、叶子形态和未命中回退', () => {
  const model = defineMongooseModel('output_anyof_more_shapes', {
    schemas: {
      restPair: field.anyOf([
        field.tuple([field.bigint()]).rest(field.string()),
        field.string(),
      ]),
      extraObj: field.anyOf([
        field.object({ a: field.bigint() }).additional(field.bigint()),
        field.object({ b: field.string() }),
      ]),
      tupleOrArray: field.anyOf([
        field.array(field.number()),
        field.tuple([field.bigint(), field.bigint()]),
      ]),
      leaves: field.anyOf([
        field.boolean(),
        field.date(),
        field.buffer(),
        field.decimal128(),
        field.objectId(),
        field.uuid(),
        field.literal('ok'),
        field.int(),
        field.number(),
      ]),
      unmatched: field.anyOf([field.tuple([field.string()]), field.boolean()]),
      shortRest: field.anyOf([
        field.tuple([field.bigint(), field.string()]).rest(field.int()),
        field.boolean(),
      ]),
      badMap: field.anyOf([field.map(field.string()), field.boolean()]),
    },
    timestamps: false,
  });
  const when = new Date('2026-01-01T00:00:00.000Z');
  const payload = Buffer.from('hi');
  const amount = mongo.Decimal128.fromString('2.5');
  const id = oid();

  expect(
    toMongooseOutput(
      {
        restPair: [1, 'a', 'b'],
        extraObj: { a: 2, fee: 3 },
        tupleOrArray: [4, 5],
        leaves: true,
        unmatched: ['a', 'b'],
        shortRest: [1],
        badMap: { n: 1 },
      },
      model,
    ),
  ).toMatchObject({
    restPair: [1n, 'a', 'b'],
    extraObj: { a: 2n, fee: 3n },
    tupleOrArray: [4n, 5n],
    leaves: true,
    unmatched: ['a', 'b'],
    shortRest: [1],
    badMap: { n: 1 },
  });
  expect(toMongooseOutput({ leaves: when }, model)).toEqual({ leaves: when });
  expect(toMongooseOutput({ leaves: payload }, model)).toEqual({ leaves: payload });
  expect(
    (
      toMongooseOutput({ leaves: amount }, model) as { leaves: Decimal }
    ).leaves.toString(),
  ).toBe('2.5');
  expect(toMongooseOutput({ leaves: id }, model)).toEqual({ leaves: id });
  expect(
    toMongooseOutput(
      { leaves: new mongo.UUID('550e8400-e29b-41d4-a716-446655440000') },
      model,
    ),
  ).toEqual({ leaves: '550e8400-e29b-41d4-a716-446655440000' });
  expect(toMongooseOutput({ leaves: 'ok' }, model)).toEqual({ leaves: 'ok' });
  expect(toMongooseOutput({ leaves: 7 }, model)).toEqual({ leaves: 7 });
  expect(toMongooseOutput({ restPair: 'x' }, model)).toEqual({ restPair: 'x' });
  expect(toMongooseOutput({ extraObj: { b: 'z' } }, model)).toEqual({
    extraObj: { b: 'z' },
  });
  expect(toMongooseOutput({ tupleOrArray: [4, 'x'] }, model)).toEqual({
    tupleOrArray: [4, 'x'],
  });
});

test('anyOf 对象分支按 Document 字段打分，并区分对象与 Map', () => {
  const model = defineMongooseModel('output_anyof_doc_and_map', {
    schemas: {
      twoObj: field.anyOf([
        field.object({ a: field.bigint() }),
        field.object({ b: field.bigint() }),
      ]),
      objectOrMap: field.anyOf([
        field.object({ n: field.string() }),
        field.map(field.bigint()),
      ]),
      tupleOrBool: field.anyOf([
        field.tuple([field.bigint(), field.string()]),
        field.boolean(),
      ]),
    },
    timestamps: false,
  });
  const nested = defineMongooseModel('output_anyof_nested_doc', {
    schemas: { b: field.bigint() },
    timestamps: false,
  });
  const child = new nested();
  child.b = 7n;

  expect(
    toMongooseOutput(
      {
        twoObj: child,
        objectOrMap: { n: 8 },
        tupleOrBool: true,
      },
      model,
    ),
  ).toMatchObject({
    twoObj: { b: 7n },
    objectOrMap: { n: 8 },
    tupleOrBool: true,
  });
  expect(
    toMongooseOutput(
      {
        twoObj: { a: 3 },
        objectOrMap: { extra: 9 },
        tupleOrBool: true,
      },
      model,
    ),
  ).toEqual({
    twoObj: { a: 3n },
    objectOrMap: { extra: 9n },
    tupleOrBool: true,
  });
});

test('anyOf 匹配时空值视为命中，缺 members 时按空列表', () => {
  const model = defineMongooseModel('output_anyof_null_and_empty_members', {
    schemas: {
      pair: field.tuple([field.anyOf([field.bigint(), field.string()]), field.string()]),
      value: field.anyOf([field.string(), field.number()]),
    },
    timestamps: false,
  });
  expect(toMongooseOutput({ pair: [null, 'x'], value: 'ok' }, model)).toEqual({
    pair: [null, 'x'],
    value: 'ok',
  });

  const table = MongooseSchema.fieldsOf(model)!;
  (table['value'] as unknown as { config: { members?: unknown } }).config.members =
    undefined;
  expect(toMongooseOutput({ pair: [1, 'x'], value: 'keep' }, model)).toEqual({
    pair: [1n, 'x'],
    value: 'keep',
  });
});

test('未知字段形态按原值读出', () => {
  const model = defineMongooseModel('output_unknown_field_kind', {
    schemas: {
      name: field.string(),
      value: field.anyOf([field.string(), field.number()]),
    },
    timestamps: false,
  });
  const table = MongooseSchema.fieldsOf(model)!;
  (table['name'] as unknown as { kind: string }).kind = 'unknown';
  (table['value'] as unknown as { config: { members?: unknown } }).config.members = [
    table['name'],
  ];
  expect(toMongooseOutput({ name: 'neo', value: 'ok' }, model)).toEqual({
    name: 'neo',
    value: 'ok',
  });
});

test('Decimal128 转 Decimal 时保留 34 位有效数字', () => {
  const digits = '1.234567890123456789012345678901234';
  const output = toMongooseOutput(mongo.Decimal128.fromString(digits)) as Decimal;
  expect(output).toBeInstanceOf(Decimal);
  expect(output.constructor).toBe(Decimal);
  expect(output.toString()).toBe(digits);
  const nines = '9'.repeat(34);
  const wide = toMongooseOutput(mongo.Decimal128.fromString(nines)) as Decimal;
  expect(wide.eq(nines)).toBe(true);
});

test('已是 Decimal 的值保持原实例', () => {
  const amount = new Decimal('8.5');
  expect(toMongooseOutput(amount)).toBe(amount);
  expect(toMongooseOutput({ amount }, plainModel)).toEqual({ amount });
});
