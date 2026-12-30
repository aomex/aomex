import { expectType, type TypeEqual } from 'ts-expect';
import { defineMongooseModel, type ModelOutput, field } from '../src';
import { rule } from '@aomex/common';
import { mongo } from 'mongoose';
import type { ModelInput } from '../src/type-d';

// 基础字段
{
  const model = defineMongooseModel('foo', {
    schemas: {
      str1: field.string(),
      str2: field.string().optional(),
      str3: field.string().default('1'),
      str4: field.string().nullable(),
      num1: field.number(),
      num2: field.number().optional(),
      num3: field.number().default(123),
      bool1: field.boolean(),
      bool2: field.boolean().optional(),
      bool3: field.boolean().default(true),
      date1: field.date(),
      arr1: field.array(field.string()),
      arr2: field.array(field.string()),
      arr3: field.array({ foo: field.string() }).optional(),
      arr4: field.array(field.string()).default(['foo']),
      obj1: field.object({}),
      obj2: field.object({ foo: field.string() }).optional(),
      obj3: field.object({}).default({}),
      decimal1: field.decimal128(),
      decimal2: field.decimal128().optional(),
      decimal3: field.decimal128().default(new mongo.Decimal128('123')),
      objId1: field.objectId(),
    },
  });

  type ModelType = ModelOutput<typeof model>;
  expectType<
    TypeEqual<
      ModelType,
      {
        _id: mongo.ObjectId;
        str1: string;
        str2?: string | undefined;
        str3: string;
        str4: string | null;
        num1: number;
        num2?: number | undefined;
        num3: number;
        bool1: boolean;
        bool2?: boolean | undefined;
        bool3: boolean;
        date1: Date;
        arr1: string[];
        arr2: string[];
        arr3?: { foo: string }[] | undefined;
        arr4: string[];
        obj1: {};
        obj2?: { foo: string } | undefined;
        obj3: {};
        decimal1: mongo.Decimal128;
        decimal2?: mongo.Decimal128 | undefined;
        decimal3: mongo.Decimal128;
        objId1: mongo.ObjectId;
      }
    >
  >(true);
}

// 特殊用例
{
  const model = defineMongooseModel('foo', {
    schemas: {
      date: field.date().optional(),
      objectId: field.objectId().optional(),
      str: field.string().nullable().optional(),
    },
  });
  expectType<TypeEqual<ModelOutput<typeof model>['date'], Date | undefined>>(true);
  expectType<
    TypeEqual<ModelOutput<typeof model>['objectId'], mongo.ObjectId | undefined>
  >(true);
  expectType<TypeEqual<ModelOutput<typeof model>['str'], string | null | undefined>>(
    true,
  );
}

// versionKey 固定关闭，文档不再带 __v
{
  const model = defineMongooseModel('foo', {
    schemas: { foo: field.string() },
  });
  type ModelType = ModelOutput<typeof model>;
  expectType<TypeEqual<'__v' extends keyof ModelType ? true : false, false>>(true);

  defineMongooseModel('foo', {
    schemas: { foo: field.string() },
    // @ts-expect-error versionKey 不再暴露
    versionKey: false,
  });
  defineMongooseModel('foo', {
    schemas: { foo: field.string() },
    // @ts-expect-error versionKey 不再暴露
    versionKey: 'VVV',
  });
}

// _id 固定开启；自定义主键在字段表声明
{
  const custom = defineMongooseModel('foo_custom_id', {
    schemas: { _id: field.string(), name: field.string() },
  });
  expectType<TypeEqual<ModelOutput<typeof custom>['_id'], string>>(true);
  expectType<TypeEqual<ModelOutput<typeof custom>['_id'], mongo.ObjectId>>(false);
  expectType<string>(null as unknown as ModelOutput<typeof custom>['_id']);

  defineMongooseModel('foo', {
    schemas: { foo: field.string() },
    // @ts-expect-error _id 不再暴露
    _id: false,
  });
  defineMongooseModel('foo', {
    schemas: { foo: field.string() },
    // @ts-expect-error _id 不再暴露
    _id: true,
  });
}

// minimize 固定关闭，空对象按原样落库
{
  defineMongooseModel('foo', {
    schemas: { foo: field.string() },
    // @ts-expect-error minimize 不再暴露
    minimize: false,
  });
  defineMongooseModel('foo', {
    schemas: { foo: field.string() },
    // @ts-expect-error minimize 不再暴露
    minimize: true,
  });
}

// 时间戳
{
  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
    });
    type ModelType = ModelOutput<typeof model>;
    // @ts-expect-error
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    // @ts-expect-error
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: {},
    });
    type ModelType = ModelOutput<typeof model>;
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: { currentTime: () => Date.now() },
    });
    type ModelType = ModelOutput<typeof model>;
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: true,
    });
    type ModelType = ModelOutput<typeof model>;
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: false,
    });
    type ModelType = ModelOutput<typeof model>;
    // @ts-expect-error
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    // @ts-expect-error
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: { createdAt: true, updatedAt: false },
    });
    type ModelType = ModelOutput<typeof model>;
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    // @ts-expect-error
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: { createdAt: false, updatedAt: true },
    });
    type ModelType = ModelOutput<typeof model>;
    // @ts-expect-error
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: { createdAt: false, updatedAt: false },
    });
    type ModelType = ModelOutput<typeof model>;
    // @ts-expect-error
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    // @ts-expect-error
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
  }

  {
    const model = defineMongooseModel('foo', {
      schemas: { foo: field.string() },
      timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    });
    type ModelType = ModelOutput<typeof model>;
    // @ts-expect-error
    expectType<TypeEqual<ModelType['createdAt'], Date>>(true);
    // @ts-expect-error
    expectType<TypeEqual<ModelType['updatedAt'], Date>>(true);
    expectType<TypeEqual<ModelType['created_at'], Date>>(true);
    expectType<TypeEqual<ModelType['updated_at'], Date>>(true);
  }
}

// 顶层嵌套裸对象：Infer 与 rule.object 一致
{
  const profileFields = {
    bio: field.string(),
    age: field.number().optional(),
  };
  const viaLiteral = defineMongooseModel('foo_literal', {
    schemas: {
      profile: profileFields,
    },
  });
  const viaObject = defineMongooseModel('foo_object', {
    schemas: {
      profile: field.object(profileFields),
    },
  });
  expectType<
    TypeEqual<
      ModelOutput<typeof viaLiteral>['profile'],
      ModelOutput<typeof viaObject>['profile']
    >
  >(true);
  expectType<
    TypeEqual<
      ModelOutput<typeof viaLiteral>['profile'],
      { bio: string; age?: number | undefined }
    >
  >(true);
  expectType<TypeEqual<ModelOutput<typeof viaLiteral>['_id'], mongo.ObjectId>>(true);

  defineMongooseModel('foo_nested_email', {
    schemas: {
      profile: {
        email: field.string().shape('email'),
        count: field.int(),
      },
    },
  });

  defineMongooseModel('foo_nested_tuple', {
    schemas: {
      profile: {
        pair: field.tuple([field.string(), field.number()]),
      },
    },
  });

  defineMongooseModel('foo_bad_token', {
    schemas: {
      // @ts-expect-error 字段必须是 field 或嵌套裸对象
      name: 'neo',
    },
  });
}

// 扩展字段：字符串子类 / int / enum / literal / buffer / bigint
{
  const model = defineMongooseModel('foo_extended', {
    schemas: {
      email: field.string().shape('email'),
      uuid: field.uuid(),
      url: field.string().shape('url'),
      ulid: field.string().shape('ulid'),
      ip: field.string().shape('ip', 'v4'),
      hash: field.string().shape('hash', 'sha256'),
      count: field.int(),
      countOpt: field.int().optional(),
      countDefault: field.int().default(1),
      status: field.string().enum(['on', 'off']),
      statusDefault: field.string().enum(['on', 'off']).default('on'),
      code: field.number().enum([1, 2]),
      flag: field.anyOf([field.literal(true), field.literal(false)]),
      role: field.literal('admin'),
      roleDefault: field.literal('admin').default('admin'),
      one: field.literal(1),
      yes: field.literal(true),
      empty: field.literal(null),
      payload: field.buffer(),
      payloadOpt: field.buffer().optional(),
      payloadNull: field.buffer().nullable(),
      payloadDefault: field.buffer().default(Buffer.from('a')),
      big: field.bigint(),
      bigDefault: field.bigint().default(1n),
      emails: field.array(field.string().shape('email')),
      roles: field.array(field.literal('admin')),
    },
  });

  type ModelType = ModelOutput<typeof model>;
  expectType<TypeEqual<ModelType['email'], string>>(true);
  expectType<TypeEqual<ModelType['uuid'], mongo.UUID>>(true);
  expectType<TypeEqual<ModelType['url'], string>>(true);
  expectType<TypeEqual<ModelType['ulid'], string>>(true);
  expectType<TypeEqual<ModelType['ip'], string>>(true);
  expectType<TypeEqual<ModelType['hash'], string>>(true);
  expectType<TypeEqual<ModelType['count'], number>>(true);
  expectType<TypeEqual<ModelType['countOpt'], number | undefined>>(true);
  expectType<TypeEqual<ModelType['countDefault'], number>>(true);
  expectType<TypeEqual<ModelType['status'], 'on' | 'off'>>(true);
  expectType<TypeEqual<ModelType['statusDefault'], 'on' | 'off'>>(true);
  expectType<TypeEqual<ModelType['code'], 1 | 2>>(true);
  expectType<TypeEqual<ModelType['flag'], boolean>>(true);
  expectType<TypeEqual<ModelType['role'], 'admin'>>(true);
  expectType<TypeEqual<ModelType['roleDefault'], 'admin'>>(true);
  expectType<TypeEqual<ModelType['one'], 1>>(true);
  expectType<TypeEqual<ModelType['yes'], true>>(true);
  expectType<TypeEqual<ModelType['empty'], null>>(true);
  expectType<TypeEqual<ModelType['payload'], Buffer>>(true);
  expectType<TypeEqual<ModelType['payloadOpt'], Buffer | undefined>>(true);
  expectType<TypeEqual<ModelType['payloadNull'], Buffer | null>>(true);
  expectType<TypeEqual<ModelType['payloadDefault'], Buffer>>(true);
  expectType<TypeEqual<ModelType['big'], bigint>>(true);
  expectType<TypeEqual<ModelType['bigDefault'], bigint>>(true);
  expectType<TypeEqual<ModelType['emails'], string[]>>(true);
  expectType<TypeEqual<ModelType['roles'], 'admin'[]>>(true);

  type InputType = ModelInput<typeof model>;
  expectType<TypeEqual<InputType['email'], string>>(true);
  expectType<TypeEqual<InputType['countDefault'], number | undefined>>(true);
  expectType<TypeEqual<InputType['statusDefault'], 'on' | 'off' | undefined>>(true);
  expectType<TypeEqual<InputType['role'], 'admin'>>(true);
  expectType<TypeEqual<InputType['roleDefault'], 'admin' | undefined>>(true);
  expectType<TypeEqual<InputType['payload'], Buffer>>(true);
  expectType<TypeEqual<InputType['payloadOpt'], Buffer | undefined>>(true);
  expectType<TypeEqual<InputType['payloadDefault'], Buffer | undefined>>(true);
  expectType<TypeEqual<InputType['bigDefault'], bigint | undefined>>(true);

  const compatible = defineMongooseModel('foo_compatible', {
    schemas: {
      pair: field.tuple([field.string(), field.number()]),
      pairRest: field.tuple([field.string()]).rest(field.int()),
      value: field.anyOf([field.string(), field.number()]),
      exact: field.anyOf([field.literal('a'), field.literal(1)]),
      refined: field.string().minLength(1),
    },
  });
  type Compatible = ModelOutput<typeof compatible>;
  expectType<TypeEqual<Compatible['pair'], [string, number]>>(true);
  expectType<TypeEqual<Compatible['pairRest'], [string, ...number[]]>>(true);
  const tupleItemDefault = defineMongooseModel('foo_tuple_item_default_output', {
    schemas: {
      pair: field.tuple([field.string(), field.number().default(1)]),
    },
  });
  expectType<TypeEqual<ModelOutput<typeof tupleItemDefault>['pair'], [string, number]>>(
    true,
  );
  expectType<TypeEqual<Compatible['value'], string | number>>(true);
  expectType<TypeEqual<Compatible['exact'], 'a' | 1>>(true);
  expectType<TypeEqual<Compatible['refined'], string>>(true);
  const mixedBareArray = defineMongooseModel('foo_bare_array_mixed_output', {
    schemas: {
      bareVsAny: field.anyOf([
        field.array(field.string()),
        field.array(field.anyOf([field.string(), field.number()])),
      ]),
    },
  });
  type MixedBareArray = ModelOutput<typeof mixedBareArray>;
  expectType<
    TypeEqual<undefined extends MixedBareArray['bareVsAny'] ? true : false, false>
  >(true);
  const mixedUnfilled = defineMongooseModel('foo_mixed_unfilled_output', {
    schemas: {
      dict: field.record(
        field.object({
          n: field.number().default(2),
          bio: field.string().nullable(),
        }),
      ),
      hetero: field.anyOf([
        field.object({
          n: field.number().default(2),
          bio: field.string().nullable(),
        }),
        field.string(),
      ]),
      nested: {
        n: field.number().default(2),
        bio: field.string().nullable(),
      },
    },
  });
  type MixedUnfilled = ModelOutput<typeof mixedUnfilled>;
  expectType<TypeEqual<NonNullable<MixedUnfilled['dict'][string]>['n'], number>>(true);
  expectType<TypeEqual<NonNullable<MixedUnfilled['dict'][string]>['bio'], string | null>>(
    true,
  );
  expectType<
    TypeEqual<MixedUnfilled['hetero'], string | { n: number; bio: string | null }>
  >(true);
  expectType<TypeEqual<MixedUnfilled['nested']['n'], number>>(true);
  expectType<TypeEqual<MixedUnfilled['nested']['bio'], string | null>>(true);
  mixedBareArray.create({
    bareVsAny: [],
  });
  mixedBareArray.create({
    bareVsAny: ['x'],
  });
  const primitiveCombinatorDefaults = defineMongooseModel(
    'foo_primitive_combinator_default_output',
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
  type PrimitiveCombinatorDefaults = ModelOutput<typeof primitiveCombinatorDefaults>;
  expectType<TypeEqual<PrimitiveCombinatorDefaults['same'], string>>(true);
  expectType<TypeEqual<PrimitiveCombinatorDefaults['conflict'], string>>(true);
  compatible.create({
    pair: ['a', 1],
    pairRest: ['a', 1, 2],
    value: 'x',
    exact: 'a',
    refined: 'a',
  });

  defineMongooseModel('foo_stream', {
    schemas: {
      // @ts-expect-error 模型字段必须使用 field
      file: rule.stream(),
    },
  });
  const decimalModel = defineMongooseModel('foo_decimal', {
    schemas: {
      amount: field.decimal128(),
      nested: { price: field.decimal128() },
    },
  });
  expectType<TypeEqual<ModelOutput<typeof decimalModel>['amount'], mongo.Decimal128>>(
    true,
  );
  expectType<mongo.Decimal128>(
    null as unknown as ModelOutput<typeof decimalModel>['nested']['price'],
  );
  expectType<ModelOutput<typeof decimalModel>['nested']['price']>(
    null as unknown as mongo.Decimal128,
  );
  expectType<TypeEqual<ModelInput<typeof decimalModel>['amount'], mongo.Decimal128>>(
    true,
  );
  expectType<mongo.Decimal128>(
    null as unknown as ModelInput<typeof decimalModel>['nested']['price'],
  );
  expectType<ModelInput<typeof decimalModel>['nested']['price']>(
    null as unknown as mongo.Decimal128,
  );
  defineMongooseModel('foo_uint8', {
    schemas: {
      // @ts-expect-error 模型字段必须使用 field
      bytes: rule.uint8array(),
    },
  });
  defineMongooseModel('foo_allof', {
    schemas: {
      // @ts-expect-error 模型字段必须使用 field
      value: rule.allOf([rule.string(), rule.email()]),
    },
  });
  defineMongooseModel('foo_mixed_enum', {
    schemas: {
      // @ts-expect-error 字符串枚举不能混入数字
      mixed: field.string().enum(['a', 1]),
    },
  });
  defineMongooseModel('foo_allof_nested', {
    schemas: {
      // @ts-expect-error 嵌套字段必须使用 field
      nested: {
        value: rule.string(),
      },
      // @ts-expect-error 数组元素必须使用 field
      rows: field.array(rule.string()),
      // @ts-expect-error 组合器成员必须使用 field
      either: field.anyOf([rule.string(), field.number()]),
      // @ts-expect-error 元组元素必须使用 field
      pair: field.tuple([rule.string(), field.number()]),
      // @ts-expect-error additional 动态值必须使用 field
      extra: field.object({ name: field.string() }).additional(rule.string()),
      // @ts-expect-error record 值必须使用 field
      dict: field.record(rule.string()),
    },
  });
}

// 索引
{
  defineMongooseModel('foo', {
    schemas: { foo: field.string(), bar: field.number() },
    indexes: [
      { fields: { foo: 1, bar: -1 } },
      { fields: { foo: 'asc' }, unique: true },
      {
        fields: {
          // @ts-expect-error
          not_fields: 1,
          bar: -1,
        },
      },
    ],
  });
}

// 输入
{
  const model = defineMongooseModel('foo', {
    schemas: {
      required: field.string(),
      optional: field.string().optional(),
      nullable: field.string().nullable(),
      nullableWithDefault: field.string().nullable().default('abc'),
      withDefault: field.string().default('abc'),
    },
    timestamps: true,
  });
  type ModelType = ModelInput<typeof model>;
  expectType<
    TypeEqual<
      ModelType,
      {
        required: string;
        optional?: string | undefined;
        nullable?: string | null | undefined;
        nullableWithDefault?: string | null | undefined;
        withDefault?: string | undefined;
      }
    >
  >(true);
}

// 传参数
{
  const model = defineMongooseModel('foo', {
    schemas: {
      foo: field.string(),
      bar: field.string().optional(),
      baz: field.string().nullable(),
    },
    timestamps: true,
  });
  function test(data: ModelInput<typeof model>) {
    console.log(data);
  }
  test({ foo: 'abc' });
  test({ foo: 'abc', bar: 'abc' });
  test({ foo: 'abc', bar: 'abc', baz: 'abc' });
  model.create({ foo: 'abc' });

  const nested = defineMongooseModel('foo_nested_input', {
    schemas: {
      profile: {
        bio: field.string().nullable(),
        age: field.number().default(1),
      },
    },
  });
  type NestedInput = ModelInput<typeof nested>;
  expectType<string | null | undefined>(null as unknown as NestedInput['profile']['bio']);
  expectType<number | undefined>(null as unknown as NestedInput['profile']['age']);
  expectType<NestedInput>({ profile: {} });
  expectType<NestedInput>({ profile: { bio: null, age: 2 } });
  nested.create({ profile: {} });
  nested.create({ profile: { bio: null, age: 2 } });

  const viaObject = defineMongooseModel('foo_nested_object_input', {
    schemas: {
      profile: field.object({
        name: field.string(),
        bio: field.string().nullable(),
        age: field.number().default(1),
      }),
      rows: field.array({
        qty: field.number().default(1),
        sku: field.string(),
      }),
    },
  });
  type ObjectInput = ModelInput<typeof viaObject>;
  expectType<string | null | undefined>(null as unknown as ObjectInput['profile']['bio']);
  expectType<number | undefined>(null as unknown as ObjectInput['profile']['age']);
  expectType<number | undefined>(null as unknown as ObjectInput['rows'][number]['qty']);
  expectType<ObjectInput>({ profile: { name: 'neo' }, rows: [{ sku: 'a' }] });
  expectType<ObjectInput>({
    profile: { name: 'neo', bio: null, age: 2 },
    rows: [{ sku: 'a', qty: 2 }],
  });
  viaObject.create({ profile: { name: 'neo' }, rows: [{ sku: 'a' }] });
  viaObject.create({
    profile: { name: 'neo', bio: null, age: 2 },
    rows: [{ sku: 'a', qty: 2 }],
  });
  // @ts-expect-error 嵌套必填字段不能省略
  viaObject.create({ profile: { name: 'neo' }, rows: [{}] });
  // @ts-expect-error 对象嵌套必填字段不能省略
  viaObject.create({ profile: { age: 2 }, rows: [{ sku: 'a' }] });

  const viaTuple = defineMongooseModel('foo_nested_tuple_input', {
    schemas: {
      pair: field.tuple([
        field.object({
          name: field.string(),
          age: field.number().default(1),
        }),
        field.number(),
      ]),
      rest: field.tuple([field.string()]).rest({
        qty: field.number().default(1),
        sku: field.string(),
      }),
    },
  });
  type TupleInput = ModelInput<typeof viaTuple>;
  expectType<TupleInput>({
    pair: [{ name: 'neo' }, 1],
    rest: ['head', { sku: 'a' }],
  });
  viaTuple.create({
    pair: [{ name: 'neo' }, 1],
    rest: ['head', { sku: 'a' }],
  });
  // @ts-expect-error 元组对象元素的必填字段不能省略
  viaTuple.create({ pair: [{ age: 1 }, 1], rest: ['head'] });

  const viaCombinator = defineMongooseModel('foo_nested_combinator_input', {
    schemas: {
      value: field.anyOf([
        field.object({
          name: field.string(),
          age: field.number().default(1),
        }),
        field.string(),
      ]),
      exact: field.anyOf([
        field.object({
          name: field.string(),
          age: field.number().default(1),
        }),
        field.literal('none'),
      ]),
    },
  });
  type CombinatorInput = ModelInput<typeof viaCombinator>;
  expectType<CombinatorInput>({
    value: { name: 'neo' },
    exact: { name: 'neo' },
  });
  viaCombinator.create({
    value: { name: 'neo' },
    exact: { name: 'neo' },
  });
  viaCombinator.create({
    value: { name: 'neo' },
    exact: { name: 'neo' },
  });
  // @ts-expect-error 组合器对象成员的必填字段不能省略
  viaCombinator.create({ value: { age: 1 }, exact: 'none' });

  const viaCombinatorAdditional = defineMongooseModel('foo_combinator_additional_input', {
    schemas: {
      value: field.anyOf([
        field.object({ name: field.string() }).additional(field.number()),
        field.string(),
      ]),
      exact: field.anyOf([
        field.object({ name: field.string() }).additional(field.number()),
        field.literal('none'),
      ]),
    },
  });
  viaCombinatorAdditional.create({
    value: { name: 'neo', dyn: 1 },
    exact: { name: 'neo', dyn: 1 },
  });
  viaCombinatorAdditional.create({
    value: 'neo',
    exact: 'none',
  });
  viaCombinatorAdditional.find({ value: { name: 'neo', dyn: 1 } });
  viaCombinatorAdditional.find({ value: 'neo' });
  viaCombinatorAdditional.updateOne({}, { $set: { value: { name: 'neo', dyn: 1 } } });
  // @ts-expect-error anyOf 对象成员拒绝非法 additional 动态值
  viaCombinatorAdditional.create({
    value: { name: 'neo', dyn: 'oops' },
    exact: 'none',
  });
  // @ts-expect-error oneOf 对象成员拒绝非法 additional 动态值
  viaCombinatorAdditional.create({
    value: 'neo',
    exact: { name: 'neo', dyn: 'oops' },
  });
  viaCombinatorAdditional.find(
    // @ts-expect-error find 拒绝组合器非法 additional 动态值
    { value: { name: 'neo', dyn: 'oops' } },
  );
  viaCombinatorAdditional.updateOne(
    {},
    {
      $set: {
        // @ts-expect-error $set 拒绝组合器非法 additional 动态值
        value: { name: 'neo', dyn: 'oops' },
      },
    },
  );

  const viaAdditional = defineMongooseModel('foo_props_additional_input', {
    schemas: {
      bag: field.object({ name: field.string() }).additional(
        field.object({
          qty: field.number().default(1),
        }),
      ),
      extra: field.object({ name: field.string() }).additional(field.number()),
    },
  });
  type AdditionalInput = ModelInput<typeof viaAdditional>;
  expectType<AdditionalInput>({
    bag: { name: 'neo', dyn: {} },
    extra: { name: 'neo', other: 1 },
  });
  viaAdditional.create({
    bag: { name: 'neo', dyn: {} },
    extra: { name: 'neo', other: 1 },
  });
  // @ts-expect-error additional 动态值类型错误
  viaAdditional.create({
    bag: { name: 'neo', dyn: 'oops' },
    extra: { name: 'neo' },
  });
  viaAdditional.bulkWrite([
    {
      insertOne: {
        document: {
          bag: { name: 'neo', dyn: {} },
          extra: { name: 'neo', other: 1 },
        },
      },
    },
  ]);
  viaAdditional.bulkWrite([
    {
      insertOne: {
        document: {
          // @ts-expect-error bulkWrite.insertOne 拒绝非法 additional 动态值
          bag: { name: 'neo', dyn: 'oops' },
          extra: { name: 'neo' },
        },
      },
    },
  ]);
  const plainObject = defineMongooseModel('foo_plain_object_input', {
    schemas: { extra: field.object({}) },
  });
  plainObject.create({ extra: { a: 1 } });
  viaAdditional.updateOne(
    { extra: { name: 'neo' } },
    { $set: { bag: { name: 'neo', dyn: {} }, extra: { name: 'neo', other: 1 } } },
  );
  viaAdditional.replaceOne(
    { extra: { name: 'neo' } },
    { bag: { name: 'neo', dyn: {} }, extra: { name: 'neo', other: 1 } },
  );
  viaAdditional.updateOne(
    { extra: { name: 'neo' } },
    // @ts-expect-error $set 拒绝非法 additional 动态值
    { $set: { bag: { name: 'neo', dyn: 'oops' } } },
  );
  viaAdditional.replaceOne(
    { extra: { name: 'neo' } },
    // @ts-expect-error replaceOne 拒绝非法 additional 动态值
    { bag: { name: 'neo', dyn: 'oops' }, extra: { name: 'neo' } },
  );
  viaAdditional.bulkWrite([
    {
      updateOne: {
        filter: { extra: { name: 'neo' } },
        update: { $set: { bag: { name: 'neo', dyn: {} } } },
      },
    },
  ]);
  viaAdditional.bulkWrite([
    {
      updateOne: {
        filter: { extra: { name: 'neo' } },
        update: {
          // @ts-expect-error bulkWrite.$set 拒绝非法 additional 动态值
          $set: { bag: { name: 'neo', dyn: 'oops' } },
        },
      },
    },
  ]);
  // @ts-expect-error 声明字段仍必填
  viaAdditional.create({ bag: { dyn: {} }, extra: { name: 'neo' } });

  type AdditionalOutput = ModelOutput<typeof viaAdditional>;
  expectType<string>(null as unknown as AdditionalOutput['bag']['name']);
  expectType<string>(null as unknown as AdditionalOutput['extra']['name']);
  const additionalDoc = null as unknown as AdditionalOutput;
  additionalDoc.bag.name.toUpperCase();
  additionalDoc.extra.name.toUpperCase();
  viaAdditional.find({ bag: { name: 'neo', dyn: {} } });
  viaAdditional.find({ 'bag.name': 'neo' });
  viaAdditional.find({ extra: { name: 'neo', other: 1 } });
  viaAdditional.find().set('bag', { name: 'neo', dyn: {} });
  viaAdditional.find().set({ extra: { name: 'neo', other: 1 } });
  viaAdditional.applyDefaults({
    bag: { name: 'neo', dyn: {} },
    extra: { name: 'neo', other: 1 },
  });
  // @ts-expect-error find 拒绝非法 additional 动态值
  viaAdditional.find({ bag: { name: 'neo', dyn: 'oops' } });
  viaAdditional.find().set(
    'bag',
    // @ts-expect-error set 拒绝非法 additional 动态值
    { name: 'neo', dyn: 'oops' },
  );
  viaAdditional.applyDefaults({
    // @ts-expect-error applyDefaults 拒绝非法 additional 动态值
    bag: { name: 'neo', dyn: 'oops' },
    extra: { name: 'neo' },
  });

  const viaAdditionalRows = defineMongooseModel('foo_additional_rows', {
    schemas: {
      rows: field.array(
        field.object({ name: field.string() }).additional(field.number()),
      ),
    },
  });
  type AdditionalRowsOutput = ModelOutput<typeof viaAdditionalRows>;
  expectType<string>(null as unknown as AdditionalRowsOutput['rows'][number]['name']);
  viaAdditionalRows.create({ rows: [{ name: 'neo', n: 1 }] });
  viaAdditionalRows.updateOne({}, { $push: { rows: { name: 'neo', n: 1 } } });
  viaAdditionalRows.updateOne({}, { $addToSet: { rows: { name: 'neo', n: 1 } } });
  viaAdditionalRows.updateOne({}, { $pull: { rows: { name: 'neo', n: 1 } } });
  viaAdditionalRows.updateOne({}, { $pull: { rows: { n: { $lt: 1 } } } });
  viaAdditionalRows.updateOne(
    {},
    // @ts-expect-error $pull 拒绝非法 additional 动态值
    { $pull: { rows: { name: 'neo', n: 'oops' } } },
  );
  viaAdditionalRows.updateOne(
    {},
    // @ts-expect-error $pull 条件拒绝非法 additional 动态值
    { $pull: { rows: { n: { $lt: 'oops' } } } },
  );
  viaAdditionalRows.find().set('rows', [{ name: 'neo', n: 1 }]);
  viaAdditionalRows.updateOne(
    {},
    // @ts-expect-error $push 拒绝非法 additional 动态值
    { $push: { rows: { name: 'neo', n: 'oops' } } },
  );
  viaAdditionalRows.updateOne(
    {},
    // @ts-expect-error $addToSet 拒绝非法 additional 动态值
    { $addToSet: { rows: { name: 'neo', n: 'oops' } } },
  );
  viaAdditionalRows.find().set(
    'rows',
    // @ts-expect-error set 拒绝非法 additional 数组元素
    [{ name: 'neo', n: 'oops' }],
  );
  viaAdditionalRows.find({ rows: { $elemMatch: { name: 'neo', n: 1 } } });
  viaAdditionalRows.find().elemMatch('rows', { name: 'neo', n: 1 });
  viaAdditionalRows.find().where('rows.0.n', 1);
  viaAdditionalRows.aggregate().match({ rows: { $elemMatch: { n: 1 } } });
  viaAdditionalRows.aggregate([{ $match: { 'rows.0.n': 1 } }]);
  viaAdditionalRows.find(
    // @ts-expect-error find $elemMatch 拒绝非法 additional 动态值
    { rows: { $elemMatch: { name: 'neo', n: 'oops' } } },
  );
  viaAdditionalRows.find().elemMatch(
    'rows',
    // @ts-expect-error elemMatch 拒绝非法 additional 动态值
    { name: 'neo', n: 'oops' },
  );
  viaAdditional.find().where(
    'bag',
    // @ts-expect-error where 拒绝非法 additional 动态值
    { name: 'neo', dyn: 'oops' },
  );
  viaAdditional.find().where('bag.dyn', { qty: 1 });
  viaAdditional.find().in('bag.dyn', [{ qty: 1 }]);
  viaAdditional.find().ne('bag.dyn', { qty: 1 });
  viaAdditional.find().where(
    'bag.dyn',
    // @ts-expect-error where 路径值拒绝非法 additional 动态值
    'oops',
  );
  viaAdditional.find().in(
    'bag.dyn',
    // @ts-expect-error in 拒绝非法 additional 动态值
    ['oops'],
  );
  viaAdditional.aggregate().match({ bag: { name: 'neo', dyn: {} } });
  viaAdditional.aggregate().match(
    // @ts-expect-error aggregate.match 拒绝非法 additional 动态值
    { bag: { name: 'neo', dyn: 'oops' } },
  );
  viaAdditional.aggregate([{ $match: { bag: { name: 'neo', dyn: {} } } }]);
  viaAdditional.aggregate([
    // @ts-expect-error pipeline $match 拒绝非法 additional 动态值
    { $match: { bag: { name: 'neo', dyn: 'oops' } } },
  ]);

  const viaNestedAdditional = defineMongooseModel('foo_nested_additional_filter', {
    schemas: {
      nested: field.object({
        bag: field.object({ name: field.string() }).additional(field.number()),
      }),
      dict: field.record(field.number()),
    },
  });
  viaNestedAdditional.find({ nested: { bag: { name: 'neo', dyn: 1 } } });
  viaNestedAdditional.find({ 'nested.bag.dyn': 1 });
  viaNestedAdditional.find({ dict: { a: 1 } });
  viaNestedAdditional.find({ 'dict.a': 1 });
  viaNestedAdditional.find(
    // @ts-expect-error find 拒绝嵌套非法 additional 动态值
    { nested: { bag: { name: 'neo', dyn: 'oops' } } },
  );
  viaNestedAdditional.find(
    // @ts-expect-error find 点路径拒绝非法 additional 动态值
    { 'nested.bag.dyn': 'oops' },
  );
  viaNestedAdditional.find(
    // @ts-expect-error find 拒绝非法 record 值
    { dict: { a: 'oops' } },
  );
  viaNestedAdditional.find(
    // @ts-expect-error find 点路径拒绝非法 record 值
    { 'dict.a': 'oops' },
  );
  viaNestedAdditional.aggregate([
    // @ts-expect-error pipeline $match 拒绝嵌套非法 additional 动态值
    { $match: { nested: { bag: { name: 'neo', dyn: 'oops' } } } },
  ]);

  const viaOptionalItems = defineMongooseModel('foo_optional_structured_items', {
    schemas: {
      rows: field.array(field.object({ name: field.string() }).optional()),
      pair: field.tuple([
        field.object({ name: field.string() }).optional(),
        field.number(),
      ]),
    },
  });
  type OptionalItemsInput = ModelInput<typeof viaOptionalItems>;
  expectType<{ name: string } | undefined>(
    null as unknown as OptionalItemsInput['rows'][number],
  );
  expectType<{ name: string } | undefined>(
    null as unknown as OptionalItemsInput['pair'][0],
  );
  viaOptionalItems.create({ rows: [{ name: 'neo' }, undefined], pair: [undefined, 1] });

  model.create({ foo: 'abc', bar: 'abc', baz: null, createdAt: new Date() });
  model.create({ foo: 'abc', createdAt: '2026-01-01T00:00:00.000Z' });
  model.insertMany([{ foo: 'abc' }]);
  model.insertMany({ foo: 'abc' });
  model.insertOne({ foo: 'abc' });
  model.hydrate({ foo: 'abc' });
  // @ts-expect-error create 缺少必填字段
  model.create({});
  // @ts-expect-error create 未知字段
  model.create({ foo: 'abc', extra: 1 });
  // @ts-expect-error insertOne 缺少必填字段
  model.insertOne({});
  // @ts-expect-error hydrate 未知字段
  model.hydrate({ extra: 1 });
}

// 模型字段只接受 field 或嵌套裸对象，校验器与 transform 都不能进
{
  const keep = <T>(value: T) => value;
  const t = rule.string().transform(keep);
  defineMongooseModel('foo_transform', {
    schemas: {
      // @ts-expect-error 校验器不能作为模型字段
      str: t,
      // @ts-expect-error 校验器不能作为模型字段
      email: rule.email(),
      // @ts-expect-error 校验器不能作为模型字段
      num: rule.number(),
      // @ts-expect-error 无形状数组
      arr: field.array(),
      // @ts-expect-error 无形状对象
      obj: field.object(),
    },
  });
  defineMongooseModel('foo_transform_nested', {
    schemas: {
      // @ts-expect-error 嵌套裸对象
      bare: { a: t },
      // @ts-expect-error 多层嵌套
      deep: { a: { b: t } },
      // @ts-expect-error 对象字段
      obj: field.object({ a: t }),
      // @ts-expect-error 数组元素
      rows: field.array(t),
      // @ts-expect-error 数组内对象字段
      rowObjs: field.array({ a: t }),
      // @ts-expect-error 元组元素
      pair: field.tuple([field.string(), t]),
      // @ts-expect-error 元组尾项
      rest: field.tuple([field.string()]).rest(t),
      // @ts-expect-error anyOf 成员
      either: field.anyOf([field.number(), t]),
      // @ts-expect-error additional 动态值
      extra: field.object({ a: field.string() }).additional(t),
      // @ts-expect-error record 值
      dict: field.record(t),
    },
  });
  defineMongooseModel('foo_empty_fields', { schemas: {} });

  const mapped = defineMongooseModel('foo_map_uuid_write', {
    schemas: {
      bag: field.map(field.number()),
      uuid: field.uuid(),
    },
  });
  mapped.create({
    bag: { a: 1 },
    uuid: '550e8400-e29b-41d4-a716-446655440000',
  });
  mapped.create({
    bag: new Map([['a', 1]]),
    uuid: new mongo.UUID('550e8400-e29b-41d4-a716-446655440000'),
  });
  mapped.find({ uuid: '550e8400-e29b-41d4-a716-446655440000' });
  mapped.find({ 'bag.a': 1 });
  mapped.updateOne(
    { uuid: '550e8400-e29b-41d4-a716-446655440000' },
    { $set: { 'bag.a': 2 } },
  );

  const hoisted = { a: t };
  // @ts-expect-error 先声明再传入的字段表
  defineMongooseModel('foo_transform_hoisted', { schemas: hoisted });
}
