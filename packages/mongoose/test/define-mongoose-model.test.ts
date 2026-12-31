import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { mongo } from 'mongoose';
import { afterEach, beforeEach, expect, test } from 'vitest';
import {
  defineMongooseModel,
  mongooseInput,
  mongooseOutput,
  toMongooseOutput,
  field,
} from '../src';
import { rule, validate } from '@aomex/common';
import { i18n } from '../src/i18n';
import { getMongoBinary } from './helper/get-mongo-binary';

let mongod!: MongoMemoryServer;

beforeEach(async () => {
  mongod = await MongoMemoryServer.create({ binary: getMongoBinary() });
  await mongoose.connect(mongod.getUri());
}, 60_000 /* start mongod */);

afterEach(async () => {
  Object.keys(mongoose.models).forEach((modelName) => {
    mongoose.deleteModel(modelName);
  });
  await mongoose.disconnect();
  await mongod.stop({ doCleanup: true });
});

test('文档始终带 _id', async () => {
  const model = defineMongooseModel('foo_id_required', {
    schemas: { name: field.string() },
  });
  const created = await model.create({ name: 'neo' });
  expect(created._id).toBeInstanceOf(mongo.ObjectId);
});

test('模型名称和集合名称一致', async () => {
  const model1 = defineMongooseModel('user', {
    schemas: {},
  });
  const model2 = defineMongooseModel('admin', {
    schemas: {},
  });
  await model1.syncIndexes();
  await model2.syncIndexes();
  const collections = await mongoose.connection.listCollections();
  expect(collections.map((item) => item.name).sort()).toMatchInlineSnapshot(`
    [
      "admin",
      "user",
    ]
  `);
});

test('索引', async () => {
  const model = defineMongooseModel('foo', {
    schemas: { foo: field.string(), bar: field.number() },
    indexes: [
      { fields: { foo: 'asc', bar: 'asc' } },
      { fields: { foo: 'desc' }, unique: true },
    ],
  });
  await model.syncIndexes();
  await expect(model.listIndexes()).resolves.toMatchInlineSnapshot(`
    [
      {
        "key": {
          "_id": 1,
        },
        "name": "_id_",
        "v": 2,
      },
      {
        "key": {
          "bar": 1,
          "foo": 1,
        },
        "name": "foo_1_bar_1",
        "v": 2,
      },
      {
        "key": {
          "foo": -1,
        },
        "name": "foo_-1",
        "unique": true,
        "v": 2,
      },
    ]
  `);
});

test('必填字段', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      str1: field.string(),
    },
  });

  await expect(() =>
    // @ts-expect-error 缺少必填字段，运行时由 mongoose 拒绝
    model.create({}),
  ).rejects.toThrow('Path `str1` is required.');

  const result = await model.create({ str1: 'bar' });
  const json = result.toJSON();
  Reflect.deleteProperty(json, '_id');
  expect(json).toMatchInlineSnapshot(`
    {
      "str1": "bar",
    }
  `);
});

test('选填字段', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      str1: field.string(),
      str2: field.string().optional(),
    },
  });

  {
    const result = await model.create({ str1: 'bar' });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "str1": "bar",
      }
    `);
  }

  {
    const result = await model.create({ str1: 'bar', str2: 'xyz' });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "str1": "bar",
        "str2": "xyz",
      }
    `);
  }
});

test('空值字段', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      str1: field.string(),
      str2: field.string().nullable(),
    },
  });

  {
    const result = await model.create({ str1: 'bar' });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "str1": "bar",
        "str2": null,
      }
    `);
  }

  {
    const result = await model.create({ str1: 'bar', str2: 'xyz' });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "str1": "bar",
        "str2": "xyz",
      }
    `);
  }
});

test('nullable 带 default 时省略写入用默认值，显式 null 仍保留', async () => {
  const model = defineMongooseModel('nullable_with_default', {
    schemas: {
      name: field.string(),
      role: field.string().nullable().default('abc'),
    },
  });

  const omitted = await model.create({ name: 'neo' });
  expect(omitted.role).toBe('abc');

  const explicitNull = await model.create({ name: 'neo', role: null });
  expect(explicitNull.role).toBeNull();
});

test('自动填充字段', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      str1: field.string(),
      str2: field.string().default('abc'),
    },
  });

  {
    const result = await model.create({ str1: 'bar' });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "str1": "bar",
        "str2": "abc",
      }
    `);
  }

  {
    const result = await model.create({ str1: 'bar', str2: 'xyz' });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "str1": "bar",
        "str2": "xyz",
      }
    `);
  }
});

test('数字', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      num1: field.number(),
      num2: field.number().default(1),
    },
  });

  {
    const result = await model.create({ num1: 123 });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "num1": 123,
        "num2": 1,
      }
    `);
  }

  {
    const result = await model.create({ num1: 123, num2: 245.45 });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "num1": 123,
        "num2": 245.45,
      }
    `);
  }
});

test('布尔值', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      bool1: field.boolean(),
      bool2: field.boolean().default(false),
    },
  });

  {
    const result = await model.create({ bool1: true });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "bool1": true,
        "bool2": false,
      }
    `);
  }

  {
    const result = await model.create({ bool1: true, bool2: true });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "bool1": true,
        "bool2": true,
      }
    `);
  }
});

test('时间', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      date1: field.date(),
      date2: field.date().default(new Date('2025-04-05T00:00:00Z')),
    },
  });

  {
    const result = await model.create({ date1: new Date('2005-01-01T00:00:00Z') });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "date1": 2005-01-01T00:00:00.000Z,
        "date2": 2025-04-05T00:00:00.000Z,
      }
    `);
  }

  {
    const result = await model.create({
      date1: new Date('2005-01-01T00:00:00Z'),
      date2: new Date('2006-01-01T00:00:00Z'),
    });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "date1": 2005-01-01T00:00:00.000Z,
        "date2": 2006-01-01T00:00:00.000Z,
      }
    `);
  }
});

test('Decimal128', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      dec1: field.decimal128(),
      dec2: field.decimal128().default(new mongo.Decimal128('12345')),
    },
  });

  {
    const result = await model.create({ dec1: new mongo.Decimal128('11') });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "dec1": {
          "$numberDecimal": "11",
        },
        "dec2": {
          "$numberDecimal": "12345",
        },
      }
    `);
  }

  {
    const result = await model.create({
      dec1: new mongo.Decimal128('11'),
      dec2: new mongo.Decimal128('12'),
    });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "dec1": {
          "$numberDecimal": "11",
        },
        "dec2": {
          "$numberDecimal": "12",
        },
      }
    `);
  }
});

test('objectId', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      obj1: field.objectId(),
      obj2: field.objectId().default(new mongo.ObjectId('67e4c72dd163c5dbf922b752')),
    },
  });

  {
    const result = await model.create({
      obj1: new mongo.ObjectId('67e4c72ed163c5dbf922b764'),
    });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "obj1": "67e4c72ed163c5dbf922b764",
        "obj2": "67e4c72dd163c5dbf922b752",
      }
    `);
  }

  {
    const result = await model.create({
      obj1: new mongo.ObjectId('67e4c72ed163c5dbf922b764'),
      obj2: new mongo.ObjectId('67e61bb7d163c5dbf9503080'),
    });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "obj1": "67e4c72ed163c5dbf922b764",
        "obj2": "67e61bb7d163c5dbf9503080",
      }
    `);
  }
});

test('数组', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      arr1: field.array({ hello: field.string() }),
    },
  });

  {
    const result = await model.create({ arr1: [{ hello: 'abc' }] });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "arr1": [
          {
            "hello": "abc",
          },
        ],
      }
    `);
  }

  {
    const extra = { hello: 'foo', world: 'this-property-not-saved' };
    const result = await model.create({
      arr1: [extra],
    });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "arr1": [
          {
            "hello": "foo",
          },
        ],
      }
    `);
  }

  await expect(() =>
    // @ts-expect-error 非法：元素应为对象
    model.create({ arr1: 'abc' }),
  ).rejects.toThrow(Error);
  await expect(() =>
    // @ts-expect-error 非法：元素应为对象
    model.create({ arr1: ['abc'] }),
  ).rejects.toThrow(Error);
});

test('字符串数组按元素类型落库', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      arr1: field.array(field.string()),
    },
  });

  {
    const result = await model.create({ arr1: ['abc', '123'] });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "arr1": [
          "abc",
          "123",
        ],
      }
    `);
  }
});

test('对象', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      obj: field.object({ hello: field.string(), world: field.string() }),
    },
  });

  {
    const result = await model.create({ obj: { hello: 'foo', world: 'bar' } });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "obj": {
          "hello": "foo",
          "world": "bar",
        },
      }
    `);
  }

  await expect(() =>
    // @ts-expect-error 非法：应为对象
    model.create({ obj: 'abc' }),
  ).rejects.toThrow(Error);
  await expect(() =>
    // @ts-expect-error 嵌套对象缺少必填字段
    model.create({ obj: { hello: 'foo' } }),
  ).rejects.toThrow(Error);
});

test('顶层嵌套裸对象等价 rule.object', async () => {
  const viaLiteral = defineMongooseModel('foo_nested_literal', {
    schemas: {
      obj: {
        hello: field.string(),
        world: field.string(),
      },
    },
  });
  const viaObject = defineMongooseModel('foo_nested_object', {
    schemas: {
      obj: field.object({ hello: field.string(), world: field.string() }),
    },
  });

  {
    const result = await viaLiteral.create({ obj: { hello: 'foo', world: 'bar' } });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toEqual({ obj: { hello: 'foo', world: 'bar' } });
  }
  {
    const result = await viaObject.create({ obj: { hello: 'foo', world: 'bar' } });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toEqual({ obj: { hello: 'foo', world: 'bar' } });
  }

  await expect(() =>
    // @ts-expect-error 嵌套对象缺少必填字段
    viaLiteral.create({ obj: { hello: 'foo' } }),
  ).rejects.toThrow(Error);
});

test('任意类型', async () => {
  const model = defineMongooseModel('foo', {
    schemas: {
      any: field.anyOf([field.string(), field.number()]),
    },
  });

  {
    const result = await model.create({ any: 123 });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "any": 123,
      }
    `);
  }

  {
    const result = await model.create({ any: 'abc' });
    const json = result.toJSON();
    Reflect.deleteProperty(json, '_id');
    expect(json).toMatchInlineSnapshot(`
      {
        "any": "abc",
      }
    `);
  }

  {
    {
      const result = await model.create({
        // mongoose Union 会按首个可 cast 成员收值；类型层仍拒绝 Decimal128
        any: new mongo.Decimal128('1234') as never,
      });
      expect(result.any).toBe('1234');
    }
  }
});

test('不支持的验证器', async () => {
  expect(() =>
    defineMongooseModel('foo_stream', {
      schemas: {
        // @ts-expect-error 模型字段必须使用 field
        file: rule.stream(),
      },
    }),
  ).toThrow(i18n.t('mongoose.unsupported_field', { field: 'object' }));
  expect(() =>
    defineMongooseModel('foo_uint8', {
      schemas: {
        // @ts-expect-error 模型字段必须使用 field
        bytes: rule.uint8array(),
      },
    }),
  ).toThrow(i18n.t('mongoose.unsupported_field', { field: 'object' }));
  expect(() =>
    defineMongooseModel('foo_allof', {
      schemas: {
        // @ts-expect-error allOf 不能作为模型字段
        value: rule.allOf([rule.string(), rule.email()]),
      },
    }),
  ).toThrow(i18n.t('mongoose.unsupported_field', { field: 'object' }));
});

test('时间戳', async () => {
  {
    const model = defineMongooseModel('foo-1', {
      schemas: { str: field.string() },
      timestamps: true,
    });
    const result = await model.create({ str: 'foo' });
    const json = result.toJSON();
    expect(Object.keys(json)).toMatchInlineSnapshot(`
      [
        "str",
        "_id",
        "createdAt",
        "updatedAt",
      ]
    `);
  }

  {
    const model = defineMongooseModel('foo-2', {
      schemas: { str: field.string() },
      timestamps: false,
    });
    const result = await model.create({ str: 'foo' });
    const json = result.toJSON();
    expect(Object.keys(json)).toMatchInlineSnapshot(`
      [
        "str",
        "_id",
      ]
    `);
  }

  {
    const model = defineMongooseModel('foo-3', {
      schemas: { str: field.string() },
      timestamps: {},
    });
    const result = await model.create({ str: 'foo' });
    const json = result.toJSON();
    expect(Object.keys(json)).toMatchInlineSnapshot(`
      [
        "str",
        "_id",
        "createdAt",
        "updatedAt",
      ]
    `);
  }

  {
    const model = defineMongooseModel('foo-4', {
      schemas: { str: field.string() },
      timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    });
    const result = await model.create({ str: 'foo' });
    const json = result.toJSON();
    expect(Object.keys(json)).toMatchInlineSnapshot(`
      [
        "str",
        "_id",
        "created_at",
        "updated_at",
      ]
    `);
  }

  {
    const model = defineMongooseModel('foo-5', {
      schemas: { str: field.string() },
      timestamps: { createdAt: 'created_at', updatedAt: false },
    });
    const result = await model.create({ str: 'foo' });
    const json = result.toJSON();
    expect(Object.keys(json)).toMatchInlineSnapshot(`
      [
        "str",
        "_id",
        "created_at",
      ]
    `);
  }
});

test('扩展校验器可声明并落库', async () => {
  const model = defineMongooseModel('foo_extended', {
    schemas: {
      email: field.string().shape('email'),
      uuid: field.uuid(),
      url: field.string().shape('url'),
      ulid: field.string().shape('ulid'),
      ip: field.string().shape('ip', 'v4'),
      hash: field.string().shape('hash', 'sha256'),
      count: field.int(),
      status: field.string().enum(['on', 'off']),
      role: field.literal('admin'),
      payload: field.buffer(),
      big: field.bigint(),
      profile: {
        email: field.string().shape('email'),
        count: field.int().optional(),
      },
      emails: field.array(field.string().shape('email')),
    },
  });

  const payload = Buffer.from('hi');
  const result = await model.create({
    email: 'a@example.com',
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    url: 'https://example.com',
    ulid: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
    ip: '127.0.0.1',
    hash: 'a'.repeat(64),
    count: 2,
    status: 'on',
    role: 'admin',
    payload,
    big: 9n,
    profile: { email: 'b@example.com' },
    emails: ['c@example.com'],
  });
  expect(result.email).toBe('a@example.com');
  expect(result.count).toBe(2);
  expect(result.status).toBe('on');
  expect(result.role).toBe('admin');
  expect(result.big).toBe(9n);
  expect(result.profile.email).toBe('b@example.com');
  expect(result.emails).toEqual(['c@example.com']);
  expect(Buffer.isBuffer(result.payload)).toBe(true);

  const found = await model.findOne();
  await expect(
    validate(toMongooseOutput(found), mongooseOutput(model)),
  ).resolves.toMatchObject({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    payload,
    big: 9n,
  });
  const lean = await model.findOne().lean();
  const leanOutput = toMongooseOutput(lean, model);
  expect((leanOutput as { payload: unknown }).payload).toEqual(payload);
  expect((leanOutput as { uuid: unknown }).uuid).toBe(
    '550e8400-e29b-41d4-a716-446655440000',
  );
  await expect(validate(leanOutput, mongooseOutput(model))).resolves.toMatchObject({
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    payload,
    big: 9n,
  });
});

test('int / bigint / decimal128 只转换类型，枚举交给 input，原生范围由 input 检查', async () => {
  const model = defineMongooseModel('foo_numeric_constraints', {
    schemas: {
      count: field.int().enum([1, 2]),
      big: field.bigint(),
      amount: field.decimal128(),
    },
  });
  const input = mongooseInput(model);

  await expect(
    model.create({
      count: 1,
      big: 2n,
      amount: mongo.Decimal128.fromString('1.5'),
    }),
  ).resolves.toMatchObject({ count: 1, big: 2n });
  await expect(
    // @ts-expect-error Schema 只转换 Int32，枚举不在写入类型之外再拦运行时
    model.create({
      count: 3,
      big: 9n,
      amount: mongo.Decimal128.fromString('10'),
    }),
  ).resolves.toMatchObject({ count: 3, big: 9n });
  await expect(
    validate(
      {
        count: 3,
        big: 2n,
        amount: mongo.Decimal128.fromString('1.5'),
      },
      input,
    ),
  ).rejects.toThrow();
  await expect(
    validate(
      {
        count: 1,
        big: 9n,
        amount: mongo.Decimal128.fromString('10'),
      },
      input,
    ),
  ).resolves.toMatchObject({ count: 1, big: 9n });
});

test('input 按 MongoDB 原生范围检查 int / bigint / decimal128', async () => {
  const model = defineMongooseModel('foo_mongo_native_range', {
    schemas: {
      count: field.int(),
      big: field.bigint(),
      amount: field.decimal128(),
    },
  });
  const input = mongooseInput(model);

  await expect(
    validate(
      {
        count: 2147483647,
        big: 9223372036854775807n,
        amount: '-1.5',
      },
      input,
    ),
  ).resolves.toMatchObject({ count: 2147483647, big: 9223372036854775807n });
  await expect(
    validate(
      {
        count: -2147483648,
        big: -9223372036854775808n,
        amount: '0',
      },
      input,
    ),
  ).resolves.toMatchObject({ count: -2147483648, big: -9223372036854775808n });
  await expect(
    validate(
      {
        count: 2147483648,
        big: 1n,
        amount: '1',
      },
      input,
    ),
  ).rejects.toThrow();
  await expect(
    validate(
      {
        count: -2147483649,
        big: 1n,
        amount: '1',
      },
      input,
    ),
  ).rejects.toThrow();
  await expect(
    validate(
      {
        count: 1,
        big: 9223372036854775808n,
        amount: '1',
      },
      input,
    ),
  ).rejects.toThrow();
  await expect(
    validate(
      {
        count: 1,
        big: -9223372036854775809n,
        amount: '1',
      },
      input,
    ),
  ).rejects.toThrow();
  await expect(
    validate(
      {
        count: 1,
        big: 1n,
        amount: '1e6145',
      },
      input,
    ),
  ).rejects.toThrow();
});

test('map 可按对象写入，uuid 可按字符串查询', async () => {
  const model = defineMongooseModel('foo_map_uuid', {
    schemas: {
      bag: field.map(field.number()),
      uuid: field.uuid(),
    },
  });
  const uuid = '550e8400-e29b-41d4-a716-446655440000';
  const created = await model.create({ bag: { a: 1 }, uuid });
  expect(created.bag.get('a')).toBe(1);
  const found = await model.findOne({ uuid, 'bag.a': 1 });
  expect(found?.bag.get('a')).toBe(1);
  const byObject = await model.findOne({ bag: { a: 1 } });
  expect(byObject?.uuid).toBeInstanceOf(mongo.UUID);
  const lean = await model.findOne().lean();
  expect(lean?.bag).toEqual({ a: 1 });
  expect(lean?.bag instanceof Map).toBe(false);
});

test('literal true / null 只转换类型，取值交给 input，lean 的 Buffer 是 Binary', async () => {
  const model = defineMongooseModel('foo_literal_null_bool', {
    schemas: {
      yes: field.literal(true),
      empty: field.literal(null),
      maybe: field.literal(null).optional(),
      flag: field.literal(false),
      holes: field.array(field.literal(null)),
      bag: field.map(field.literal(null)),
      pair: field.tuple([field.literal(null), field.literal(null)]),
      nested: field.object({ empty: field.literal(null) }),
      payload: field.buffer(),
    },
  });
  const input = mongooseInput(model);
  const valid = {
    yes: true as const,
    empty: null,
    flag: false as const,
    holes: [null],
    bag: { a: null },
    pair: [null, null] as [null, null],
    nested: { empty: null },
    payload: Buffer.from('hi'),
  };

  const created = await model.create(valid);
  expect(created.yes).toBe(true);
  expect(created.empty).toBeNull();
  expect(created.maybe).toBeUndefined();
  expect(created.holes).toEqual([null]);
  expect(created.nested.empty).toBeNull();

  await expect(
    // @ts-expect-error Schema 只转换 Boolean，literal true 的取值交给 input
    model.create({
      ...valid,
      yes: false,
    }),
  ).resolves.toMatchObject({ yes: false });
  await expect(validate({ ...valid, yes: false }, input)).rejects.toThrow();
  await expect(
    model.create({
      ...valid,
      holes: [1] as unknown as null[],
    }),
  ).resolves.toMatchObject({ holes: [1] });
  await expect(validate({ ...valid, holes: [1] }, input)).rejects.toThrow();
  await expect(
    // @ts-expect-error 必填 literal null 不能省略
    model.create({
      ...valid,
      empty: undefined,
    }),
  ).resolves.toMatchObject({ yes: true });
  await expect(validate({ ...valid, empty: undefined }, input)).rejects.toThrow();
  await expect(
    model.create({
      ...valid,
      bag: { a: 1 } as unknown as Record<string, null>,
    }),
  ).resolves.toMatchObject({ yes: true });
  await expect(validate({ ...valid, bag: { a: null } }, input)).resolves.toMatchObject({
    empty: null,
  });
  await expect(
    model.create({
      ...valid,
      empty: 1 as unknown as null,
    }),
  ).resolves.toMatchObject({ empty: 1 });
  await expect(validate({ ...valid, empty: 1 }, input)).rejects.toThrow();

  const lean = await model.findOne().lean();
  expect(lean?.payload).toBeInstanceOf(mongo.Binary);
  expect(Buffer.isBuffer(lean?.payload)).toBe(false);
  const hydrated = await model.findOne();
  expect(Buffer.isBuffer(hydrated?.payload)).toBe(true);
  const defaultsOff = await model.findOne({}, null, { defaults: false });
  expect(Buffer.isBuffer(defaultsOff?.payload)).toBe(true);
});

test('tuple / 组合器可声明并落库', async () => {
  const model = defineMongooseModel('foo_compatible_runtime', {
    schemas: {
      pair: field.tuple([field.string(), field.number()]),
      value: field.anyOf([field.string(), field.number()]),
      exact: field.anyOf([field.literal('a'), field.literal(1)]),
    },
  });

  const result = await model.create({
    pair: ['neo', 18],
    value: 'ok',
    exact: 'a',
  });
  expect(result.pair).toEqual(['neo', 18]);
  expect(result.value).toBe('ok');
  expect(result.exact).toBe('a');
  await expect(
    // @ts-expect-error anyOf literal 不能写入未声明取值
    model.create({
      pair: ['neo', 18],
      value: 'ok',
      exact: 'b',
    }),
  ).resolves.toMatchObject({ exact: 'b' });
  await expect(
    validate(
      {
        pair: ['neo', 18],
        value: 'ok',
        exact: 'b',
      },
      mongooseInput(model),
    ),
  ).rejects.toThrow();
});

test('anyOf 的 mongoose 原生约束会在写入时生效，literal null 交给 input', async () => {
  const model = defineMongooseModel('foo_anyof_constraints', {
    schemas: {
      mixed: field.anyOf([field.int().enum([1, 2]), field.string()]),
      maybeNull: field.anyOf([field.literal(null), field.string()]),
      ranged: field.anyOf([field.string().minLength(2), field.number().min(10)]),
      maybe: field.anyOf([field.string(), field.number()]).optional(),
      big: field.bigint(),
      huge: field.bigint(),
    },
  });

  await expect(
    model.create({
      mixed: 1,
      maybeNull: null,
      ranged: 'ab',
      big: 9n,
      huge: 9007199254740993n,
    }),
  ).resolves.toMatchObject({ mixed: 1, maybeNull: null, ranged: 'ab' });
  await expect(
    model.create({
      mixed: 1,
      maybeNull: null,
      ranged: 'ab',
      big: 9n,
      huge: 1n,
    }),
  ).resolves.toMatchObject({ mixed: 1 });
  expect(
    model.hydrate({
      mixed: 1,
      maybeNull: null,
      ranged: 'ab',
      big: 9n,
      huge: 1n,
    }).maybe,
  ).toBeUndefined();
  await expect(
    // @ts-expect-error Schema 只转换 Int32，anyOf 的 int 枚举交给 input
    model.create({
      mixed: 3,
      maybeNull: 'x',
      ranged: 'ab',
      big: 9n,
      huge: 1n,
    }),
  ).resolves.toMatchObject({ mixed: 3 });
  await expect(
    validate(
      {
        mixed: 3,
        maybeNull: 'x',
        ranged: 'ab',
        big: 9n,
        huge: 1n,
      },
      mongooseInput(model),
    ),
  ).rejects.toThrow();
  await expect(
    model.create({
      mixed: 'ok',
      maybeNull: 3 as unknown as null,
      ranged: 11,
      big: 9n,
      huge: 1n,
    }),
  ).resolves.toMatchObject({ maybeNull: 3 });
  await expect(
    validate(
      {
        mixed: 'ok',
        maybeNull: 3,
        ranged: 11,
        big: 9n,
        huge: 1n,
      },
      mongooseInput(model),
    ),
  ).rejects.toThrow();
  await expect(
    model.create({
      mixed: 2,
      maybeNull: 'x',
      ranged: 'a',
      big: 9n,
      huge: 1n,
    }),
  ).resolves.toMatchObject({ ranged: 'a' });
  await expect(
    validate(
      {
        mixed: 2,
        maybeNull: 'x',
        ranged: 'a',
        big: 9n,
        huge: 1n,
      },
      mongooseInput(model),
    ),
  ).rejects.toThrow();
  await expect(
    model.create({
      mixed: 2,
      maybeNull: 'x',
      ranged: 3,
      big: 9n,
      huge: 1n,
    }),
  ).resolves.toMatchObject({ ranged: 3 });
  await expect(
    validate(
      {
        mixed: 2,
        maybeNull: 'x',
        ranged: 3,
        big: 9n,
        huge: 1n,
      },
      mongooseInput(model),
    ),
  ).rejects.toThrow();

  const lean = await model.findOne({ maybeNull: null }).lean();
  expect(typeof lean?.big).toBe('number');
  expect(lean?.huge).toBeInstanceOf(mongo.Long);
  const hydrated = await model.findOne({ maybeNull: null });
  expect(typeof hydrated?.big).toBe('bigint');
});

test('create 接受 mongoose 能转换的字符串', async () => {
  const model = defineMongooseModel('foo_cast_runtime', {
    schemas: {
      owner: field.objectId(),
      amount: field.decimal128(),
      when: field.date(),
    },
  });
  const result = await model.create({
    owner: '507f1f77bcf86cd799439011',
    amount: '1.5',
    when: '2026-01-01T00:00:00.000Z',
  });
  expect(result.owner.toHexString()).toBe('507f1f77bcf86cd799439011');
  expect(result.amount.toString()).toBe('1.5');
  expect(result.when.toISOString()).toBe('2026-01-01T00:00:00.000Z');
});

test('decimal 落库为 Decimal128', async () => {
  const model = defineMongooseModel('foo_decimal_runtime', {
    schemas: {
      amount: field.decimal128(),
    },
  });
  const result = await model.create({ amount: new mongo.Decimal128('12.5') });
  expect(result.amount).toBeInstanceOf(mongo.Decimal128);
  expect(result.amount.toString()).toBe('12.5');
});

test('namespace 返回数据库名和集合名', async () => {
  const model = defineMongooseModel('ns_users', {
    schemas: { name: field.string() },
  });
  expect(model.namespace()).toBe(`${mongoose.connection.name}.ns_users`);
});

test('isPathSelectedInclusive 按包含投影判断字段', async () => {
  const model = defineMongooseModel('path_selected', {
    schemas: { name: field.string(), role: field.string() },
  });
  const selected = model.find().select({ name: 1 });
  expect(selected.isPathSelectedInclusive('name')).toBe(true);
  expect(selected.isPathSelectedInclusive('role')).toBe(false);
});

test('additional 动态键会落库，无字段表对象按普通对象读出', async () => {
  const model = defineMongooseModel('persist_additional_and_plain_object', {
    schemas: {
      bag: field
        .object({ name: field.string() })
        .additional(field.object({ qty: field.number() })),
      extra: field.object({ name: field.string() }).additional(field.number()),
      keyed: field.object({ name: field.string() }).additional(field.number()),
      plain: field.object({}),
      dict: field.record(field.number()),
    },
  });

  const created = await model.create({
    bag: { name: 'neo', dyn: { qty: 2 } },
    extra: { name: 'neo', other: 1 },
    keyed: { name: 'neo', x_1: 2 },
    plain: {},
    dict: { a: 1 },
  });

  const stored = await mongoose.connection
    .collection('persist_additional_and_plain_object')
    .findOne({ _id: created._id });
  expect(stored?.['bag']).toEqual({ name: 'neo', dyn: { qty: 2 } });
  expect(stored?.['extra']).toEqual({ name: 'neo', other: 1 });
  expect(stored?.['keyed']).toEqual({ name: 'neo', x_1: 2 });
  expect(stored?.['plain']).toEqual({});
  expect(stored?.['dict']).toEqual({ a: 1 });

  const hydrated = await model.findById(created._id);
  expect(hydrated?.plain).not.toBeInstanceOf(Map);
  expect(hydrated?.dict).not.toBeInstanceOf(Map);
  expect(hydrated?.toObject()['plain']).toEqual({});
  expect(hydrated?.dict?.['a']).toBe(1);
  expect(hydrated?.bag?.['dyn']).toEqual({ qty: 2 });

  await model.updateOne(
    { _id: created._id },
    { $set: { extra: { name: 'neo', other: 9 } } },
  );
  const afterSet = await mongoose.connection
    .collection('persist_additional_and_plain_object')
    .findOne({ _id: created._id });
  expect(afterSet?.['extra']).toEqual({ name: 'neo', other: 9 });
});

test('空 Mixed 对象会落库，嵌套 Schema 同样保留空对象', async () => {
  const model = defineMongooseModel('persist_empty_mixed_object', {
    schemas: {
      bag: field.object({ name: field.string() }),
      plain: field.object({}),
      dict: field.record(field.number()),
      any: field.anyOf([field.string(), field.number()]),
      nested: field.object({
        name: field.string(),
        meta: field.object({}),
      }),
    },
  });

  const rawSchema = mongoose.model('persist_empty_mixed_object').schema;
  expect(rawSchema.options.minimize).toBe(false);
  expect(
    (rawSchema.path('nested') as { schema?: { options?: { minimize?: boolean } } }).schema
      ?.options?.minimize,
  ).toBe(false);

  const created = await model.create({
    bag: { name: 'neo' },
    plain: {},
    dict: {},
    any: 'x',
    nested: { name: 'n', meta: {} },
  });

  const stored = await mongoose.connection
    .collection('persist_empty_mixed_object')
    .findOne({ _id: created._id });
  expect(stored?.['plain']).toEqual({});
  expect(stored?.['dict']).toEqual({});
  expect(stored?.['any']).toBe('x');
  expect(stored?.['nested']).toEqual({ name: 'n', meta: {} });

  expect(created.toObject()).toMatchObject({
    plain: {},
    dict: {},
    any: 'x',
    nested: { name: 'n', meta: {} },
  });
  expect(created.any).toBe('x');
  expect(created.toObject()).toMatchObject({
    plain: {},
    dict: {},
    any: 'x',
    nested: { name: 'n', meta: {} },
  });

  created.plain = {};
  created.dict = {};
  created.any = 'y';
  if (created.nested) {
    created.nested.meta = {};
  }
  await created.save();
  const afterSave = await mongoose.connection
    .collection('persist_empty_mixed_object')
    .findOne({ _id: created._id });
  expect(afterSave?.['plain']).toEqual({});
  expect(afterSave?.['dict']).toEqual({});
  expect(afterSave?.['any']).toBe('y');
  expect(afterSave?.['nested']).toEqual({ name: 'n', meta: {} });
});

test('同构组合器对象会应用嵌套默认值', async () => {
  const model = defineMongooseModel('combinator_nested_defaults', {
    schemas: {
      tags: field.anyOf([
        field.array(field.string()),
        field.array(field.string().shape('email')),
      ]),
      profile: field.anyOf([
        field.object({ name: field.string(), n: field.number().default(2) }),
        field.object({ name: field.string(), n: field.number().default(2) }),
      ]),
      pair: field.tuple([
        field.object({ name: field.string(), n: field.number().default(2) }),
        field.object({ name: field.string(), n: field.number().default(2) }),
      ]),
    },
  });

  const created = await model.create({
    tags: ['a@example.com'],
    profile: { name: 'neo' },
    pair: [{ name: 'a' }, { name: 'b' }],
  });
  expect(created.tags).toEqual(['a@example.com']);
  expect(created.profile).toMatchObject({ name: 'neo', n: 2 });
  expect(created.pair?.map((item) => ({ name: item.name, n: item.n }))).toEqual([
    { name: 'a', n: 2 },
    { name: 'b', n: 2 },
  ]);
});

test('组合器对象按 mongoose Union 首个可 cast 成员校验', async () => {
  const model = defineMongooseModel('combinator_overlap_required', {
    schemas: {
      anyProfile: field.anyOf([
        field.object({ name: field.string(), age: field.number() }),
        field.object({ name: field.string(), age: field.number().optional() }),
      ]),
    },
  });

  await expect(
    model.create({
      anyProfile: { name: 'neo' },
    }),
  ).rejects.toThrow();
  const created = await model.create({
    anyProfile: { name: 'neo', age: 1 },
  });
  expect(created.anyProfile).toMatchObject({ name: 'neo', age: 1 });
});

test('组合器冲突 default 不会落到读出文档', async () => {
  const model = defineMongooseModel('combinator_conflict_defaults', {
    schemas: {
      anyOfPayload: field.anyOf([
        field.object({ n: field.number().default(2) }),
        field.object({ n: field.number().default(3) }),
      ]),
      oneOfPayload: field.anyOf([
        field.object({ n: field.number().default(2) }),
        field.object({ n: field.number().default(3) }),
      ]),
      tuplePayload: field.tuple([
        field.object({ n: field.number().default(2) }),
        field.object({ n: field.number().default(3) }),
      ]),
    },
  });

  const hydrated = model.hydrate({
    anyOfPayload: {},
    oneOfPayload: {},
    tuplePayload: [{}, {}],
  });
  expect(hydrated.anyOfPayload?.n).toBe(2);
  expect(hydrated.oneOfPayload?.n).toBe(2);
  expect(hydrated.tuplePayload?.map((item) => item.n)).toEqual([undefined, undefined]);

  await model.raw.collection.insertOne({
    anyOfPayload: {},
    oneOfPayload: {},
    tuplePayload: [{}, {}],
  });
  const found = await model.findOne();
  expect(found?.anyOfPayload?.n).toBe(2);
  expect(found?.oneOfPayload?.n).toBe(2);
  expect(found?.tuplePayload?.map((item) => item.n)).toEqual([undefined, undefined]);
});

test('原始类型组合器的成员 default 不提升到 Union', async () => {
  const model = defineMongooseModel('combinator_primitive_defaults', {
    schemas: {
      same: field.anyOf([field.string().default('user'), field.string().default('user')]),
      conflict: field.anyOf([
        field.string().default('user'),
        field.string().default('admin'),
      ]),
    },
  });

  expect(model.hydrate({}).same).toBeUndefined();
  expect(model.hydrate({}).conflict).toBeUndefined();
  expect(model.applyDefaults({})).not.toHaveProperty('same');

  const created = await model.create({});
  expect(created.same).toBeUndefined();
  expect(created.conflict).toBeUndefined();

  await model.deleteMany();
  await model.raw.collection.insertOne({});
  const found = await model.findOne();
  expect(found?.same).toBeUndefined();
  expect(found?.conflict).toBeUndefined();
  const lean = await model.findOne().lean();
  expect(lean?.same).toBeUndefined();
  const withoutDefaults = await model.findOne({}, null, {
    defaults: false,
  });
  expect(withoutDefaults?.same).toBeUndefined();
});

test('组合器自身 optional 或成员可缺席时，create 允许省略该字段', async () => {
  const model = defineMongooseModel('combinator_optional_required', {
    schemas: {
      name: field.string(),
      optionalAnyOf: field
        .anyOf([field.string(), field.string().shape('email')])
        .optional(),
      optionalOneOf: field
        .anyOf([field.string(), field.string().shape('email')])
        .optional(),
      optionalMember: field.anyOf([field.string().optional(), field.number()]),
      heteroOptionalMember: field.anyOf([field.string().optional(), field.boolean()]),
    },
  });
  const created = await model.create({ name: 'neo' });
  expect(created.name).toBe('neo');
  expect(created.optionalAnyOf).toBeUndefined();
  expect(created.optionalMember).toBeUndefined();
  expect(created.heteroOptionalMember).toBeUndefined();
});

test('组合器冲突 default 的读出文档可以通过 mongooseOutput', async () => {
  const model = defineMongooseModel('combinator_conflict_output_roundtrip', {
    schemas: {
      role: field.anyOf([
        field.string().default('user'),
        field.string().default('admin'),
      ]),
      pair: field.tuple([
        field.object({ n: field.number().default(2) }),
        field.object({ n: field.number().default(3) }),
      ]),
      items: field.anyOf([
        field.array(field.object({ n: field.number().default(2) })),
        field.array(field.object({ n: field.number().default(3) })),
      ]),
    },
  });
  const created = await model.create({
    role: 'user',
    pair: [{}, {}],
    items: [{}],
  });
  expect(created.pair).toEqual([{}, {}]);
  expect(created.items).toMatchObject([{ n: 2 }]);
  await expect(
    validate(toMongooseOutput(created.toObject(), model), mongooseOutput(model)),
  ).rejects.toThrow();
});

test('record / additional 动态键不补嵌套默认值，声明对象仍会补', async () => {
  const nestedValue = field.object({
    n: field.number().default(2),
    bio: field.string().nullable(),
  });
  const model = defineMongooseModel('mixed_unfilled_output_roundtrip', {
    schemas: {
      dict: field.record(nestedValue),
      mixedObj: field.record(nestedValue),
      bag: field.object({ name: field.string() }).additional(nestedValue),
      hetero: field.anyOf([nestedValue, field.string()]),
      nested: {
        n: field.number().default(2),
        bio: field.string().nullable(),
      },
    },
  });
  const created = await model.create({
    dict: { a: {} },
    mixedObj: { a: {} },
    bag: { name: 'neo', extra: {} },
    hetero: {},
    nested: {},
  });
  expect(created.toObject()['dict']).toEqual({ a: {} });
  expect(created.toObject()['nested']).toEqual({ n: 2, bio: null });
  await expect(
    validate(toMongooseOutput(created.toObject(), model), mongooseOutput(model)),
  ).resolves.toMatchObject({
    dict: {},
    mixedObj: {},
    bag: { name: 'neo' },
    hetero: { n: 2, bio: null },
    nested: { n: 2, bio: null },
  });
  await expect(
    validate(
      toMongooseOutput(
        {
          ...created.toObject(),
          dict: { a: { n: 2, bio: null } },
          mixedObj: { a: { n: 2, bio: null } },
          bag: { name: 'neo', extra: { n: 2, bio: null } },
          hetero: { n: 2, bio: null },
        },
        model,
      ),
      mongooseOutput(model),
    ),
  ).resolves.toMatchObject({
    dict: { a: { n: 2, bio: null } },
    mixedObj: { a: { n: 2, bio: null } },
    bag: { name: 'neo', extra: { n: 2, bio: null } },
    hetero: { n: 2, bio: null },
    nested: { n: 2, bio: null },
  });
});

test('组合器 SchemaType 不一致时按 Mixed 处理', async () => {
  const model = defineMongooseModel('schema_mismatch_combinators', {
    schemas: {
      objArrays: field.anyOf([
        field.array(field.object({ name: field.string() })),
        field.array(field.object({ age: field.number() })),
      ]),
      comboItems: field.anyOf([
        field.array(field.anyOf([field.string(), field.string().shape('email')])),
        field.array(field.string()),
      ]),
      mixedObjects: field.anyOf([
        field.object({ name: field.string() }),
        field.object({ name: field.number() }),
      ]),
      strictObjects: field.anyOf([
        field.object({ name: field.string(), n: field.number().default(2) }),
        field
          .object({ name: field.string(), n: field.number().default(2) })
          .additional(field.number()),
      ]),
    },
    timestamps: true,
  });

  expect(model.hydrate({}).objArrays).toBeUndefined();
  expect(model.hydrate({}).comboItems).toBeUndefined();
  expect(model.applyDefaults({})).not.toHaveProperty('comboItems');
  expect(model.applyDefaults({})).not.toHaveProperty('objArrays');
  expect(
    model.applyDefaults({
      mixedObjects: { name: 'neo' } as never,
      strictObjects: { name: 'neo' },
    }).strictObjects,
  ).toEqual({ name: 'neo' });
  expect(
    model.applyTimestamps({
      mixedObjects: { name: 'neo' } as never,
    }).mixedObjects,
  ).toEqual({ name: 'neo' });

  await model.raw.collection.insertOne({});
  expect((await model.findOne())?.objArrays).toBeUndefined();
  expect((await model.findOne())?.comboItems).toBeUndefined();
  expect(await model.findOne().lean()).toEqual({ _id: expect.anything() });
});

test('裸数组组合器按 Schema 读写', async () => {
  const model = defineMongooseModel('bare_array_combinators', {
    schemas: {
      bareVsAny: field.anyOf([
        field.array(field.string()),
        field.array(field.anyOf([field.string(), field.number()])),
      ]),
    },
  });

  expect(model.hydrate({}).bareVsAny).toBeUndefined();
});

test('数字主键在路由输出里保持数字', async () => {
  const model = defineMongooseModel('number_primary_key_output', {
    schemas: { _id: field.number(), name: field.string() },
  });
  const created = await model.create({ _id: 7, name: 'neo' });
  expect(toMongooseOutput(created.toObject(), model)).toEqual({ id: 7, name: 'neo' });
});

test('元素 Infer 不完全一致的组合器数组按 Union 读写', async () => {
  const model = defineMongooseModel('loose_combinator_arrays', {
    schemas: {
      anyOptional: field.anyOf([
        field.array(field.object({ name: field.string(), age: field.number() })),
        field.array(
          field.object({ name: field.string(), age: field.number().optional() }),
        ),
      ]),
      anyNullable: field.anyOf([
        field.array(field.string()),
        field.array(field.string().nullable()),
      ]),
      anyHetero: field.anyOf([field.array(field.string()), field.array(field.number())]),
    },
  });

  expect(model.hydrate({}).anyOptional).toBeUndefined();
  expect(model.hydrate({}).anyNullable).toBeUndefined();
  expect(model.hydrate({}).anyHetero).toBeUndefined();
  expect(model.applyDefaults({})).not.toHaveProperty('anyOptional');

  await model.raw.collection.insertOne({});
  expect((await model.findOne())?.anyOptional).toBeUndefined();
  expect((await model.findOne())?.anyNullable).toBeUndefined();
  expect((await model.findOne())?.anyHetero).toBeUndefined();
  expect(await model.findOne().lean()).toEqual({ _id: expect.anything() });
  const withoutDefaults = await model.findOne({}, null, { defaults: false });
  expect(withoutDefaults?.anyOptional).toBeUndefined();
  expect(withoutDefaults?.anyNullable).toBeUndefined();

  const created = await model.create({
    anyOptional: [{ name: 'neo' }],
    anyNullable: [null, 'a'],
    anyHetero: ['a'],
  });
  expect(created.anyOptional).toMatchObject([{ name: 'neo' }]);
  expect(created.anyNullable).toEqual([null, 'a']);
  expect(created.anyHetero).toEqual(['a']);
  const heteroNumbers = await model.create({
    anyOptional: [{ name: 'neo', age: 1 }],
    anyNullable: ['a'],
    anyHetero: [1],
  });
  expect(heteroNumbers.anyHetero).toEqual(['1']);
});

test('元组位置可空性不一致时按 Mixed 落库', async () => {
  const model = defineMongooseModel('tuple_nullable_mismatch', {
    schemas: {
      pair: field.tuple([field.string(), field.string().nullable()]),
      rows: field.anyOf([
        field.array(field.object({ name: field.string() })),
        field.array(field.object({ name: field.string() }).additional(field.string())),
      ]),
    },
  });

  const created = await model.create({
    pair: ['a', null],
    rows: [{ name: 'neo', dyn: 'x' }],
  });
  expect(created.pair).toEqual(['a', null]);
  expect(created.rows).toMatchObject([{ name: 'neo' }]);
});

test('组合器数组在 lean 与 defaults:false 下的缺省表现', async () => {
  const model = defineMongooseModel('combinator_array_defaults', {
    schemas: {
      tags: field.anyOf([
        field.array(field.string()),
        field.array(field.string().shape('email')),
      ]),
    },
  });

  expect(model.hydrate({}).tags).toBeUndefined();
  expect(model.applyDefaults({})).not.toHaveProperty('tags');

  await model.raw.collection.insertOne({});
  expect((await model.findOne())?.tags).toBeUndefined();
  expect(await model.findOne().lean()).toEqual({ _id: expect.anything() });
  const withoutDefaults = await model.findOne({}, null, { defaults: false });
  expect(withoutDefaults?.tags).toBeUndefined();
});

test('findAndCount 需要 sort 和 limit', async () => {
  const model = defineMongooseModel('find_and_count_requires_sort', {
    schemas: { name: field.string() },
  });
  await model.create({ name: 'neo' });
  await expect(
    // @ts-expect-error mongoose 运行时拒绝缺少 sort
    model.raw.findAndCount({ name: 'neo' }, null, { limit: 10 }),
  ).rejects.toThrow(/requires `options.sort`/);
  const [rows, total] = await model.findAndCount({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
  });
  expect(total).toBe(1);
  expect(rows[0]?.name).toBe('neo');
  await expect(
    model.raw.findAndCount({ name: 'neo' }, null, { limit: 10, sort: {} }),
  ).rejects.toThrow(/does not allow an empty `options.sort`/);
});

test('对象 set 接受 mongoose 能转换的字符串', async () => {
  const model = defineMongooseModel('foo_object_set_cast', {
    schemas: {
      owner: field.objectId(),
      amount: field.decimal128(),
      when: field.date(),
    },
  });
  const created = await model.create({
    owner: new mongo.ObjectId(),
    amount: new mongo.Decimal128('1'),
    when: new Date('2026-01-01T00:00:00.000Z'),
  });
  created.set({
    owner: '507f1f77bcf86cd799439011',
    amount: '1.5',
    when: '2026-02-01T00:00:00.000Z',
  });
  await created.save();
  expect(created.owner.toHexString()).toBe('507f1f77bcf86cd799439011');
  expect(created.amount.toString()).toBe('1.5');
  expect(created.when.toISOString()).toBe('2026-02-01T00:00:00.000Z');

  const query = model.where({ _id: created._id });
  query.set({
    owner: '507f1f77bcf86cd799439012',
    amount: '2.5',
    when: '2026-03-01T00:00:00.000Z',
  });
  await query.updateOne(
    { _id: created._id },
    {
      $set: {
        owner: '507f1f77bcf86cd799439012',
        amount: '2.5',
        when: '2026-03-01T00:00:00.000Z',
      },
    },
  );
  const updated = await model.findById(created._id);
  expect(updated?.owner.toHexString()).toBe('507f1f77bcf86cd799439012');
  expect(updated?.amount.toString()).toBe('2.5');
  expect(updated?.when.toISOString()).toBe('2026-03-01T00:00:00.000Z');
});

test('pipeline 更新必须显式打开 updatePipeline', async () => {
  const model = defineMongooseModel('foo_pipeline_update', {
    schemas: {
      name: field.string(),
      age: field.number(),
      profile: field.object({ bio: field.string() }),
    },
  });
  const created = await model.create({
    name: 'neo',
    age: 18,
    profile: { bio: 'hi' },
  });

  expect(() =>
    // @ts-expect-error pipeline 更新必须传 updatePipeline
    model.updateOne({ _id: created._id }, [{ $set: { age: { $add: ['$age', 1] } } }]),
  ).toThrow(/updatePipeline/);
  expect(() =>
    // @ts-expect-error pipeline 更新必须传 updatePipeline
    model.updateMany({ _id: created._id }, [{ $set: { name: 'neo' } }]),
  ).toThrow(/updatePipeline/);
  expect(() =>
    // @ts-expect-error pipeline 更新必须传 updatePipeline
    model.findOneAndUpdate({ _id: created._id }, [{ $set: { age: 19 } }]),
  ).toThrow(/updatePipeline/);
  expect(() =>
    // @ts-expect-error pipeline 更新必须传 updatePipeline
    model.findByIdAndUpdate(created._id, [{ $set: { age: 19 } }]),
  ).toThrow(/updatePipeline/);
  expect(() =>
    // @ts-expect-error pipeline 更新必须传 updatePipeline
    model.findOne({ _id: created._id }).updateOne({}, [{ $set: { age: 19 } }]),
  ).toThrow(/updatePipeline/);
  expect(() =>
    model.updateOne(
      { _id: created._id },
      [{ $set: { age: 9 } }],
      // @ts-expect-error updatePipeline 不能为 false
      { updatePipeline: false },
    ),
  ).toThrow(/updatePipeline/);

  await model.updateOne(
    { _id: created._id },
    [{ $set: { age: { $add: ['$age', 1] } } }],
    { updatePipeline: true, upsert: false },
  );
  await model.updateMany({ _id: created._id }, [{ $set: { name: 'neo' } }], {
    updatePipeline: true,
  });
  await model
    .findOne({ _id: created._id })
    .updateOne(
      {},
      [{ $project: { name: 1, age: 1, profile: 1 } }, { $set: { name: 'trinity' } }],
      { updatePipeline: true },
    );
  await model.findOneAndUpdate({ _id: created._id }, [{ $set: { age: 19 } }], {
    updatePipeline: true,
  });
  await model.findByIdAndUpdate(created._id, [{ $set: { age: 20 } }], {
    updatePipeline: true,
  });
  await model.findOneAndUpdate(
    { _id: created._id },
    [{ $replaceRoot: { newRoot: '$profile' } }],
    { updatePipeline: true },
  );
  const replaced = await mongoose.connection
    .collection('foo_pipeline_update')
    .findOne({ _id: created._id });
  expect(replaced).toMatchObject({ bio: 'hi' });
  expect(replaced?.['name']).toBeUndefined();

  const again = await model.create({
    name: 'neo',
    age: 1,
    profile: { bio: 'x' },
  });
  await expect(
    // @ts-expect-error pipeline 更新必须传 updatePipeline
    again.updateOne([{ $set: { age: { $add: ['$age', 2] } } }]),
  ).rejects.toThrow(/updatePipeline/);
  await again.updateOne([{ $set: { age: { $add: ['$age', 2] } } }], {
    updatePipeline: true,
  });
  const afterDoc = await model.findById(again._id);
  expect(afterDoc?.age).toBe(3);
});
