import { expect, test } from 'vitest';
import { defineMongooseModel, toMongooseOutput, field } from '../../src';
import { MongooseSchema } from '../../src/schema';
import { mongo } from 'mongoose';

const hex = '67e4c72dd163c5dbf922b752';
const oid = () => mongo.ObjectId.createFromHexString(hex);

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

test('顶层 bigint 转成字符串', () => {
  expect(toMongooseOutput(9n)).toBe('9');
  expect(toMongooseOutput(-9223372036854775808n)).toBe('-9223372036854775808');
});

test('顶层 Buffer / Binary 转成 Base64 字符串', () => {
  expect(toMongooseOutput(Buffer.from('hi'))).toBe('aGk=');
  expect(toMongooseOutput(Buffer.alloc(0))).toBe('');
  expect(toMongooseOutput(new mongo.Binary(Buffer.from('hi')))).toBe('aGk=');
});

test('顶层 ObjectId / Decimal128 / UUID 直接转字符串', () => {
  expect(toMongooseOutput(oid())).toBe(hex);
  expect(toMongooseOutput(mongo.Decimal128.fromString('1.5'))).toBe('1.5');
  expect(toMongooseOutput(new mongo.UUID('550e8400-e29b-41d4-a716-446655440000'))).toBe(
    '550e8400-e29b-41d4-a716-446655440000',
  );
});

test('UUID 不会被当成普通 Binary 收成 Buffer', () => {
  const uuid = new mongo.UUID('550e8400-e29b-41d4-a716-446655440000');
  expect(toMongooseOutput({ uuid })).toEqual({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
  });
  const fakeUuidBinary = {
    _bsontype: 'Binary',
    sub_type: mongo.Binary.SUBTYPE_UUID,
    buffer: uuid.buffer,
    toString: () => '550e8400-e29b-41d4-a716-446655440000',
  };
  expect(toMongooseOutput({ uuid: fakeUuidBinary })).toEqual({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
  });
  expect(
    toMongooseOutput({
      uuid: {
        _bsontype: 'UUID',
        toString: () => '550e8400-e29b-41d4-a716-446655440000',
      },
    }),
  ).toEqual({ uuid: '550e8400-e29b-41d4-a716-446655440000' });
  const oldUuid = Object.create({
    constructor: { name: 'UUID' },
    toString() {
      return '550e8400-e29b-41d4-a716-446655440000';
    },
  }) as { _subtype: number; toString: () => string };
  oldUuid._subtype = mongo.Binary.SUBTYPE_UUID_OLD;
  expect(toMongooseOutput({ uuid: oldUuid })).toEqual({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
  });
});

test('_bsontype 标记的 ObjectId / Decimal128 也能转换', () => {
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
  expect(toMongooseOutput({ owner: fakeId, amount: fakeDecimal })).toEqual({
    owner: hex,
    amount: '9.5',
  });
});

test('普通对象保留非 mongo 字段', () => {
  expect(toMongooseOutput({ foo: '123', bar: 456 })).toEqual({
    foo: '123',
    bar: 456,
  });
});

test('数组逐项转换', () => {
  expect(
    toMongooseOutput([
      { foo: '123', bar: 456 },
      { foo: 'ijk', bar: 789 },
    ]),
  ).toEqual([
    { foo: '123', bar: 456 },
    { foo: 'ijk', bar: 789 },
  ]);
});

test('_id 转为 id，时间戳保留', () => {
  const createdAt = new Date('2025-04-05T14:48:37.381Z');
  expect(
    toMongooseOutput({
      _id: oid(),
      foo: 'abc',
      createdAt,
      updatedAt: createdAt,
      created_at: createdAt,
      updated_at: createdAt,
    }),
  ).toEqual({
    id: hex,
    foo: 'abc',
    createdAt,
    updatedAt: createdAt,
    created_at: createdAt,
    updated_at: createdAt,
  });
});

test('对象上已有 id 时保留 _id', () => {
  expect(
    toMongooseOutput({
      _id: oid(),
      id: 'custom',
      name: 'neo',
    }),
  ).toEqual({
    _id: hex,
    id: 'custom',
    name: 'neo',
  });
});

test('保留业务字段 __v', () => {
  expect(toMongooseOutput({ _id: oid(), name: 'neo', __v: 0 })).toEqual({
    id: hex,
    name: 'neo',
    __v: 0,
  });
});

test('转换 Decimal128', () => {
  expect(
    toMongooseOutput({
      foo: 'abc',
      bar: mongo.Decimal128.fromString('1234'),
    }),
  ).toEqual({
    bar: '1234',
    foo: 'abc',
  });
});

test('转换 ObjectId', () => {
  expect(
    toMongooseOutput({
      foo: 'abc',
      bar: oid(),
    }),
  ).toEqual({
    bar: hex,
    foo: 'abc',
  });
});

test('递归转换嵌套对象和数组', () => {
  expect(
    toMongooseOutput({
      _id: oid(),
      owner: oid(),
      amount: mongo.Decimal128.fromString('8.5'),
      nested: {
        owner: oid(),
        amount: mongo.Decimal128.fromString('1.25'),
      },
      items: [{ owner: oid(), amount: mongo.Decimal128.fromString('2') }, null],
    }),
  ).toEqual({
    id: hex,
    owner: hex,
    amount: '8.5',
    nested: { owner: hex, amount: '1.25' },
    items: [{ owner: hex, amount: '2' }, null],
  });
});

test('所有 _id 都改成 id，已有 id 时保留 _id', () => {
  expect(
    toMongooseOutput({
      _id: oid(),
      child: { _id: oid(), name: 'kid' },
      extra: { item: { _id: oid(), label: 'a' } },
      mixed: { _id: 'biz', name: 'm' },
      bag: { id: 'custom', _id: oid() },
    }),
  ).toEqual({
    id: hex,
    child: { id: hex, name: 'kid' },
    extra: { item: { id: hex, label: 'a' } },
    mixed: { id: 'biz', name: 'm' },
    bag: { id: 'custom', _id: hex },
  });
});

test('数组里的文档主键也会改名为 id', () => {
  expect(
    toMongooseOutput([
      { _id: oid(), name: 'neo' },
      { _id: oid(), id: 'custom', name: 'ada' },
    ]),
  ).toEqual([
    { id: hex, name: 'neo' },
    { _id: hex, id: 'custom', name: 'ada' },
  ]);
});

test('Date 保持原样，Buffer / bigint 转成字符串', () => {
  const when = new Date('2026-01-01T00:00:00.000Z');
  const payload = Buffer.from('hi');
  const result = toMongooseOutput({
    when,
    payload,
    big: 9n,
    empty: null,
  });
  expect(result).toEqual({
    when,
    payload: 'aGk=',
    big: '9',
    empty: null,
  });
  expect(
    JSON.parse(JSON.stringify({ payload: result.payload, big: result.big })),
  ).toEqual({
    payload: 'aGk=',
    big: '9',
  });
  expect(toMongooseOutput({ payload: Buffer.alloc(0) })).toEqual({ payload: '' });
});

test('BSON Binary 转为 Base64 字符串，Long 转为字符串', () => {
  const payload = Buffer.from('hi');
  const binary = new mongo.Binary(payload);
  const long = mongo.Long.fromBigInt(9n);
  const result = toMongooseOutput({
    payload: binary,
    big: long,
    nested: { payload: binary, big: long },
  });
  expect(result.payload).toBe('aGk=');
  expect(result.big).toBe('9');
  expect(result.nested.payload).toBe('aGk=');
  expect(result.nested.big).toBe('9');

  const fakeBinary = {
    _bsontype: 'Binary',
    buffer: payload,
    value: () => payload,
  };
  const fakeLong = { _bsontype: 'Long', low: 11, high: 0, toString: () => '11' };
  expect(toMongooseOutput({ payload: fakeBinary, big: fakeLong })).toEqual({
    payload: 'aGk=',
    big: '11',
  });
});

test('BSON Binary 只转换 position 之前的有效字节', () => {
  const binary = new mongo.Binary(Buffer.from('hiXXXX'));
  binary.position = 2;
  const result = toMongooseOutput({ payload: binary });
  expect(result.payload).toBe('aGk=');

  const fakeBinary = {
    _bsontype: 'Binary',
    buffer: Buffer.from('abcdef'),
    position: 3,
  };
  const fake = toMongooseOutput({ payload: fakeBinary });
  expect(fake.payload).toBe(Buffer.from('abc').toString('base64'));

  const whole = toMongooseOutput({
    payload: { _bsontype: 'Binary', buffer: Buffer.from('xyz') },
  });
  expect(whole.payload).toBe(Buffer.from('xyz').toString('base64'));
});

test('Map 展成普通对象并递归转换', () => {
  const extra = new Map<string, unknown>([
    ['owner', oid()],
    ['amount', mongo.Decimal128.fromString('3')],
  ]);
  expect(toMongooseOutput({ extra })).toEqual({
    extra: { owner: hex, amount: '3' },
  });
  expect(
    toMongooseOutput({
      extra: new Map<string, unknown>([['_id', oid()]]),
    }),
  ).toEqual({
    extra: { id: hex },
  });
  expect(
    toMongooseOutput({
      extra: new Map<string, unknown>([
        ['id', 'custom'],
        ['_id', oid()],
      ]),
    }),
  ).toEqual({
    extra: { id: 'custom', _id: hex },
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

  const result = toMongooseOutput(user);
  expect(result).toMatchObject({
    nickname: 'foo',
    age: '123',
  });
  expect(result).toHaveProperty('id');
  expect(result).not.toHaveProperty('_id');
  expect(typeof result.id).toBe('string');
});

test('自有 __proto__ 键不会改掉输出对象原型', () => {
  const input = JSON.parse('{"extra":{"__proto__":{"polluted":"yes"},"ok":1}}') as {
    extra: Record<string, unknown>;
  };
  const result = toMongooseOutput(input) as { extra: Record<string, unknown> };
  expect(Object.getPrototypeOf(result.extra)).toBe(Object.prototype);
  expect(Object.prototype.hasOwnProperty.call(result.extra, '__proto__')).toBe(true);
  expect(result.extra['ok']).toBe(1);
  expect(Object.prototype).not.toHaveProperty('polluted');
});

test('Map 的 __proto__ 键不会改掉输出对象原型', () => {
  const result = toMongooseOutput({
    extra: new Map<string, unknown>([
      ['__proto__', { polluted: 'map' }],
      ['ok', 1],
    ]),
  }) as { extra: Record<string, unknown> };
  expect(Object.getPrototypeOf(result.extra)).toBe(Object.prototype);
  expect(Object.prototype.hasOwnProperty.call(result.extra, '__proto__')).toBe(true);
  expect(result.extra['ok']).toBe(1);
});

test('Mixed 里带 _bsontype 的普通对象不会被当成 BSON', () => {
  expect(
    toMongooseOutput({
      payload: { _bsontype: 'Decimal128', note: 'user' },
    }),
  ).toEqual({
    payload: { _bsontype: 'Decimal128', note: 'user' },
  });
  expect(
    toMongooseOutput({
      payload: { _bsontype: 'ObjectId', note: 'user' },
    }),
  ).toEqual({
    payload: { _bsontype: 'ObjectId', note: 'user' },
  });
  expect(
    toMongooseOutput({
      payload: { _bsontype: 'Long', note: 'user' },
    }),
  ).toEqual({
    payload: { _bsontype: 'Long', note: 'user' },
  });
  expect(
    toMongooseOutput({
      payload: { _bsontype: 'Binary', note: 'user' },
    }),
  ).toEqual({
    payload: { _bsontype: 'Binary', note: 'user' },
  });
});

test('JSON 序列化 Decimal128 不再露出 $numberDecimal', () => {
  const json = JSON.stringify(
    toMongooseOutput({
      _id: oid(),
      amount: mongo.Decimal128.fromString('8.5'),
    }),
  );
  expect(json).toBe(`{"id":"${hex}","amount":"8.5"}`);
});

test('传入模型后 lean 的 bigint 数字也会收成字符串', () => {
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
  const lean = {
    _id: oid(),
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
    id: hex,
    big: '9',
    count: 2,
    items: ['1', '9007199254740993'],
    pair: ['3', 'x', '4'],
    bag: { n: '5' },
    nested: { big: '6' },
    extra: { name: 'neo', fee: '7' },
    value: '8',
    mixed: 9,
  });
  expect(
    toMongooseOutput(
      [
        {
          _id: oid(),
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
      id: hex,
      big: '11',
      count: 1,
      items: [],
      pair: ['1', 'a'],
      bag: { n: '2' },
      nested: { big: '3' },
      extra: { name: 'ada' },
      value: 'ok',
      mixed: 4,
    },
  ]);
});

test('文档上的 bigint 会收成字符串', () => {
  const model = defineMongooseModel('output_doc_bigint', {
    schemas: { big: field.bigint() },
    timestamps: false,
  });
  const user = new model();
  user.big = 9n;
  expect(toMongooseOutput(user)).toMatchObject({ big: '9' });
  expect(toMongooseOutput(user, model)).toMatchObject({ big: '9' });
  expect(toMongooseOutput([user], model)).toEqual([
    expect.objectContaining({ big: '9' }),
  ]);
  expect(JSON.stringify(toMongooseOutput(user))).toContain('"big":"9"');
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
    obj: { big: '4' },
    list: ['5', '6'],
    huge: '7',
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
    bag: { n: '9' },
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
  expect(toMongooseOutput(parent, nestedDocModel)).toMatchObject({
    child: { big: '3' },
  });
  expect(toMongooseOutput({ child: parent.child }, nestedDocModel)).toMatchObject({
    child: { big: '3' },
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
