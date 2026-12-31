import { mongo } from 'mongoose';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  mongooseOutput,
  toMongooseOutput,
  type Jsonize,
  type MongooseOutputValue,
  field,
} from '../../src';
import { Decimal, type Validator } from '@aomex/common';

const hex = '67e4c72dd163c5dbf922b752';
const oid = () => mongo.ObjectId.createFromHexString(hex);
const plainModel = defineMongooseModel('plain_output', {
  schemas: {},
  timestamps: false,
});

// 数组对象
{
  const result = toMongooseOutput(
    [{ _id: '1', name: 'foo', bar: mongo.Decimal128.fromString('123') }],
    plainModel,
  );
  expectType<string>(result[0]!.id);
  expectType<Decimal>(result[0]!.bar);
  expectType<string>(result[0]!.name);
  // @ts-expect-error 路由结果不再有 _id
  result[0]!._id;
  // @ts-expect-error 路由结果不再有 __v
  result[0]!.__v;
}

// 对象
{
  const result = toMongooseOutput(
    {
      _id: '1',
      name: 'foo',
      bar: mongo.Decimal128.fromString('123'),
    },
    plainModel,
  );
  expectType<string>(result.id);
  expectType<Decimal>(result.bar);
  expectType<string>(result.name);
  // @ts-expect-error 路由结果不再有 _id
  result._id;
  // @ts-expect-error 路由结果不再有 __v
  result.__v;
}

// 已有 id 时保留 _id
{
  const result = toMongooseOutput(
    {
      _id: oid(),
      id: 'custom',
      name: 'foo',
    },
    plainModel,
  );
  expectType<string>(result.id);
  expectType<mongo.ObjectId>(result._id);
}

// 数字主键保持数字
{
  const result = toMongooseOutput({ _id: 7, name: 'neo' }, plainModel);
  expectType<number>(result.id);
  expectType<string>(result.name);
}

// 嵌套 ObjectId / Decimal128
{
  const result = toMongooseOutput(
    {
      _id: oid(),
      owner: oid(),
      nested: {
        amount: mongo.Decimal128.fromString('1.5'),
        child: { _id: oid() },
      },
      items: [{ owner: oid() }],
    },
    plainModel,
  );
  expectType<
    TypeEqual<
      typeof result,
      {
        id: mongo.ObjectId;
        owner: mongo.ObjectId;
        nested: { amount: Decimal; child: { id: mongo.ObjectId } };
        items: { owner: mongo.ObjectId }[];
      }
    >
  >(true);
}

// 嵌套对象已有 id 时保留 _id
{
  const result = toMongooseOutput(
    {
      _id: oid(),
      bag: {
        id: 'custom',
        _id: oid(),
      },
    },
    plainModel,
  );
  expectType<
    TypeEqual<
      typeof result,
      {
        id: mongo.ObjectId;
        bag: { id: string; _id: mongo.ObjectId };
      }
    >
  >(true);
}

// Date / Buffer / bigint 保持原类型
{
  const result = toMongooseOutput(
    {
      when: new Date(),
      payload: Buffer.from('hi'),
      big: 9n,
      empty: null as null,
    },
    plainModel,
  );
  expectType<Date>(result.when);
  expectType<Buffer>(result.payload);
  expectType<bigint>(result.big);
  expectType<null>(result.empty);
}

// nullable 对象
{
  let data!: { _id: string; name: string } | null;
  const result = toMongooseOutput(data, plainModel);
  expectType<MongooseOutputValue<typeof data>>(result);
  expectType<{ id: string; name: string } | null>(result);
}

// nullable
{
  const result = toMongooseOutput(null);
  expectType<null>(result);
}

// undefined 与运行时一样收成 null
{
  const result = toMongooseOutput(undefined);
  expectType<null>(result);
  let maybe!: { _id: string; name: string } | undefined;
  const maybeResult = toMongooseOutput(maybe, plainModel);
  expectType<{ id: string; name: string } | null>(maybeResult);
}

// 文档
{
  const model = defineMongooseModel('foo', {
    schemas: {
      hello: field.string(),
    },
    timestamps: true,
  });
  const result = toMongooseOutput((await model.findOne())!);
  expectType<
    TypeEqual<
      typeof result,
      { id: mongo.ObjectId; hello: string; createdAt: Date; updatedAt: Date }
    >
  >(true);
  // @ts-expect-error Document 方法不会进入路由结果
  result.save;
  // @ts-expect-error 路由结果不再有 _id
  result._id;
  const doc = (await model.findOne())!;
  toMongooseOutput(doc);
  // @ts-expect-error Document 已带模型字段，不能再传 model
  toMongooseOutput(doc, model);
  let maybeDoc!: typeof doc | null;
  toMongooseOutput(maybeDoc);
  // @ts-expect-error Document | null 也不能再传 model
  toMongooseOutput(maybeDoc, model);
  let missingDoc!: typeof doc | undefined;
  toMongooseOutput(missingDoc);
  // @ts-expect-error Document | undefined 也不能再传 model
  toMongooseOutput(missingDoc, model);
  const created = new model();
  toMongooseOutput(created);
  // @ts-expect-error 构造出的 Document 也不能再传 model
  toMongooseOutput(created, model);
  const createdList = [created];
  toMongooseOutput(createdList);
  // @ts-expect-error 构造出的 Document 数组也不能再传 model
  toMongooseOutput(createdList, model);
}

// 数组文档
{
  const model = defineMongooseModel('foo_arr', {
    schemas: {
      hello: field.string(),
    },
    timestamps: true,
  });
  const result = toMongooseOutput(await model.find());
  expectType<
    TypeEqual<
      (typeof result)[number],
      { id: mongo.ObjectId; hello: string; createdAt: Date; updatedAt: Date }
    >
  >(true);
  const docs = await model.find();
  toMongooseOutput(docs);
  // @ts-expect-error Document 数组已带模型字段，不能再传 model
  toMongooseOutput(docs, model);
}

// lean()
{
  const model = defineMongooseModel('foo_lean', {
    schemas: {
      hello: field.string(),
      owner: field.objectId(),
      amount: field.decimal128(),
    },
    timestamps: true,
  });
  const result = toMongooseOutput((await model.findOne().lean())!, model);
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<mongo.ObjectId, typeof result.id>>(true);
  expectType<TypeEqual<mongo.ObjectId, typeof result.owner>>(true);
  expectType<TypeEqual<Decimal, typeof result.amount>>(true);
  expectType<Output['id']>(result.id);
  expectType<typeof result.id>(null as unknown as Output['id']);
  expectType<Output>(result);
  expectType<typeof result>(null as unknown as Output);
  expectType<
    TypeEqual<
      typeof result,
      {
        id: mongo.ObjectId;
        hello: string;
        owner: mongo.ObjectId;
        amount: Decimal;
        createdAt: Date;
        updatedAt: Date;
      }
    >
  >(true);
  const lean = (await model.findOne().lean())!;
  const withModel = toMongooseOutput(lean, model);
  expectType<TypeEqual<typeof withModel, typeof result>>(true);
  const leanList = await model.find().lean();
  toMongooseOutput(leanList, model);
  // @ts-expect-error lean 不能传入非法第二参
  toMongooseOutput(lean, true);
}

// 时间戳保留；入参带了 __v 时结果也保留
{
  const result = toMongooseOutput(
    {
      _id: '1',
      name: 'foo',
      bar: mongo.Decimal128.fromString('123'),
      createdAt: new Date(),
      updatedAt: new Date(),
      created_at: new Date(),
      updated_at: new Date(),
      __v: 1,
    },
    plainModel,
  );

  expectType<
    TypeEqual<
      typeof result,
      {
        name: string;
        bar: Decimal;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        created_at: Date;
        updated_at: Date;
        __v: number;
      }
    >
  >(true);
}

// 空对象
{
  const result = toMongooseOutput({}, plainModel);
  expectType<TypeEqual<typeof result, {}>>(true);
}

// 原始值与顶层 BSON
{
  expectType<TypeEqual<Jsonize<mongo.ObjectId>, mongo.ObjectId>>(true);
  expectType<TypeEqual<Jsonize<mongo.Decimal128>, Decimal>>(true);
  expectType<TypeEqual<Jsonize<Decimal>, Decimal>>(true);
  const already = toMongooseOutput(new Decimal('1.5'));
  expectType<TypeEqual<typeof already, Decimal>>(true);
  expectType<TypeEqual<Jsonize<mongo.Binary>, Buffer>>(true);
  expectType<TypeEqual<Jsonize<Buffer>, Buffer>>(true);
  expectType<TypeEqual<Jsonize<mongo.Long>, bigint>>(true);
  expectType<TypeEqual<Jsonize<bigint>, bigint>>(true);
  const text = toMongooseOutput('neo');
  const count = toMongooseOutput(3);
  expectType<TypeEqual<typeof text, string>>(true);
  expectType<TypeEqual<typeof count, number>>(true);
  let literal!: 'neo';
  let exactCount!: 3;
  const exactText = toMongooseOutput(literal);
  const exactNumber = toMongooseOutput(exactCount);
  expectType<TypeEqual<typeof exactText, 'neo'>>(true);
  expectType<TypeEqual<typeof exactNumber, 3>>(true);
}

// 元组保持位置
{
  const pair = [oid(), mongo.Decimal128.fromString('1.5')] as const;
  expectType<TypeEqual<Jsonize<typeof pair>, [mongo.ObjectId, Decimal]>>(true);
}

// Map 收成索引对象
{
  const result = toMongooseOutput(new Map<string, mongo.ObjectId>([['owner', oid()]]));
  expectType<TypeEqual<typeof result, { [key: string]: mongo.ObjectId }>>(true);
}

// 字段值为 undefined 时类型保留
{
  const result = toMongooseOutput(
    {
      _id: '1',
      name: 'foo' as string | undefined,
    },
    plainModel,
  );
  expectType<TypeEqual<typeof result, { id: string; name: string | undefined }>>(true);
}

// 可选字段保持可选
{
  let data!: { _id: string; name?: string; nested: { bio?: string } };
  const result = toMongooseOutput(data, plainModel);
  expectType<
    TypeEqual<typeof result, { id: string; name?: string; nested: { bio?: string } }>
  >(true);
}

// Jsonize / MongooseOutputValue 展开后的对象形状
{
  expectType<
    TypeEqual<
      Jsonize<{
        _id: mongo.ObjectId;
        nested: { amount: mongo.Decimal128 };
      }>,
      { id: mongo.ObjectId; nested: { amount: Decimal } }
    >
  >(true);
  expectType<
    TypeEqual<
      MongooseOutputValue<{ _id: string; name: string } | null>,
      { id: string; name: string } | null
    >
  >(true);
}

// @ts-expect-error 普通对象必须传入模型
toMongooseOutput({ name: 'foo' });

// @ts-expect-error 不能传入多余参数
toMongooseOutput({ name: 'foo' }, true);

// 普通对象仍可传 model
{
  const model = defineMongooseModel('foo_plain', {
    schemas: {
      hello: field.string(),
    },
    timestamps: false,
  });
  const result = toMongooseOutput({ _id: '1', hello: 'foo' }, model);
  expectType<string>(result.id);
  expectType<string>(result.hello);
  const empty: { _id: string; hello: string }[] = [];
  toMongooseOutput(empty, model);
}
