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
import type { Validator } from '@aomex/common';

// 数组对象
{
  const result = toMongooseOutput([
    { _id: '1', name: 'foo', bar: mongo.Decimal128.fromString('123') },
  ]);
  expectType<string>(result[0]!.id);
  expectType<string>(result[0]!.bar);
  expectType<string>(result[0]!.name);
  // @ts-expect-error 路由结果不再有 _id
  result[0]!._id;
  // @ts-expect-error 路由结果不再有 __v
  result[0]!.__v;
}

// 对象
{
  const result = toMongooseOutput({
    _id: '1',
    name: 'foo',
    bar: mongo.Decimal128.fromString('123'),
  });
  expectType<string>(result.id);
  expectType<string>(result.bar);
  expectType<string>(result.name);
  // @ts-expect-error 路由结果不再有 _id
  result._id;
  // @ts-expect-error 路由结果不再有 __v
  result.__v;
}

// 已有 id 时保留 _id
{
  const result = toMongooseOutput({
    _id: mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752'),
    id: 'custom',
    name: 'foo',
  });
  expectType<string>(result.id);
  expectType<string>(result._id);
}

// 数字主键保持数字
{
  const result = toMongooseOutput({ _id: 7, name: 'neo' });
  expectType<number>(result.id);
  expectType<string>(result.name);
}

// 嵌套 ObjectId / Decimal128
{
  const result = toMongooseOutput({
    _id: mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752'),
    owner: mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752'),
    nested: {
      amount: mongo.Decimal128.fromString('1.5'),
      child: { _id: mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752') },
    },
    items: [{ owner: mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752') }],
  });
  expectType<
    TypeEqual<
      typeof result,
      {
        id: string;
        owner: string;
        nested: { amount: string; child: { id: string } };
        items: { owner: string }[];
      }
    >
  >(true);
}

// 嵌套对象已有 id 时保留 _id
{
  const result = toMongooseOutput({
    _id: mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752'),
    bag: {
      id: 'custom',
      _id: mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752'),
    },
  });
  expectType<
    TypeEqual<
      typeof result,
      {
        id: string;
        bag: { id: string; _id: string };
      }
    >
  >(true);
}

// Date 不转；Buffer / bigint 收成字符串
{
  const result = toMongooseOutput({
    when: new Date(),
    payload: Buffer.from('hi'),
    big: 9n,
    empty: null as null,
  });
  expectType<Date>(result.when);
  expectType<string>(result.payload);
  expectType<string>(result.big);
  expectType<null>(result.empty);
}

// nullable 对象
{
  let data!: { _id: string; name: string } | null;
  const result = toMongooseOutput(data);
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
  const maybeResult = toMongooseOutput(maybe);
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
      { id: string; hello: string; createdAt: Date; updatedAt: Date }
    >
  >(true);
  // @ts-expect-error Document 方法不会进入路由结果
  result.save;
  // @ts-expect-error 路由结果不再有 _id
  result._id;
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
      { id: string; hello: string; createdAt: Date; updatedAt: Date }
    >
  >(true);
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
  const result = toMongooseOutput((await model.findOne().lean())!);
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<string, typeof result.id>>(true);
  expectType<TypeEqual<string, typeof result.owner>>(true);
  expectType<TypeEqual<string, typeof result.amount>>(true);
  expectType<Output['id']>(result.id);
  expectType<typeof result.id>(null as unknown as Output['id']);
  expectType<Output>(result);
  expectType<typeof result>(null as unknown as Output);
  expectType<
    TypeEqual<
      typeof result,
      {
        id: string;
        hello: string;
        owner: string;
        amount: string;
        createdAt: Date;
        updatedAt: Date;
      }
    >
  >(true);
}

// 时间戳保留；入参带了 __v 时结果也保留
{
  const result = toMongooseOutput({
    _id: '1',
    name: 'foo',
    bar: mongo.Decimal128.fromString('123'),
    createdAt: new Date(),
    updatedAt: new Date(),
    created_at: new Date(),
    updated_at: new Date(),
    __v: 1,
  });

  expectType<
    TypeEqual<
      typeof result,
      {
        name: string;
        bar: string;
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
  const result = toMongooseOutput({});
  expectType<TypeEqual<typeof result, {}>>(true);
}

// 原始值与顶层 BSON
{
  expectType<TypeEqual<Jsonize<mongo.ObjectId>, string>>(true);
  expectType<TypeEqual<Jsonize<mongo.Decimal128>, string>>(true);
  expectType<TypeEqual<Jsonize<mongo.Binary>, string>>(true);
  expectType<TypeEqual<Jsonize<Buffer>, string>>(true);
  expectType<TypeEqual<Jsonize<mongo.Long>, string>>(true);
  expectType<TypeEqual<Jsonize<bigint>, string>>(true);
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
  const pair = [
    mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752'),
    mongo.Decimal128.fromString('1.5'),
  ] as const;
  expectType<TypeEqual<Jsonize<typeof pair>, [string, string]>>(true);
}

// Map 收成索引对象
{
  const result = toMongooseOutput(
    new Map<string, mongo.ObjectId>([
      ['owner', mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752')],
    ]),
  );
  expectType<TypeEqual<typeof result, { [key: string]: string }>>(true);
}

// 字段值为 undefined 时类型保留
{
  const result = toMongooseOutput({
    _id: '1',
    name: 'foo' as string | undefined,
  });
  expectType<TypeEqual<typeof result, { id: string; name: string | undefined }>>(true);
}

// 可选字段保持可选
{
  let data!: { _id: string; name?: string; nested: { bio?: string } };
  const result = toMongooseOutput(data);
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
      { id: string; nested: { amount: string } }
    >
  >(true);
  expectType<
    TypeEqual<
      MongooseOutputValue<{ _id: string; name: string } | null>,
      { id: string; name: string } | null
    >
  >(true);
}

// @ts-expect-error 不能传入多余参数
toMongooseOutput({ name: 'foo' }, true);
