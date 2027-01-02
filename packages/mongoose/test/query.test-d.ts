import { Buffer } from 'node:buffer';
import { mongo, type Connection, type QueryOptions } from 'mongoose';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  toMongooseOutput,
  type MongooseFilter,
  type MongooseProjection,
  type MongooseSort,
  type MongooseUpdate,
  type QueryDocument,
  field,
} from '../src';

declare const conn: Connection;

const User = defineMongooseModel('typed_query_user', {
  schemas: {
    name: field.string(),
    age: field.number().optional(),
    bio: field.string().nullable(),
    role: field.string().default('user'),
    active: field.boolean(),
    owner: field.objectId(),
    amount: field.decimal128(),
    when: field.date(),
    tags: field.array(field.string()),
    scores: field.array(field.number()),
    profile: {
      bio: field.string(),
      city: field.string().optional(),
      geo: { lat: field.number(), lng: field.number() },
    },
    items: field.array({ sku: field.string(), qty: field.number() }),
    extra: {
      anything: field.number().optional(),
      foo: field.object({ bar: field.number().optional() }).optional(),
      nested: field.object({ deep: field.boolean() }).optional(),
      flag: field.boolean().optional(),
    },
  },
  timestamps: true,
});

type Doc = QueryDocument<{
  name: string;
  age?: number | undefined;
  bio: string | null;
  role: string;
  active: boolean;
  owner: mongo.ObjectId;
  amount: mongo.Decimal128;
  when: Date;
  tags: string[];
  scores: number[];
  profile: { bio: string; geo: { lat: number; lng: number } } & {
    city?: string | undefined;
  };
  items: { sku: string; qty: number }[];
  extra: {
    anything?: number | undefined;
    foo?: { bar?: number | undefined } | undefined;
    nested?: { deep: boolean } | undefined;
    flag?: boolean | undefined;
  };
  createdAt: Date;
  updatedAt: Date;
}>;

{
  const filter: MongooseFilter<Doc> = { name: 'neo' };
  void filter;
}

// filter 字段条件必须露出字段本身的类型，不能只停在内部别名
{
  type NameCond = NonNullable<MongooseFilter<Doc>['name']>;
  type AgeCond = NonNullable<MongooseFilter<Doc>['age']>;
  type ActiveCond = NonNullable<MongooseFilter<Doc>['active']>;
  type TagsCond = NonNullable<MongooseFilter<Doc>['tags']>;
  expectType<true>(true as string extends NameCond ? true : false);
  expectType<true>(true as number extends AgeCond ? true : false);
  expectType<true>(true as boolean extends ActiveCond ? true : false);
  expectType<true>(true as string extends TagsCond ? true : false);
  expectType<true>(true as string[] extends TagsCond ? true : false);
  expectType<true>(true as readonly string[] extends TagsCond ? true : false);
  expectType<false>(false as number extends NameCond ? true : false);
  expectType<false>(false as string extends AgeCond ? true : false);
}

// sort / select 也必须露出字段和值类型
{
  type NameSort = NonNullable<MongooseSort<Doc>['name']>;
  type NameSelect = NonNullable<MongooseProjection<Doc>['name']>;
  expectType<true>(true as 1 extends NameSort ? true : false);
  expectType<true>(true as 'asc' extends NameSort ? true : false);
  expectType<true>(true as -1 extends NameSort ? true : false);
  expectType<false>(false as 'up' extends NameSort ? true : false);
  expectType<true>(true as 1 extends NameSelect ? true : false);
  expectType<true>(true as 0 extends NameSelect ? true : false);
  expectType<true>(true as boolean extends NameSelect ? true : false);
  expectType<true>(true as 'descending' extends NameSort ? true : false);
  expectType<true>(true as { $meta: string } extends NameSort ? true : false);
}

// 合法 filter：等值、算子、空值、转换、嵌套、点路径、逻辑组合
{
  User.find();
  User.find({});
  User.find({ name: 'neo' });
  User.find({ age: 18 });
  User.find({ age: { $gte: 18, $lt: 60 } });
  User.find({ bio: null });
  User.find({ bio: { $eq: null } });
  User.find({ role: { $in: ['user', 'admin'] } });
  User.find({ name: { $regex: /neo/, $options: 'i' } });
  User.find({ name: { $regex: '^neo' } });
  User.find({ age: { $mod: [2, 0] } });
  User.find({ active: { $ne: false } });
  User.find({ owner: new mongo.ObjectId() });
  User.find({ owner: '507f1f77bcf86cd799439011' });
  User.find({ owner: { $gt: new mongo.ObjectId() } });
  User.find({ _id: { $gte: '507f1f77bcf86cd799439011' } });
  User.find({ amount: new mongo.Decimal128('1.5') });
  User.find({ amount: '1.5' });
  User.find({ amount: 1.5 });
  User.find({ amount: { $gte: 1 } });
  User.find({ when: new Date() });
  User.find({ when: '2026-01-01' });
  User.find({ when: { $gte: new Date('2026-01-01') } });
  User.find({ tags: 'ts' });
  User.find({ tags: { $eq: 'ts' } });
  User.find({ tags: { $ne: 'ts' } });
  User.find({ tags: ['ts', 'js'] });
  User.find({ tags: { $all: ['ts'], $size: 2 } });
  User.find({ tags: { $regex: /^t/ } });
  User.find({ tags: { $not: /^t/ } });
  User.find({ scores: { $gte: 1 } });
  User.find({ scores: { $not: { $gte: 1 } } });
  User.find({ items: { sku: 'a' } });
  User.find({ items: { sku: 'a', qty: 1 } });
  User.find({ tags: { $elemMatch: { $eq: 'ts' } } });
  User.find({ scores: { $elemMatch: { $gte: 1, $lte: 10 } } });
  User.find({ items: { $elemMatch: { sku: 'a', qty: { $gt: 0 } } } });
  User.find({ profile: { bio: 'hi', city: 'sz' } });
  User.find({ 'profile.bio': 'hi' });
  User.find({ 'profile.city': { $exists: true } });
  User.find({ 'profile.geo.lat': { $gte: 0 } });
  User.find({ 'items.sku': 'a' });
  User.find({ _id: new mongo.ObjectId() });
  User.find({ _id: '507f1f77bcf86cd799439011' });
  User.find({ createdAt: { $gte: new Date() } });
  User.find({ updatedAt: new Date() });
  // @ts-expect-error 固定关闭 versionKey 后不能查 __v
  User.find({ __v: 0 });
  User.find({ name: { $exists: true, $type: 'string' } });
  User.find({ age: { $not: { $gte: 18 } } });
  User.find({
    $and: [{ name: 'neo' }, { age: { $gte: 18 } }],
    $or: [{ role: 'admin' }, { active: true }],
    $nor: [{ bio: null }],
    $comment: 'lookup',
  });
  User.find({ extra: { anything: 1 } });
}

// 非法 filter
{
  // @ts-expect-error 未知字段
  User.find({ nam: 'neo' });
  // @ts-expect-error 未知点路径
  User.find({ 'profile.nope': 'x' });
  // @ts-expect-error 字符串字段不能当数字
  User.find({ name: 1 });
  // @ts-expect-error 数字字段不能当字符串
  User.find({ age: '18' });
  // @ts-expect-error 未知算子
  User.find({ name: { $foo: 1 } });
  // @ts-expect-error 布尔字段不能 $regex
  User.find({ active: { $regex: /x/ } });
  // @ts-expect-error 字符串字段不能 $mod
  User.find({ name: { $mod: [2, 0] } });
  // @ts-expect-error 数组字段不能 $mod
  User.find({ scores: { $mod: [2, 0] } });
  // @ts-expect-error 子文档数组等值未知键
  User.find({ items: { nope: 1 } });
  // @ts-expect-error $in 元素类型错误
  User.find({ age: { $in: ['18'] } });
  // @ts-expect-error 非空字段不能查 null
  User.find({ name: null });
  // @ts-expect-error $and 内未知字段
  User.find({ $and: [{ nam: 'neo' }] });
  // @ts-expect-error 嵌套对象未知键
  User.find({ profile: { nope: 1 } });
  // @ts-expect-error $not 内未知算子
  User.find({ age: { $not: { $gte: 18, $foo: 1 } } });
  // @ts-expect-error 标量数组 $elemMatch 未知算子
  User.find({ tags: { $elemMatch: { $eq: 'ts', $foo: 1 } } });
}

// 其它查询入口
{
  User.findOne({ name: 'neo' });
  User.findById('507f1f77bcf86cd799439011');
  User.findById(new mongo.ObjectId());
  User.countDocuments({ active: true });
  User.exists({ name: 'neo' });
  User.deleteOne({ name: 'neo' });
  User.deleteMany({ role: 'user' });
  User.distinct('name');
  User.distinct('profile.bio', { active: true });
  User.where('name', 'neo');
  User.where({ age: { $gte: 18 } });

  const names = User.distinct('name');
  expectType<TypeEqual<Awaited<typeof names>, string[]>>(true);
  const cities = User.distinct('profile.city');
  expectType<TypeEqual<Awaited<typeof cities>, string[]>>(true);
  const distinctTags = await User.distinct('tags');
  expectType<string[]>(distinctTags);
  const distinctItems = await User.distinct('items');
  expectType<{ sku: string; qty: number }[]>(distinctItems);

  // @ts-expect-error findById 不能传数字
  User.findById(1);
  // @ts-expect-error distinct 未知路径
  User.distinct('nam');
  // @ts-expect-error where 未知路径
  User.where('nam', 'neo');
  // @ts-expect-error count 未知字段
  User.countDocuments({ nam: 'neo' });
}

// Query 链
{
  User.find({ name: 'neo' })
    .where('age', 18)
    .and([{ active: true }])
    .or([{ role: 'admin' }])
    .nor([{ bio: null }])
    .sort({ createdAt: -1, name: 'asc' })
    .sort('name')
    .sort([['age', 1]])
    .select({ name: 1, age: 1 })
    .select('name')
    .select('-_id')
    .lean();

  // @ts-expect-error sort 未知字段
  User.find().sort({ nam: 1 });
  // @ts-expect-error select 未知字段
  User.find().select({ nam: 1 });
  // @ts-expect-error where 链未知字段
  User.find().where('nam', 1);
  // @ts-expect-error and 未知字段
  User.find().and([{ nam: 'neo' }]);
}

// update / replace
{
  const update: MongooseUpdate<Doc> = { $set: { name: 'neo' } };
  void update;

  User.updateOne({ name: 'neo' }, { $set: { age: 18, bio: null } });
  User.updateOne({ _id: new mongo.ObjectId() }, { $unset: { age: 1 } });
  User.updateOne({ name: 'neo' }, { $inc: { age: 1 } });
  User.updateOne({ name: 'neo' }, { $mul: { age: 2 } });
  User.updateOne({ name: 'neo' }, { $min: { age: 1 }, $max: { age: 9 } });
  User.updateOne({ name: 'neo' }, { $min: { owner: new mongo.ObjectId() } });
  User.updateOne({ name: 'neo' }, { $min: { owner: '507f1f77bcf86cd799439011' } });
  User.updateOne({ name: 'neo' }, { $max: { when: '2026-01-01' } });
  User.updateOne({ name: 'neo' }, { $min: { amount: '1.5' } });
  User.updateOne({ name: 'neo' }, { $max: { amount: 1.5 } });
  User.updateOne({ name: 'neo' }, { $inc: { amount: 0.5 } });
  User.updateOne({ name: 'neo' }, { $inc: { amount: '0.25' } });
  User.updateOne({ name: 'neo' }, { $inc: { amount: new mongo.Decimal128('0.5') } });
  User.updateOne({ name: 'neo' }, { $mul: { amount: new mongo.Decimal128('2') } });
  // @ts-expect-error Decimal128 的 $inc 不能用 bigint
  User.updateOne({ name: 'neo' }, { $inc: { amount: 1n } });
  User.updateOne({ name: 'neo' }, { $currentDate: { when: true } });
  User.updateOne({ name: 'neo' }, { $rename: { name: 'bio' } });
  User.updateOne({ name: 'neo' }, { $push: { tags: 'ts' } });
  User.updateOne({ name: 'neo' }, { $push: { tags: { $each: ['ts'], $slice: -3 } } });
  User.updateOne({ name: 'neo' }, { $addToSet: { tags: { $each: ['a', 'b'] } } });
  User.updateOne({ name: 'neo' }, { $pull: { tags: 'ts' } });
  User.updateOne({ name: 'neo' }, { $pull: { tags: { $in: ['ts', 'js'] } } });
  User.updateOne({ name: 'neo' }, { $pull: { scores: { $gte: 1 } } });
  User.updateOne({ name: 'neo' }, { $pullAll: { scores: [1, 2] } });
  User.updateOne({ name: 'neo' }, { $pop: { tags: 1 } });
  User.updateOne({ name: 'neo' }, { $set: { 'profile.city': 'sz' } });
  User.updateOne({ tags: 'ts' }, { $set: { 'tags.$': 'js' } });
  User.updateOne({ name: 'neo' }, { $set: { 'items.$.qty': 2 } });
  User.updateOne({ name: 'neo' }, { $inc: { 'items.$[].qty': 1 } });
  User.updateOne(
    { name: 'neo' },
    { $set: { 'items.$[elem].qty': 3 } },
    { arrayFilters: [{ 'elem.qty': { $gte: 0 } }] },
  );
  User.find().set('items.$.qty', 2);
  User.updateMany({ role: 'user' }, { $set: { active: false } });
  User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 20 } });
  User.findByIdAndUpdate('507f1f77bcf86cd799439011', { $inc: { age: 1 } });
  User.replaceOne(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  );
  User.updateOne({ name: 'neo' }, [{ $set: { age: 1 } }, { $unset: 'bio' }], {
    updatePipeline: true,
  });

  // @ts-expect-error $set 未知字段
  User.updateOne({ name: 'neo' }, { $set: { nam: 'x' } });
  // @ts-expect-error $inc 不能用于字符串
  User.updateOne({ name: 'neo' }, { $inc: { name: 1 } });
  // @ts-expect-error $currentDate 不能用于数字
  User.updateOne({ name: 'neo' }, { $currentDate: { age: true } });
  // @ts-expect-error $push 不能用于非数组
  User.updateOne({ name: 'neo' }, { $push: { name: 'x' } });
  // @ts-expect-error $set 值类型错误
  User.updateOne({ name: 'neo' }, { $set: { age: '18' } });
  // @ts-expect-error 更新条件未知字段
  User.updateOne({ nam: 'neo' }, { $set: { age: 1 } });
}

// pipeline 数组
{
  User.aggregate();
  User.aggregate([{ $match: { name: 'neo' } }]);
  User.aggregate([{ $match: { 'profile.bio': 'hi' } }, { $limit: 10 }, { $skip: 1 }]);
  User.aggregate([{ $sort: { age: -1 } }, { $project: { name: 1, age: 1 } }]);
  User.aggregate([{ $project: { label: '$name', upper: { $toUpper: '$name' } } }]);
  User.aggregate([{ $project: { profile: { bio: 1 } } }]);
  User.aggregate([{ $addFields: { label: '$name', upper: { $toUpper: '$name' } } }]);
  User.aggregate().project({ label: '$name' });
  User.aggregate([{ $unset: 'bio' }]);
  User.aggregate([{ $unset: ['bio', 'age'] }]);
  User.aggregate([{ $sample: { size: 3 } }]);
  User.aggregate([{ $count: 'total' }]);
  User.aggregate([{ $unwind: '$tags' }]);
  User.aggregate([{ $unwind: { path: '$items', preserveNullAndEmptyArrays: true } }]);
  User.aggregate([{ $addFields: { label: '$name' } }]);
  User.aggregate([
    { $group: { _id: '$role', total: { $sum: 1 }, ages: { $push: '$age' } } },
  ]);
  User.aggregate([
    {
      $lookup: {
        from: 'orders',
        as: 'orders',
        localField: 'owner',
        foreignField: 'owner',
      },
    },
  ]);

  const matched = await User.aggregate([{ $match: { name: 'neo' } }]);
  expectType<string>(matched[0]!.name);
  expectType<string | undefined>(matched[0]!.role);

  const projected = await User.aggregate([{ $project: { name: 1, age: 1 } }]);
  expectType<string>(projected[0]!.name);
  expectType<number | undefined>(projected[0]!.age);
  // @ts-expect-error $project 后不应再有未选出的字段
  projected[0]!.role;
  const exprProjected = await User.aggregate([
    { $project: { label: '$name', upper: { $toUpper: '$name' } } },
  ]);
  expectType<string>(exprProjected[0]!.label);
  expectType<string>(exprProjected[0]!.upper);
  // @ts-expect-error 表达式投影后不应再有未选出的字段
  exprProjected[0]!.role;

  const counted = await User.aggregate([{ $count: 'total' }]);
  expectType<number>(counted[0]!.total);

  const grouped = await User.aggregate([
    { $group: { _id: '$role', total: { $sum: 1 } } },
  ]);
  expectType<string | undefined>(grouped[0]!._id);
  expectType<number>(grouped[0]!.total);
  const averaged = await User.aggregate([
    { $group: { _id: '$role', avg: { $avg: '$age' }, min: { $min: '$age' } } },
  ]);
  expectType<number | null>(averaged[0]!.avg);
  expectType<number | null | undefined>(averaged[0]!.min);
  const decimalGrouped = await User.aggregate([
    {
      $group: {
        _id: '$role',
        total: { $sum: '$amount' },
        avg: { $avg: '$amount' },
        n: { $sum: 1 },
      },
    },
  ]);
  expectType<mongo.Decimal128 | 0>(decimalGrouped[0]!.total);
  expectType<mongo.Decimal128 | null>(decimalGrouped[0]!.avg);
  expectType<number>(decimalGrouped[0]!.n);
  const replaced = await User.aggregate([{ $replaceWith: { name: '$name' } }]);
  expectType<string>(replaced[0]!.name);
  const nestedAgg = await User.aggregate([{ $project: { profile: { bio: 1 } } }]);
  expectType<string>(nestedAgg[0]!.profile.bio);
  // @ts-expect-error 嵌套投影后不应再有 city
  nestedAgg[0]!.profile.city;
  const added = await User.aggregate([
    { $addFields: { label: '$name', upper: { $toUpper: '$name' } } },
  ]);
  expectType<string>(added[0]!.label);
  expectType<string>(added[0]!.upper);
  expectType<string>(added[0]!.name);

  const unwound = await User.aggregate([{ $unwind: '$tags' }]);
  expectType<string | undefined>(unwound[0]!.tags);
  const unwoundKeep = await User.aggregate([
    { $unwind: { path: '$tags', preserveNullAndEmptyArrays: true } },
  ]);
  expectType<string | null | undefined>(unwoundKeep[0]!.tags);
  const chainedUnwindKeep = await User.aggregate().unwind({
    path: '$tags',
    preserveNullAndEmptyArrays: true,
  });
  expectType<string | null | undefined>(chainedUnwindKeep[0]!.tags);
  const preserveFlag: boolean = true;
  const unwoundBool = await User.aggregate([
    {
      $unwind: {
        path: '$tags',
        preserveNullAndEmptyArrays: preserveFlag,
        includeArrayIndex: 'tagIndex',
      },
    },
  ]);
  expectType<TypeEqual<(typeof unwoundBool)[0]['tags'], string | null | undefined>>(true);
  expectType<TypeEqual<(typeof unwoundBool)[0]['tagIndex'], number | null>>(true);
  const chainedUnwindBool = await User.aggregate().unwind({
    path: '$tags',
    preserveNullAndEmptyArrays: preserveFlag,
    includeArrayIndex: 'tagIndex',
  });
  expectType<TypeEqual<(typeof chainedUnwindBool)[0]['tags'], string | null | undefined>>(
    true,
  );
  expectType<TypeEqual<(typeof chainedUnwindBool)[0]['tagIndex'], number | null>>(true);
  const NestedUnwind = defineMongooseModel('typed_query_nested_unwind', {
    schemas: {
      profile: {
        tags: field.array(field.string()),
      },
    },
    timestamps: false,
  });
  const nestedUnwound = await NestedUnwind.aggregate([{ $unwind: '$profile.tags' }]);
  expectType<TypeEqual<(typeof nestedUnwound)[0]['profile']['tags'], string | undefined>>(
    true,
  );

  User.aggregate([{ $project: { name: 1 } }, { $match: { name: 'neo' } }]);
  // @ts-expect-error $project 之后不能再按已丢掉的字段匹配
  User.aggregate([{ $project: { name: 1 } }, { $match: { role: 'user' } }]);

  // @ts-expect-error $match 未知字段
  User.aggregate([{ $match: { nam: 'neo' } }]);
  // @ts-expect-error $match 值类型错误
  User.aggregate([{ $match: { age: '18' } }]);
  // @ts-expect-error $project 未知字段
  User.aggregate([{ $project: { nam: 1 } }]);
  // @ts-expect-error $sort 未知字段
  User.aggregate([{ $sort: { nam: 1 } }]);
  // @ts-expect-error $unset 未知字段
  User.aggregate([{ $unset: 'nam' }]);
  // @ts-expect-error $unwind 未知路径
  User.aggregate([{ $unwind: '$nam' }]);
  // @ts-expect-error 未知阶段
  User.aggregate([{ $foo: 1 }]);
}

// pipeline 链
{
  User.aggregate()
    .match({ name: 'neo' })
    .sort({ age: -1 })
    .skip(1)
    .limit(5)
    .project({ name: 1 });
  const stringProjected = await User.aggregate().project('name age');
  expectType<string>(stringProjected[0]!.name);
  // @ts-expect-error 字符串 project 后不应再有 role
  stringProjected[0]!.role;

  // @ts-expect-error 链上 $match 未知字段
  User.aggregate().match({ nam: 'neo' });
  // @ts-expect-error 链上 $project 未知字段
  User.aggregate().project({ nam: 1 });
}

// 逃生口：回到原始 mongoose Model
{
  User.raw.find({ nam: 'neo', $where: 'true' });
  User.raw.aggregate([{ $match: { nam: 'neo' } }]);
  User.raw.updateOne({ nam: 'neo' }, { $set: { nam: 'trinity' } });
  // @ts-expect-error 默认 find 仍拒绝未知字段
  User.find({ nam: 'neo' });
  // @ts-expect-error 已去掉 findLoose
  User.findLoose({ nam: 'neo' });
  // @ts-expect-error 已去掉 aggregateLoose
  User.aggregateLoose([{ $foo: 1 }]);
}

// timestamps 变体；versionKey 固定关闭
{
  const plain = defineMongooseModel('typed_query_plain', {
    schemas: { name: field.string() },
    timestamps: false,
  });
  plain.find({ name: 'neo', _id: new mongo.ObjectId() });
  // @ts-expect-error 关闭 timestamps 后不能查 createdAt
  plain.find({ createdAt: new Date() });
  // @ts-expect-error 不能查 __v
  plain.find({ __v: 0 });

  const custom = defineMongooseModel('typed_query_custom', {
    schemas: { name: field.string() },
    timestamps: { createdAt: 'created_at', updatedAt: false },
  });
  custom.find({ created_at: new Date() });
  custom.aggregate([{ $sort: { created_at: -1 } }]);
  // @ts-expect-error 自定义 timestamps 后默认名不可用
  custom.find({ createdAt: new Date() });
  // @ts-expect-error 不能查 __v
  custom.find({ __v: 0 });
}

// 自定义 _id
{
  const customId = defineMongooseModel('typed_query_custom_id', {
    schemas: { _id: field.string(), name: field.string() },
  });
  customId.find({ _id: 'abc', name: 'neo' });
  customId.findById('abc');
  // @ts-expect-error 自定义 string _id 不能传数字
  customId.find({ _id: 1 });
}

// 空字段表
{
  const empty = defineMongooseModel('typed_query_empty', {
    schemas: {},
  });
  empty.find({});
  empty.find({ _id: new mongo.ObjectId() });
  // @ts-expect-error 空模型不能查未知字段
  empty.find({ name: 'neo' });
}

// 返回值：find / findOne / lean / 投影 / orFail / 写操作
{
  const found = await User.find({ name: 'neo' });
  expectType<string>(found[0]!.name);
  found[0]!.save;

  const leaned = await User.find({ name: 'neo' }).lean();
  expectType<string>(leaned[0]!.name);
  expectType<mongo.ObjectId>(leaned[0]!._id);
  expectType<string | undefined>(leaned[0]!.role);
  expectType<string | null | undefined>(leaned[0]!.bio);
  expectType<string[] | undefined>(leaned[0]!.tags);
  // @ts-expect-error lean 结果没有 Document 方法
  leaned[0]!.save;
  const hydratedRole = await User.find({ name: 'neo' });
  expectType<string>(hydratedRole[0]!.role);
  const noDefaults = await User.find({ name: 'neo' }, null, { defaults: false });
  noDefaults[0]!.save;
  expectType<string | undefined>(noDefaults[0]!.role);
  expectType<string | null | undefined>(noDefaults[0]!.bio);
  expectType<string[] | undefined>(noDefaults[0]!.tags);
  expectType<{ sku: string; qty: number }[]>(noDefaults[0]!.items);
  const defaultsFlag = { defaults: false as boolean };
  const noDefaultsBool = await User.find({ name: 'neo' }, null, defaultsFlag);
  expectType<
    TypeEqual<NonNullable<(typeof noDefaultsBool)[0]>['role'], string | undefined>
  >(true);
  const hydratedBoolDefaults = User.hydrate(
    { name: 'neo', owner: '507f1f77bcf86cd799439011' },
    null,
    defaultsFlag,
  );
  expectType<TypeEqual<typeof hydratedBoolDefaults.role, string | undefined>>(true);
  const optionalDefaults: { defaults?: boolean } = { defaults: false };
  const optionalNoDefaults = await User.find({ name: 'neo' }, null, optionalDefaults);
  expectType<
    TypeEqual<NonNullable<(typeof optionalNoDefaults)[0]>['role'], string | undefined>
  >(true);
  const optionalLean: { lean?: boolean } = { lean: true };
  const optionalLeaned = await User.find({ name: 'neo' }, null, optionalLean);
  expectType<string>(optionalLeaned[0]!.name);
  // @ts-expect-error lean 可能为 true，结果不一定有 Document 方法
  optionalLeaned[0]!.save;
  const queryOpts: QueryOptions = { lean: true };
  const queryOptsFound = await User.find({ name: 'neo' }, null, queryOpts);
  expectType<
    TypeEqual<
      Extract<typeof queryOptsFound, { queryPlanner: unknown }> extends never
        ? false
        : true,
      true
    >
  >(true);
  const optionalExplain: { explain?: boolean } = { explain: true };
  const optionalExplained = await User.find({ name: 'neo' }, null, optionalExplain);
  expectType<
    TypeEqual<
      Extract<typeof optionalExplained, { queryPlanner: unknown }> extends never
        ? false
        : true,
      true
    >
  >(true);
  const keptNoDefaults = await User.find({ name: 'neo' }, null, {
    defaults: false,
  }).select({ name: 1, role: 1 });
  keptNoDefaults[0]!.save;
  expectType<string | undefined>(keptNoDefaults[0]!.role);
  const restoredDefaults = await User.find({ name: 'neo' })
    .setOptions({ defaults: false })
    .setOptions({ defaults: true });
  expectType<string>(restoredDefaults[0]!.role);
  const noDefaultsAfterExplainSelect = await User.find({ name: 'neo' }, null, {
    defaults: false,
  })
    .explain(false)
    .select({ name: 1, role: 1 });
  expectType<
    TypeEqual<(typeof noDefaultsAfterExplainSelect)[0]['role'], string | undefined>
  >(true);
  const noDefaultsAfterExplainLean = await User.find({ name: 'neo' }, null, {
    defaults: false,
  })
    .explain()
    .explain(false)
    .lean(false);
  expectType<
    TypeEqual<(typeof noDefaultsAfterExplainLean)[0]['role'], string | undefined>
  >(true);
  const noDefaultsAfterSetOptionsExplain = await User.find({ name: 'neo' })
    .setOptions({ defaults: false })
    .explain('queryPlanner')
    .explain(false)
    .select({ role: 1 });
  expectType<
    TypeEqual<(typeof noDefaultsAfterSetOptionsExplain)[0]['role'], string | undefined>
  >(true);
  const noDefaultsAfterExplainSlice = await User.find({ name: 'neo' }, null, {
    defaults: false,
  })
    .explain(false)
    .where('tags')
    .slice(1);
  expectType<
    TypeEqual<(typeof noDefaultsAfterExplainSlice)[0]['role'], string | undefined>
  >(true);
  const noDefaultsFindOneAfterExplain = await User.findOne({ name: 'neo' }, null, {
    defaults: false,
  })
    .explain(false)
    .select({ name: 1, role: 1 });
  expectType<
    TypeEqual<
      NonNullable<typeof noDefaultsFindOneAfterExplain>['role'],
      string | undefined
    >
  >(true);

  const projected = await User.find({ name: 'neo' }, { name: 1 });
  expectType<string>(projected[0]!.name);
  expectType<mongo.ObjectId>(projected[0]!._id);
  // @ts-expect-error 投影后不应再有 role
  projected[0]!.role;

  const projectedLean = await User.find({ name: 'neo' }, { name: 1 }, { lean: true });
  expectType<string>(projectedLean[0]!.name);
  // @ts-expect-error lean 投影后不应再有 role
  projectedLean[0]!.role;
  // @ts-expect-error lean 投影结果没有 Document 方法
  projectedLean[0]!.save;

  const selected = await User.find().select({ name: 1, age: 1 });
  expectType<string>(selected[0]!.name);
  // @ts-expect-error select 后不应再有 role
  selected[0]!.role;

  const selectedLean = await User.find().select({ name: 1 }).lean();
  expectType<string>(selectedLean[0]!.name);
  // @ts-expect-error select 后 lean 结果不应再有 role
  selectedLean[0]!.role;

  const excluded = await User.find().select({ role: 0, active: 0 }).lean();
  expectType<string>(excluded[0]!.name);
  // @ts-expect-error 排除投影后不应再有 role
  excluded[0]!.role;

  const one = await User.findOne({ name: 'neo' });
  expectType<TypeEqual<null extends typeof one ? true : false, true>>(true);
  const ensured = await User.findOne({ name: 'neo' }).orFail();
  expectType<string>(ensured.name);

  const byId = await User.findById('507f1f77bcf86cd799439011').lean();
  expectType<TypeEqual<null extends typeof byId ? true : false, true>>(true);

  const counted = await User.countDocuments({ active: true });
  expectType<number>(counted);

  const estimated = await User.estimatedDocumentCount();
  expectType<number>(estimated);
  const estimatedOnQuery = await User.find().estimatedDocumentCount();
  expectType<number>(estimatedOnQuery);
  // @ts-expect-error 查询链 estimatedDocumentCount 之后不能再走松散 where
  User.find().estimatedDocumentCount().where('nam', 'neo');

  const pair = await User.findAndCount({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
  });
  expectType<number>(pair[1]);
  expectType<string>(pair[0][0]!.name);

  const pairLean = await User.findAndCount({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
    lean: true,
  });
  expectType<string>(pairLean[0][0]!.name);
  // @ts-expect-error findAndCount lean 结果没有 Document 方法
  pairLean[0][0]!.save;
  const pairExplainBool = await User.findAndCount({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
    explain: true as boolean,
  });
  expectType<
    TypeEqual<
      Extract<(typeof pairExplainBool)[0], { queryPlanner: unknown }> extends never
        ? false
        : true,
      true
    >
  >(true);

  const exists = await User.exists({ name: 'neo' });
  expectType<mongo.ObjectId | undefined>(exists?._id);
  exists?._id?.toHexString();
  // @ts-expect-error exists 默认 lean，没有 Document 方法
  exists?.save;
  const existsHydrated = await User.exists({ name: 'neo' }, { lean: false });
  existsHydrated?.save;
  const existsExplained = await User.exists({ name: 'neo' }, { explain: true });
  expectType<mongo.Document>(existsExplained.queryPlanner);
  const LeanOffExists = defineMongooseModel('typed_query_exists_lean_off', {
    schemas: { name: field.string() },
    lean: false,
  });
  const existsOffDefault = await LeanOffExists.exists({ name: 'neo' });
  existsOffDefault?._id;
  // @ts-expect-error schema lean:false 时 exists() 仍默认 lean
  existsOffDefault?.save;
  const existsOffOptions = await LeanOffExists.exists({ name: 'neo' }, {});
  existsOffOptions?.save;
  const existsProjected = await User.exists({ name: 'neo' }, { projection: { name: 1 } });
  expectType<string | undefined>(existsProjected?.name);
  existsProjected?._id;
  // @ts-expect-error exists 投影后不应再有未选出的字段
  existsProjected?.role;
  const existsDropId = await User.exists(
    { name: 'neo' },
    { projection: { name: 1, _id: 0 } },
  );
  expectType<string | undefined>(existsDropId?.name);
  // @ts-expect-error exists 排除 _id 后不应再有主键
  existsDropId?._id;
  const existsSelected = await User.exists({ name: 'neo' }, { select: { age: 1 } });
  expectType<number | undefined>(existsSelected?.age);
  existsSelected?._id;

  const updated = await User.updateOne({ name: 'neo' }, { $set: { age: 1 } });
  expectType<number>(updated.matchedCount);
  expectType<number>(updated.modifiedCount);

  const deleted = await User.deleteOne({ name: 'neo' });
  expectType<number>(deleted.deletedCount);

  const distinctAges = await User.distinct('age');
  expectType<number[]>(distinctAges);
}

// Query 比较 / 数组 / 更新链
{
  User.find()
    .where('age', { $gte: 18 })
    .equals(18)
    .gt('age', 18)
    .gt('owner', '507f1f77bcf86cd799439011')
    .gte('when', '2026-01-01')
    .ne('amount', '1.5')
    .in('owner', ['507f1f77bcf86cd799439011'])
    .elemMatch('tags', { $eq: 'ts' })
    .elemMatch('scores', { $gte: 1 })
    .gte('age', 18)
    .lt('age', 60)
    .lte('age', 60)
    .ne('role', 'admin')
    .in('role', ['user', 'admin'])
    .nin('role', ['banned'])
    .all('tags', ['ts'])
    .elemMatch('items', { sku: 'a', qty: { $gt: 0 } })
    .exists('bio', true)
    .regex('name', /neo/)
    .size('tags', 2)
    .mod('age', [2, 0])
    .merge({ active: true })
    .slice('tags', 3)
    .sort({ name: 1 });

  User.find().where('age').gte(18).lt(60).in([18, 21]).ne(0);
  User.find().where('name').regex(/^neo/).equals('neo');
  User.find().where('tags').equals('ts');
  User.find().where('tags').all(['ts']).size(2).slice(3).elemMatch({ $eq: 'ts' });
  User.find().where('age').mod([2, 0]).mod(2, 0).exists(true);
  const slicedByWhere = await User.find().where('tags').slice(2);
  expectType<string[]>(slicedByWhere[0]!.tags);
  // @ts-expect-error 未先 where(path) 不能单参 gte
  User.find().gte(18);
  // @ts-expect-error where('age') 之后 gte 不能传字符串
  User.find().where('age').gte('18');
  // @ts-expect-error 未先 where(path) 不能 equals
  User.find().equals(18);

  User.find().find({ role: 'user' });
  User.find().findOne({ name: 'neo' });
  User.find({ name: 'neo' }).findOneAndReplace(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  );
  // @ts-expect-error Query.findOneAndReplace 替换文档不完整
  User.find().findOneAndReplace({ name: 'neo' }, { name: 'neo' });
  User.find().countDocuments({ active: true });
  User.find().updateOne({ name: 'neo' }, { $set: { age: 2 } });
  User.find({ name: 'neo' }).updateOne({ $set: { age: 2 } });
  User.find().updateMany({ role: 'user' }, { $inc: { age: 1 } });
  User.find({ role: 'user' }).updateMany({ $inc: { age: 1 } });
  User.find({ name: 'neo' }).findOneAndUpdate({ $set: { age: 3 } });
  User.find({ name: 'neo' }).replaceOne({
    name: 'neo',
    bio: null,
    role: 'user',
    active: true,
    owner: new mongo.ObjectId(),
    amount: new mongo.Decimal128('1'),
    when: new Date(),
    tags: [],
    scores: [],
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
    items: [],
    extra: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  User.updateOne({ $set: { age: 2 } });
  User.replaceOne({
    name: 'neo',
    bio: null,
    role: 'user',
    active: true,
    owner: new mongo.ObjectId(),
    amount: new mongo.Decimal128('1'),
    when: new Date(),
    tags: [],
    scores: [],
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
    items: [],
    extra: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  // @ts-expect-error Model.updateMany 必须同时传 filter 和 update
  User.updateMany({ $inc: { age: 1 } });
  // @ts-expect-error Model.findOneAndUpdate 单参会把 update 当成 filter
  User.findOneAndUpdate({ $set: { age: 3 } });
  User.find().deleteOne({ name: 'neo' });
  User.find().deleteMany({ active: false });
  expectType<string | undefined>(User.find().get('name'));
  const afterSet = User.find().set('name', 'trinity');
  expectType<string | undefined>(afterSet.get('name'));
  User.find().set('age', 18);
  User.find().setUpdate({ $set: { age: 18 } });

  // @ts-expect-error gt 未知路径
  User.find().gt('nam', 1);
  // @ts-expect-error in 元素类型错误
  User.find().in('age', ['18']);
  // @ts-expect-error size 只能用于数组
  User.find().size('name', 1);
  // @ts-expect-error regex 路径必须存在
  User.find().regex('nam', /x/);
  // @ts-expect-error Query.updateOne 未知字段
  User.find().updateOne({ nam: 'neo' }, { $set: { age: 1 } });
}

// 其它模型入口
{
  User.findOneAndReplace(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  );
  User.findByIdAndDelete('507f1f77bcf86cd799439011');
  User.$where(function () {
    return this.active;
  });
  User.bulkWrite([
    {
      insertOne: {
        document: {
          name: 'neo',
          bio: null,
          active: true,
          owner: new mongo.ObjectId(),
          amount: new mongo.Decimal128('1'),
          when: new Date(),
          tags: [] as string[],
          scores: [] as number[],
          profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
          items: [] as { sku: string; qty: number }[],
          extra: {},
        },
      },
    },
    { updateOne: { filter: { name: 'neo' }, update: { $set: { age: 1 } } } },
    { updateOne: { filter: { name: 'neo' }, update: [{ $set: { age: 1 } }] } },
    {
      updateOne: {
        filter: { name: 'neo' },
        update: { $set: { 'items.$[elem].qty': 2 } },
        arrayFilters: [{ 'elem.qty': { $gte: 0 } }],
        collation: { locale: 'en' },
        timestamps: false,
        overwriteImmutable: true,
      },
    },
    {
      insertOne: {
        document: {
          name: 'neo',
          bio: null,
          active: true,
          owner: new mongo.ObjectId(),
          amount: new mongo.Decimal128('1'),
          when: new Date(),
          tags: [] as string[],
          scores: [] as number[],
          profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
          items: [] as { sku: string; qty: number }[],
          extra: {},
        },
        timestamps: false,
      },
    },
    { deleteMany: { filter: { active: false }, collation: { locale: 'en' } } },
  ]);
  User.bulkWrite([{ deleteOne: { filter: { name: 'neo' } } }], {
    timestamps: false,
    skipValidation: true,
  });

  // @ts-expect-error bulkWrite 未知 filter 字段
  User.bulkWrite([{ deleteOne: { filter: { nam: 'neo' } } }]);
  // @ts-expect-error findAndCount 必须带 limit
  User.findAndCount({ name: 'neo' }, null, { sort: { name: 1 } });
  // @ts-expect-error findAndCount 必须带 sort
  User.findAndCount({ name: 'neo' }, null, { limit: 10 });
  // @ts-expect-error findAndCount 拒绝未知排序字段
  User.findAndCount({ name: 'neo' }, null, { limit: 10, sort: { nam: 1 } });
  // @ts-expect-error findAndCount 拒绝空对象排序
  User.findAndCount({ name: 'neo' }, null, { limit: 10, sort: {} });
  // @ts-expect-error findAndCount 拒绝空数组排序
  User.findAndCount({ name: 'neo' }, null, { limit: 10, sort: [] });
  // @ts-expect-error findAndCount 拒绝 sort: null
  User.findAndCount({ name: 'neo' }, null, { limit: 10, sort: null });
  // @ts-expect-error 查询链 findAndCount 必须先 sort 和 limit
  User.find().findAndCount();
  // @ts-expect-error 查询链 findAndCount 必须先 limit
  User.find().sort({ name: 1 }).findAndCount();
  // @ts-expect-error 空对象 sort 不算已排序
  User.find().sort({}).limit(10).findAndCount();
  // @ts-expect-error 无参 sort() 会写成空排序
  User.find().sort().limit(10).findAndCount();
  // @ts-expect-error sort: undefined 会写成空排序
  User.find({ name: 'neo' }, null, { sort: undefined, limit: 10 }).findAndCount();
  // @ts-expect-error setOptions 清掉 limit 后不能 findAndCount
  User.find().sort({ name: 1 }).limit(10).setOptions({ limit: undefined }).findAndCount();
  // @ts-expect-error 空数组 sort 不算已排序
  User.find().sort([]).limit(10).findAndCount();
  // @ts-expect-error sort(null) 不算已排序
  User.find().sort(null).limit(10).findAndCount();
  const chainedCount = await User.find().sort({ name: 1 }).limit(10).findAndCount();
  expectType<string>(chainedCount[0][0]!.name);
  const oneCount = await User.findOne({ name: 'neo' })
    .sort({ name: 1 })
    .limit(10)
    .findAndCount();
  expectType<string>(oneCount[0][0]!.name);
  const fromOptionsSort = await User.find({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
  }).findAndCount();
  expectType<string>(fromOptionsSort[0][0]!.name);
  // @ts-expect-error find options.sort 拒绝未知字段
  User.find({ name: 'neo' }, null, { sort: { nam: 1 } });
  // @ts-expect-error find options.sort 拒绝未知字符串字段
  User.find({ name: 'neo' }, null, { sort: 'nam' });
  const optionProjected = await User.find({ name: 'neo' }, null, {
    projection: { name: 1 },
  });
  expectType<string>(optionProjected[0]!.name);
  // @ts-expect-error options.projection 后不应再有 role
  optionProjected[0]!.role;
  const overriddenProjection = await User.find(
    { name: 'neo' },
    { name: 1 },
    { projection: { age: 1 } },
  );
  expectType<number | undefined>(overriddenProjection[0]!.age);
  // @ts-expect-error options.projection 覆盖投影参数后不应再有 name
  overriddenProjection[0]!.name;
  const clearedProjection = await User.find(
    { name: 'neo' },
    { name: 1 },
    {
      projection: null,
    },
  );
  expectType<string>(clearedProjection[0]!.role);
  const resetProjection = await User.find()
    .select({ name: 1 })
    .setOptions({ projection: { age: 1 } });
  expectType<number | undefined>(resetProjection[0]!.age);
  // @ts-expect-error setOptions projection 重置后不应再保留先前的 name 收窄
  resetProjection[0]!.role;
  const clearedBySetOptions = await User.find()
    .select({ name: 1 })
    .setOptions({ projection: null });
  expectType<string>(clearedBySetOptions[0]!.role);
  const clearedUndefinedProjection = await User.find(
    { name: 'neo' },
    { name: 1 },
    { projection: undefined },
  );
  expectType<string>(clearedUndefinedProjection[0]!.role);
  const selectedBySetOptions = await User.find().setOptions({ select: { name: 1 } });
  expectType<string>(selectedBySetOptions[0]!.name);
  // @ts-expect-error setOptions select 后不应再有 role
  selectedBySetOptions[0]!.role;
  const keptSelectedDelete = await User.find()
    .select({ name: 1 })
    .findOneAndDelete({ name: 'neo' });
  expectType<string | undefined>(keptSelectedDelete?.name);
  // @ts-expect-error 查询链已 select 后再 findOneAndDelete 不应回到完整文档
  keptSelectedDelete?.role;
  const keptSelectedUpdate = await User.find()
    .select({ name: 1 })
    .findOneAndUpdate({ name: 'neo' }, { $set: { age: 21 } });
  expectType<string | undefined>(keptSelectedUpdate?.name);
  // @ts-expect-error 查询链已 select 后再 findOneAndUpdate 不应回到完整文档
  keptSelectedUpdate?.role;
  const mergedUpdateProjection = await User.find()
    .select({ name: 1, age: 1 })
    .findOneAndUpdate(
      { name: 'neo' },
      { $set: { age: 21 } },
      { projection: { age: 1 }, returnDocument: 'after' },
    );
  expectType<string | undefined>(mergedUpdateProjection?.name);
  expectType<number | undefined>(mergedUpdateProjection?.age);
  // @ts-expect-error findOneAndUpdate 的 projection 会与已有 select 合并，不应带回 role
  mergedUpdateProjection?.role;
  const mergedUpdateFields = await User.find()
    .select({ name: 1, age: 1 })
    .findOneAndUpdate(
      { name: 'neo' },
      { $set: { age: 21 } },
      { fields: { age: 1 }, returnDocument: 'after' },
    );
  expectType<string | undefined>(mergedUpdateFields?.name);
  expectType<number | undefined>(mergedUpdateFields?.age);
  const chainedMergedUpdate = User.find()
    .select({ name: 1, age: 1 })
    .findOneAndUpdate(
      { name: 'neo' },
      { $set: { age: 21 } },
      { projection: { age: 1 }, returnDocument: 'after' },
    )
    .select({ role: 1 });
  const chainedMergedUpdateDoc = await chainedMergedUpdate;
  expectType<string | undefined>(chainedMergedUpdateDoc?.name);
  expectType<number | undefined>(chainedMergedUpdateDoc?.age);
  expectType<string | undefined>(chainedMergedUpdateDoc?.role);
  const deleteProjectionWins = await User.findOneAndDelete(
    { name: 'neo' },
    { select: { name: 1 }, projection: { age: 1 } },
  );
  expectType<number | undefined>(deleteProjectionWins?.age);
  // @ts-expect-error findOneAndDelete 的 projection 会重置先前的 select
  deleteProjectionWins?.name;
  const fieldsProjected = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { fields: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(fieldsProjected?.name);
  // @ts-expect-error findOneAndUpdate fields 投影后不应再有 role
  fieldsProjected?.role;
  // @ts-expect-error findOneAndUpdate fields 拒绝未知字段
  User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 1 } }, { fields: { nam: 1 } });
  const fieldsWinOverProjection = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { projection: { role: 0 }, fields: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(fieldsWinOverProjection?.name);
  // @ts-expect-error findOneAndUpdate 同时传 fields 时结果只保留 fields 选出的字段
  fieldsWinOverProjection?.age;
  const mergedModelProjectionFields = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { projection: { name: 1, age: 1 }, fields: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(mergedModelProjectionFields?.name);
  expectType<number | undefined>(mergedModelProjectionFields?.age);
  // @ts-expect-error Model findOneAndUpdate 会合并 projection 与 fields，不应带回 role
  mergedModelProjectionFields?.role;
  const byIdFieldsWin = await User.findByIdAndUpdate(
    '507f1f77bcf86cd799439011',
    { $set: { age: 22 } },
    { projection: { role: 0 }, fields: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(byIdFieldsWin?.name);
  // @ts-expect-error findByIdAndUpdate 同时传 fields 时结果只保留 fields 选出的字段
  byIdFieldsWin?.age;
  const selectAfterProjection = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { projection: { name: 1, age: 1 }, select: { age: 0 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(selectAfterProjection?.name);
  // @ts-expect-error findOneAndUpdate 的 select 会继续收窄 projection
  selectAfterProjection?.age;
  const deletedProjected = await User.findOneAndDelete(
    { name: 'neo' },
    { projection: { name: 1 } },
  );
  expectType<string | undefined>(deletedProjected?.name);
  // @ts-expect-error findOneAndDelete 投影后不应再有 role
  deletedProjected?.role;
  const replacedProjected = await User.findOneAndReplace(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    { select: { name: 1 } },
  );
  expectType<string | undefined>(replacedProjected?.name);
  // @ts-expect-error findOneAndReplace select 后不应再有 role
  replacedProjected?.role;
  const oneOptionProjected = await User.findOne({ name: 'neo' }, null, {
    projection: { name: 1 },
  });
  expectType<string | undefined>(oneOptionProjected?.name);
  // @ts-expect-error findOne options.projection 后不应再有 role
  oneOptionProjected?.role;
  const byIdOptionProjected = await User.findById('507f1f77bcf86cd799439011', null, {
    projection: { name: 1 },
  });
  expectType<string | undefined>(byIdOptionProjected?.name);
  // @ts-expect-error findById options.projection 后不应再有 role
  byIdOptionProjected?.role;
  const countedOptionProjected = await User.findAndCount({ name: 'neo' }, null, {
    limit: 5,
    sort: { name: 1 },
    projection: { name: 1 },
  });
  expectType<string>(countedOptionProjected[0][0]!.name);
  // @ts-expect-error findAndCount options.projection 后不应再有 role
  countedOptionProjected[0][0]!.role;
  const setOptionSorted = await User.find()
    .setOptions({ sort: { name: 1 }, limit: 10 })
    .findAndCount();
  expectType<string>(setOptionSorted[0][0]!.name);
  // @ts-expect-error setOptions 未知排序字段
  User.find().setOptions({ sort: { nam: 1 } });
  const queryProjectedUpdate = await User.find().findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { projection: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(queryProjectedUpdate?.name);
  // @ts-expect-error 查询链 findOneAndUpdate 投影后不应再有 role
  queryProjectedUpdate?.role;
  const queryByIdProjected = await User.find().findByIdAndUpdate(
    '507f1f77bcf86cd799439011',
    { $set: { age: 22 } },
    { projection: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(queryByIdProjected?.name);
  // @ts-expect-error 查询链 findByIdAndUpdate 投影后不应再有 role
  queryByIdProjected?.role;
  const mergedExclusion = await User.find()
    .select({ name: 1 })
    .findOneAndUpdate(
      { name: 'neo' },
      { $set: { age: 21 } },
      { projection: { age: 0 }, returnDocument: 'after' },
    );
  expectType<string | undefined>(mergedExclusion?.name);
  // @ts-expect-error 已 select 后再排除投影不应回到完整文档
  mergedExclusion?.role;
  const mergedByIdExclusion = await User.find()
    .select({ name: 1 })
    .findByIdAndUpdate(
      '507f1f77bcf86cd799439011',
      { $set: { age: 22 } },
      { projection: { age: 0 }, returnDocument: 'after' },
    );
  expectType<string | undefined>(mergedByIdExclusion?.name);
  // @ts-expect-error 已 select 后再排除投影不应回到完整文档
  mergedByIdExclusion?.role;
  const queryUpdateLeanMeta = await User.find().findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { projection: { name: 1 }, lean: true, includeResultMetadata: true },
  );
  expectType<string | undefined>(queryUpdateLeanMeta!.value?.name);
  // @ts-expect-error 查询链 findOneAndUpdate 投影且 lean 后没有 Document 方法
  queryUpdateLeanMeta!.value?.save;
  // @ts-expect-error 查询链 findOneAndUpdate 投影且 lean 后不应再有 role
  queryUpdateLeanMeta!.value?.role;
  const queryByIdLeanMeta = await User.find().findByIdAndUpdate(
    '507f1f77bcf86cd799439011',
    { $set: { age: 22 } },
    { projection: { name: 1 }, lean: true, includeResultMetadata: true },
  );
  expectType<string | undefined>(queryByIdLeanMeta!.value?.name);
  // @ts-expect-error 查询链 findByIdAndUpdate 投影且 lean 后没有 Document 方法
  queryByIdLeanMeta!.value?.save;
  // @ts-expect-error find 投影未知字段
  User.find({ name: 'neo' }, { nam: 1 });
}

// 组合：filter 交叉
{
  User.find({
    name: 'neo',
    $and: [{ age: { $gte: 18 } }, { active: true }],
    $or: [{ role: 'admin' }, { 'profile.city': 'sz' }],
  });
  User.find({ bio: { $in: [null, 'hi'] } });
  User.find({
    items: { $elemMatch: { sku: 'a', qty: { $gte: 1, $lte: 9 } } },
    tags: { $all: ['ts'], $elemMatch: { $regex: /^t/ } },
  });

  // @ts-expect-error $or 内未知字段
  User.find({ $or: [{ nam: 'neo' }] });
  // @ts-expect-error $nor 内未知字段
  User.find({ $nor: [{ nam: 'neo' }] });
  // @ts-expect-error 点路径类型错误
  User.find({ 'profile.geo.lat': 'x' });
  // @ts-expect-error $elemMatch 未知键
  User.find({ items: { $elemMatch: { nope: 1 } } });
  // @ts-expect-error $elemMatch 混入未知键
  User.find({ items: { $elemMatch: { sku: 'a', nope: 1 } } });
  // @ts-expect-error where 条件未知算子
  User.find().where('age', { $gte: 18, $foo: 1 });
  // @ts-expect-error elemMatch 未知算子
  User.find().elemMatch('tags', { $eq: 'ts', $foo: 1 });
  // @ts-expect-error $and 与普通字段同时出现时，普通字段仍要合法
  User.find({ nam: 'neo', $and: [{ active: true }] });
}

// 组合：findOne / findById / findAndCount + 投影 + lean + orFail
{
  const oneProjected = await User.findOne({ name: 'neo' }, { name: 1, age: 1 });
  expectType<string | undefined>(oneProjected?.name);
  // @ts-expect-error findOne 投影后不应再有 role
  oneProjected?.role;

  const oneProjectedLean = await User.findOne(
    { name: 'neo' },
    { name: 1 },
    { lean: true },
  );
  expectType<string | undefined>(oneProjectedLean?.name);
  // @ts-expect-error findOne lean 投影后不应再有 role
  oneProjectedLean?.role;
  // @ts-expect-error findOne lean 投影结果没有 Document 方法
  oneProjectedLean?.save;

  const oneChain = await User.findOne({ name: 'neo' })
    .select({ name: 1 })
    .lean()
    .orFail();
  expectType<string>(oneChain.name);
  // @ts-expect-error findOne 链投影后不应再有 role
  oneChain.role;

  const byIdProjected = await User.findById('507f1f77bcf86cd799439011', { name: 1 });
  expectType<string | undefined>(byIdProjected?.name);
  // @ts-expect-error findById 投影后不应再有 role
  byIdProjected?.role;

  const byIdLean = await User.findById(new mongo.ObjectId(), { name: 1 }, { lean: true });
  expectType<string | undefined>(byIdLean?.name);
  // @ts-expect-error findById lean 结果没有 Document 方法
  byIdLean?.save;

  const countedProjected = await User.findAndCount(
    { name: 'neo' },
    { name: 1 },
    { limit: 5, sort: { name: 1 } },
  );
  expectType<string>(countedProjected[0][0]!.name);
  // @ts-expect-error findAndCount 投影后不应再有 role
  countedProjected[0][0]!.role;

  // @ts-expect-error findOne 投影未知字段
  User.findOne({ name: 'neo' }, { nam: 1 });
  // @ts-expect-error findById 投影未知字段
  User.findById('507f1f77bcf86cd799439011', { nam: 1 });
}

// 组合：写操作返回值
{
  const oneUpdated = await User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 21 } });
  expectType<TypeEqual<null extends typeof oneUpdated ? true : false, true>>(true);
  expectType<string | undefined>(oneUpdated?.name);

  const oneDeleted = await User.findOneAndDelete({ name: 'neo' });
  expectType<TypeEqual<null extends typeof oneDeleted ? true : false, true>>(true);

  const byIdUpdated = await User.findByIdAndUpdate('507f1f77bcf86cd799439011', {
    $inc: { age: 1 },
  });
  expectType<TypeEqual<null extends typeof byIdUpdated ? true : false, true>>(true);

  const byIdDeleted = await User.findByIdAndDelete('507f1f77bcf86cd799439011');
  expectType<TypeEqual<null extends typeof byIdDeleted ? true : false, true>>(true);

  const replaced = await User.replaceOne(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  );
  expectType<number>(replaced.matchedCount);

  const updatedMany = await User.updateMany(
    { role: 'user' },
    { $set: { active: false } },
  );
  expectType<number>(updatedMany.modifiedCount);

  const deletedMany = await User.deleteMany({ active: false });
  expectType<number>(deletedMany.deletedCount);

  const bulk = await User.bulkWrite([
    {
      updateMany: { filter: { role: 'user' }, update: { $set: { active: true } } },
    },
    {
      replaceOne: {
        filter: { name: 'neo' },
        replacement: {
          name: 'neo',
          bio: null,
          role: 'user',
          active: true,
          owner: new mongo.ObjectId(),
          amount: new mongo.Decimal128('1'),
          when: new Date(),
          tags: [],
          scores: [],
          profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
          items: [],
          extra: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    },
  ]);
  expectType<number>(bulk.modifiedCount);

  // @ts-expect-error findOneAndUpdate 返回值可能为 null，不能直接读 name
  oneUpdated.name;
}

// 组合：Query 链交叉
{
  const chained = await User.find({ active: true })
    .where('age', { $gte: 18 })
    .sort({ createdAt: -1 })
    .select({ name: 1, age: 1 })
    .lean();
  expectType<string>(chained[0]!.name);
  expectType<number | undefined>(chained[0]!.age);
  // @ts-expect-error 链上 select 后不应再有 role
  chained[0]!.role;

  const afterSelect = User.find().select({ name: 1, role: 1 });
  afterSelect.sort({ name: 1 });
  afterSelect.where('name', 'neo');
  // select 的 sort/where 目前仍按完整文档路径检查，不按已选出字段收窄

  const backToDoc = await User.find({ name: 'neo' }).lean().lean(false);
  backToDoc[0]!.save;
  expectType<string>(backToDoc[0]!.role);
  const selectedHydrated = await User.find().select({ name: 1 }).lean().lean(false);
  expectType<string>(selectedHydrated[0]!.name);
  selectedHydrated[0]!.save;
  // @ts-expect-error lean(false) 后仍保持先前的 select
  selectedHydrated[0]!.role;
  const selectedBySetOptions = await User.find()
    .select({ name: 1 })
    .lean()
    .setOptions({ lean: false });
  expectType<string>(selectedBySetOptions[0]!.name);
  selectedBySetOptions[0]!.save;
  // @ts-expect-error setOptions lean:false 后仍保持先前的 select
  selectedBySetOptions[0]!.role;
  const oneBackToDoc = await User.findOne({ name: 'neo' })
    .select({ name: 1 })
    .lean()
    .lean(false);
  oneBackToDoc?.save;
  expectType<string | undefined>(oneBackToDoc?.name);
  // @ts-expect-error findOne lean(false) 后仍保持先前的 select
  oneBackToDoc?.role;
  // @ts-expect-error findOne lean(false) 后仍可能为 null
  oneBackToDoc.name;

  const keptChain = await User.find().select({ name: 1 }).lean().find();
  expectType<string>(keptChain[0]!.name);
  // @ts-expect-error 查询链 find() 后仍保持 lean，没有 Document 方法
  keptChain[0]!.save;
  // @ts-expect-error 查询链 find() 后仍保持先前的 select
  keptChain[0]!.role;
  const keptOne = await User.findOne({ name: 'neo' })
    .select({ name: 1 })
    .lean()
    .findOne();
  expectType<string | undefined>(keptOne?.name);
  // @ts-expect-error 查询链 findOne() 后仍保持 lean
  keptOne?.save;
  const keptById = await User.findById('507f1f77bcf86cd799439011')
    .select({ name: 1 })
    .lean()
    .findById('507f1f77bcf86cd799439011');
  expectType<string | undefined>(keptById?.name);
  // @ts-expect-error 查询链 findById() 后仍保持先前的 select
  keptById?.role;

  const leanOptionObject = await User.find({ name: 'neo' }, null, {
    lean: { virtuals: true },
  });
  expectType<string>(leanOptionObject[0]!.name);
  // @ts-expect-error lean 选项对象返回普通对象，没有 Document 方法
  leanOptionObject[0]!.save;
  const leanOneOptionObject = await User.findOne({ name: 'neo' }, null, {
    lean: { getters: true },
  });
  // @ts-expect-error findOne lean 选项对象没有 Document 方法
  leanOneOptionObject?.save;

  const updatedLean = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { lean: true },
  );
  expectType<string | undefined>(updatedLean?.name);
  // @ts-expect-error findOneAndUpdate lean 后没有 Document 方法
  updatedLean?.save;
  const updatedLeanObject = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { lean: { virtuals: true } },
  );
  // @ts-expect-error findOneAndUpdate lean 选项对象没有 Document 方法
  updatedLeanObject?.save;
  const deletedLean = await User.findOneAndDelete({ name: 'neo' }, { lean: true });
  // @ts-expect-error findOneAndDelete lean 后没有 Document 方法
  deletedLean?.save;
  const replacedLean = await User.findOneAndReplace(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    { includeResultMetadata: true, lean: true },
  );
  // @ts-expect-error findOneAndReplace lean 后没有 Document 方法
  replacedLean.value?.save;

  const filter = User.find({ name: 'neo' }).getFilter();
  expectType<MongooseFilter<Doc>>(filter);
  User.find().setQuery({ role: 'admin' });
  User.find().projection();
  const transformed = User.find().transform((docs) => docs.length);
  expectType<Promise<number>>(transformed.exec());
  const transformedQuery = User.find().transform((docs) => docs);
  // @ts-expect-error transform 之后不能再走松散 where
  transformedQuery.where('nam', 'neo');
  User.find().mongooseOptions();
  // @ts-expect-error 严格入口不暴露会改写 Query 的 projection setter
  User.find().projection({ name: 1 });
  // @ts-expect-error 严格入口不暴露会改写 Query 的 mongooseOptions setter
  User.find().mongooseOptions({ lean: true });

  // @ts-expect-error setQuery 未知字段
  User.find().setQuery({ nam: 'neo' });
}

// 组合：pipeline 交叉
{
  const unwoundMatched = await User.aggregate([
    { $unwind: '$tags' },
    { $match: { tags: 'ts' } },
    { $group: { _id: '$tags', total: { $sum: 1 } } },
  ]);
  expectType<string | undefined>(unwoundMatched[0]!._id);
  expectType<number>(unwoundMatched[0]!.total);

  const groupedSorted = await User.aggregate([
    { $group: { _id: '$role', total: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $project: { total: 1 } },
  ]);
  expectType<number>(groupedSorted[0]!.total);

  const looked = await User.aggregate([
    {
      $lookup: {
        from: 'orders',
        as: 'orders',
        localField: 'owner',
        foreignField: 'owner',
      },
    },
  ]);
  expectType<unknown[]>(looked[0]!.orders);
  expectType<string>(looked[0]!.name);

  const chainProjected = await User.aggregate()
    .match({ active: true })
    .project({ name: 1, age: 1 });
  expectType<string>(chainProjected[0]!.name);
  // @ts-expect-error 链上 project 后不应再有 role
  chainProjected[0]!.role;

  User.aggregate([
    { $group: { _id: '$role', total: { $sum: 1 } } },
    // @ts-expect-error $group 之后不能再按原文档字段排序
    { $sort: { name: 1 } },
  ]);
  User.aggregate([
    // @ts-expect-error $unwind 未知路径
    { $unwind: '$nam' },
    { $match: { name: 'neo' } },
  ]);
}

// 组合：模型变体出现在 select / sort / lean 返回值
{
  const custom = defineMongooseModel('typed_query_custom_combo', {
    schemas: { name: field.string() },
    timestamps: { createdAt: 'created_at', updatedAt: false },
  });
  const rows = await custom.find().select({ name: 1, created_at: 1 }).lean();
  expectType<string>(rows[0]!.name);
  expectType<Date>(rows[0]!.created_at);
  custom.find().sort({ created_at: -1 });
  // @ts-expect-error 自定义 timestamps 后不能 select createdAt
  custom.find().select({ createdAt: 1 });
  // @ts-expect-error 不能 sort __v
  custom.find().sort({ __v: 1 });

  const plain = defineMongooseModel('typed_query_plain_combo', {
    schemas: { name: field.string() },
    timestamps: false,
  });
  const plainRows = await plain.find().lean();
  expectType<string>(plainRows[0]!.name);
  // @ts-expect-error 关闭 timestamps 后返回值没有 createdAt
  plainRows[0]!.createdAt;
  // @ts-expect-error 返回值没有 __v
  plainRows[0]!.__v;
}

// 扩展字段：literal / enum / int / bigint / buffer / 字符串子类
{
  const Extended = defineMongooseModel('typed_query_extended', {
    schemas: {
      email: field.string().shape('email'),
      count: field.int(),
      status: field.string().enum(['on', 'off']),
      role: field.literal('admin'),
      payload: field.buffer(),
      big: field.bigint(),
      tags: field.array(field.literal('admin')),
      pair: field.tuple([field.string(), field.number()]),
      value: field.anyOf([field.string(), field.number()]),
      amount: field.decimal128(),
    },
  });

  Extended.find({ email: 'a@example.com' });
  Extended.find({ email: { $regex: /@example\.com$/ } });
  Extended.find({ count: 1 });
  Extended.find({ count: { $gte: 1, $mod: [2, 0] } });
  Extended.find({ status: 'on' });
  Extended.find({ status: { $in: ['on', 'off'] } });
  Extended.find({ role: 'admin' });
  Extended.find({ payload: Buffer.from('a') });
  Extended.find({ payload: 'YQ==' });
  Extended.find({ big: 1n });
  Extended.find({ big: { $eq: 1n } });
  Extended.find({ big: { $gte: 1n } });
  Extended.find({ tags: 'admin' });
  Extended.find({ pair: ['neo', 18] });
  Extended.find({ value: 'ok' });
  Extended.find({ value: 1 });
  Extended.find({ amount: new mongo.Decimal128('1.5') });
  Extended.find({ amount: '1.5' });
  Extended.find({ amount: { $gte: new mongo.Decimal128('1') } });
  Extended.updateOne({ role: 'admin' }, { $push: { pair: 'x' } });
  Extended.updateOne({ role: 'admin' }, { $inc: { count: 1 } });
  Extended.updateOne({ role: 'admin' }, { $inc: { big: 1 } });
  Extended.updateOne({ role: 'admin' }, { $inc: { big: 1n } });
  Extended.updateOne({ role: 'admin' }, { $inc: { amount: '0.25' } });
  Extended.updateOne(
    { role: 'admin' },
    { $inc: { amount: new mongo.Decimal128('0.5') } },
  );
  Extended.updateOne(
    { role: 'admin' },
    { $set: { status: 'off', payload: Buffer.from('b') } },
  );
  Extended.find().select({ email: 1, role: 1, payload: 1 });
  Extended.find().sort({ count: -1, big: 1 });

  const rows = await Extended.find({ status: 'on' }).lean();
  expectType<'admin'>(rows[0]!.role);
  expectType<'on' | 'off'>(rows[0]!.status);
  expectType<mongo.Binary>(rows[0]!.payload);
  expectType<number | mongo.Long>(rows[0]!.big);
  const hydratedRows = await Extended.find({ status: 'on' });
  expectType<Buffer>(hydratedRows[0]!.payload);
  expectType<bigint>(hydratedRows[0]!.big);
  const aggregated = await Extended.aggregate([]);
  expectType<mongo.Binary>(aggregated[0]!.payload);
  expectType<number | mongo.Long>(aggregated[0]!.big);

  // @ts-expect-error literal 不能写成其它字符串
  Extended.find({ role: 'user' });
  // @ts-expect-error enum 不能写成未声明取值
  Extended.find({ status: 'maybe' });
  // @ts-expect-error int 字段不能当字符串
  Extended.find({ count: '1' });
  // @ts-expect-error bigint 字段不能当 number
  Extended.find({ big: 1 });
  // @ts-expect-error buffer 不能当嵌套对象过滤
  Extended.find({ payload: { length: 1 } });
  // @ts-expect-error $inc 不能用于 literal
  Extended.updateOne({ role: 'admin' }, { $inc: { role: 1 } });
  // @ts-expect-error $set literal 不能写成其它值
  Extended.updateOne({ role: 'admin' }, { $set: { role: 'user' } });
  // @ts-expect-error 未知扩展字段
  Extended.find({ mail: 'a@example.com' });
}

// Mongo 原生写法：正则、下标路径、$type 数组、$text / $expr、投影修饰
{
  User.find({ name: /neo/ });
  User.find({ name: new mongo.BSONRegExp('neo', 'i') });
  User.find({ name: { $eq: /neo/ } });
  User.find({ name: { $in: [/neo/, 'neo'] } });
  User.find({ name: { $not: /neo/ } });
  User.find({ name: { $regex: new mongo.BSONRegExp('neo', 'i') } });
  User.find({ tags: /ts/ });
  User.find({ tags: { $all: ['ts', /js/] } });
  User.find({ name: { $type: ['string', 'null'] } });
  User.find({ age: { $type: ['int', 'long', 16] } });
  User.find({ 'tags.0': 'ts' });
  User.find({ 'scores.1': { $gte: 2 } });
  User.find({ 'items.0.sku': 'a' });
  User.find({ 'items.0.qty': { $gt: 0 } });
  User.find({ 'extra.foo.bar': 1 });
  User.find({ extra: { foo: { bar: 1 } } });
  User.find({ $text: { $search: 'neo', $caseSensitive: false } });
  User.find({ $expr: { $gt: ['$age', 18] } });
  User.find({ $where: 'this.active' });
  User.find({
    $where: function () {
      return this.active;
    },
  });
  User.find({ $comment: { note: 'lookup' } });
  User.find({ $jsonSchema: { required: ['name'] } });
  User.find({ age: { $bitsAllSet: 1 } });
  User.find({
    items: { $elemMatch: { $or: [{ sku: 'a' }, { qty: 1 }] } },
  });
  User.find({ profile: { $eq: { bio: 'hi', geo: { lat: 1, lng: 2 } } } });
  User.countDocuments({ name: /neo/ });
  User.distinct('tags.0');
  User.where('name', /neo/);
  User.where('scores', { $gte: 1 });
  User.where('items', { sku: 'a' });
  User.find().where('tags.0', 'ts');
  User.aggregate([{ $match: { name: /neo/ } }]);
  User.aggregate([{ $sort: { score: { $meta: 'textScore' } } }]);

  User.find({}, { name: 1, tags: { $slice: 2 } });
  User.find({}, { items: { $elemMatch: { sku: 'a' } } });
  User.find({}, { name: 1, score: { $meta: 'textScore' } });
  User.find({}, { tags: { $slice: [1, 2] } });
  User.find({}, { 'items.$': 1 });
  User.find({}, { profile: { bio: 1 } });
  User.find({}, 'name age');
  User.find({}, '-role -active');
  User.findOne({ name: 'neo' }, 'name');
  User.findById('507f1f77bcf86cd799439011', 'name age');
  User.find().sort('-createdAt name');
  User.find().sort({ $natural: -1 });
  User.find().select(['name', 'age']);
  User.find().select(['-role', '-active']);
  User.find().select('name age');
  User.find().select('name age');

  const byIndex = await User.distinct('tags.0');
  expectType<string[]>(byIndex);

  const stringProjected = await User.find({}, 'name age').lean();
  expectType<string>(stringProjected[0]!.name);
  expectType<number | undefined>(stringProjected[0]!.age);
  // @ts-expect-error 字符串投影后不应再有 role
  stringProjected[0]!.role;

  const excluded = await User.find().select(['-role', '-active']).lean();
  expectType<string>(excluded[0]!.name);
  // @ts-expect-error 排除数组投影后不应再有 role
  excluded[0]!.role;

  const sliced = await User.find({}, { tags: { $slice: 2 } }).lean();
  expectType<string>(sliced[0]!.name);
  expectType<string[] | undefined>(sliced[0]!.tags);

  const mixedSlice = await User.find({}, { name: 1, tags: { $slice: 2 } }).lean();
  expectType<string>(mixedSlice[0]!.name);
  expectType<string[] | undefined>(mixedSlice[0]!.tags);
  // @ts-expect-error 包含投影加 $slice 后不应再有 role
  mixedSlice[0]!.role;

  const meta = await User.find({}, { name: 1, score: { $meta: 'textScore' } }).lean();
  expectType<string>(meta[0]!.name);
  expectType<number>(meta[0]!.score);
  // @ts-expect-error $meta 包含投影后不应再有 role
  meta[0]!.role;

  const nestedProjected = await User.find({}, { profile: { bio: 1 } }).lean();
  expectType<string>(nestedProjected[0]!.profile.bio);
  // @ts-expect-error 嵌套投影后不应再有 role
  nestedProjected[0]!.role;

  // @ts-expect-error 未知数组下标字段
  User.find({ 'items.0.nope': 1 });
  // @ts-expect-error 未知字符串投影字段
  User.find({}, 'nam');
  // @ts-expect-error 未知 select 数组字段
  User.find().select(['nam']);
  // @ts-expect-error 未知排序字符串字段
  User.find().sort('-nam');
  // @ts-expect-error $type 不能写未知别名
  User.find({ name: { $type: ['nope'] } });
  // @ts-expect-error $expr 未知算子
  User.find({ $expr: { $nope: 1 } });
  // @ts-expect-error 投影未知字段
  User.find({}, { nam: 1 });
}

// 新版 / Atlas 查询与聚合阶段
{
  User.find({
    $expr: {
      $encStrStartsWith: { input: '$name', prefix: 'ne' },
    },
  });
  User.find({ $expr: { $toUUID: '$name' } });

  User.aggregate([
    {
      $search: {
        index: 'default',
        text: { query: 'neo', path: 'name' },
      },
    },
  ]);
  User.aggregate([{ $searchMeta: { index: 'default', facet: { operator: {} } } }]);
  User.aggregate([
    {
      $vectorSearch: {
        index: 'vec',
        path: 'name',
        queryVector: [0.1, 0.2],
        numCandidates: 20,
        limit: 5,
        filter: { active: true },
      },
    },
  ]);
  User.aggregate([
    {
      $rankFusion: {
        input: {
          pipelines: {
            text: [{ $match: { name: 'neo' } }, { $sort: { name: 1 } }],
          },
        },
      },
    },
  ]);
  User.aggregate([
    {
      $scoreFusion: {
        input: {
          pipelines: {
            text: [{ $match: { active: true } }],
          },
        },
      },
    },
  ]);
  User.aggregate([
    {
      $rerank: {
        query: { text: 'neo' },
        path: 'bio',
        numDocsToRerank: 10,
        model: 'rerank-3',
      },
    },
  ]);
  User.aggregate([{ $setWindowFields: { sortBy: { age: 1 }, output: { rank: {} } } }]);
  User.aggregate([{ $densify: { field: 'age', range: { step: 1, bounds: 'full' } } }]);
  User.aggregate([{ $fill: { output: { age: { value: 0 } } } }]);
  User.aggregate([{ $unionWith: 'orders' }]);
  User.aggregate([{ $querySettings: {} }]);
  User.aggregate([{ $listSearchIndexes: {} }]);

  const faceted = await User.aggregate([
    {
      $facet: {
        names: [{ $project: { name: 1 } }],
        total: [{ $count: 'n' }],
      },
    },
  ]);
  expectType<string>(faceted[0]!.names[0]!.name);
  expectType<number>(faceted[0]!.total[0]!.n);

  const searched = await User.aggregate().search({
    index: 'default',
    text: { query: 'neo', path: 'name' },
  });
  expectType<string>(searched[0]!.name);

  const fused = await User.aggregate().rankFusion({
    input: { pipelines: { recent: [{ $sort: { createdAt: -1 } }] } },
  });
  expectType<string>(fused[0]!.name);

  User.aggregate().vectorSearch({
    index: 'vec',
    path: 'name',
    queryVector: [0.1],
    limit: 3,
  });
  User.aggregate().rerank({
    query: { text: 'neo' },
    path: 'bio',
    numDocsToRerank: 5,
    model: 'rerank-3',
  });

  const meta = await User.aggregate([{ $searchMeta: { index: 'default' } }]);
  meta[0]!.count;

  User.aggregate([
    // @ts-expect-error $vectorSearch 缺少 limit
    { $vectorSearch: { index: 'vec', path: 'name', queryVector: [0.1] } },
  ]);
  User.aggregate([
    // @ts-expect-error $rerank 缺少 model
    { $rerank: { query: { text: 'neo' }, path: 'bio', numDocsToRerank: 5 } },
  ]);
  User.aggregate([
    {
      $rankFusion: {
        // @ts-expect-error $rankFusion 子 pipeline 未知字段
        input: { pipelines: { bad: [{ $match: { nam: 'neo' } }] } },
      },
    },
  ]);
}

// 返回值、更新算子、链式 API 与 Search 索引
{
  const nestedProjected = await User.find({}, { profile: { bio: 1 } }).lean();
  expectType<string>(nestedProjected[0]!.profile.bio);
  // @ts-expect-error 嵌套投影后不应再有 city
  nestedProjected[0]!.profile.city;

  const dottedProjected = await User.find({}, { 'profile.bio': 1 }).lean();
  expectType<string>(dottedProjected[0]!.profile.bio);
  // @ts-expect-error 点路径投影后不应再有 city
  dottedProjected[0]!.profile.city;

  const searchScore = await User.find(
    {},
    { name: 1, score: { $meta: 'searchScore' } },
  ).lean();
  expectType<number>(searchScore[0]!.score);

  const vectorScore = await User.find(
    {},
    { name: 1, score: { $meta: 'vectorSearchScore' } },
  ).lean();
  expectType<number>(vectorScore[0]!.score);

  const updated = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 18 } },
    { includeResultMetadata: true },
  );
  expectType<0 | 1>(updated!.ok);
  updated!.value?.name;

  const replaced = await User.findOneAndReplace(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    { includeResultMetadata: true },
  );
  expectType<0 | 1>(replaced!.ok);

  const deleted = await User.findByIdAndDelete('507f1f77bcf86cd799439011', {
    includeResultMetadata: true,
  });
  expectType<0 | 1>(deleted!.ok);

  const unwound = await User.aggregate([
    { $unwind: { path: '$items', includeArrayIndex: 'idx' } },
  ]);
  expectType<number>(unwound[0]!.idx);
  expectType<string | undefined>(unwound[0]!.items?.sku);
  const unwoundKeepIdx = await User.aggregate([
    {
      $unwind: {
        path: '$items',
        includeArrayIndex: 'idx',
        preserveNullAndEmptyArrays: true,
      },
    },
  ]);
  expectType<number | null>(unwoundKeepIdx[0]!.idx);

  const collStats = await User.aggregate([{ $collStats: { count: {} } }]);
  expectType<number | undefined>(collStats[0]!.count);
  // @ts-expect-error $collStats 不再返回原文档字段
  expectType<string>(collStats[0]!.role);

  const indexStats = await User.aggregate([{ $indexStats: {} }]);
  expectType<string | undefined>(indexStats[0]!.name);

  const changes = await User.aggregate([{ $changeStream: {} }]);
  expectType<string>(changes[0]!.operationType);
  // @ts-expect-error $changeStream 不再返回原文档字段
  expectType<string>(changes[0]!.role);

  User.updateOne({ age: { $gte: 1 } }, { $bit: { age: { and: 1 } } });
  User.updateOne(
    { name: 'neo' },
    [
      { $set: { age: { $add: ['$age', 1] } } },
      { $project: { name: 1 } },
      { $project: { name: 'neo' } },
      { $replaceWith: { name: 'neo' } },
      { $replaceRoot: { newRoot: '$profile' } },
    ],
    { updatePipeline: true },
  );
  // @ts-expect-error $bit 不能用于字符串
  User.updateOne({ name: 'neo' }, { $bit: { name: { and: 1 } } });

  User.aggregate([{ $addFields: { label: '$name', upper: { $toUpper: '$name' } } }]);
  User.aggregate([
    {
      $lookup: {
        from: 'orders',
        as: 'orders',
        pipeline: [{ $match: { extra: { anything: 1 } } }, { $limit: 1 }],
      },
    },
  ]);
  User.aggregate([
    {
      $bucket: {
        groupBy: '$age',
        boundaries: [0, 18, 65],
        default: 'other',
      },
    },
  ]);
  User.aggregate([
    {
      $setWindowFields: {
        partitionBy: '$role',
        sortBy: { age: 1 },
        output: { rank: { $rank: {} } },
      },
    },
  ]);

  // @ts-expect-error $expr 未知字段路径
  User.find({ $expr: { $eq: ['$nam', 1] } });
  // @ts-expect-error $addFields 未知字段路径
  User.aggregate([{ $addFields: { label: '$nam' } }]);
  User.aggregate([
    {
      $lookup: {
        from: 'orders',
        as: 'orders',
        // @ts-expect-error $lookup 子 pipeline 未知阶段
        pipeline: [{ $foo: 1 }],
      },
    },
  ]);
  // @ts-expect-error $densify 未知字段
  User.aggregate([{ $densify: { field: 'nam', range: { step: 1, bounds: 'full' } } }]);

  User.find({ name: 'neo' }).hint({ name: 1 });
  User.find({ name: 'neo' }).populate('owner');
  User.find({ name: 'neo' }).cursor();
  User.find({ 'profile.geo': { $exists: true } }).near('profile.geo', [1, 2]);
  User.find().within('profile.geo', {
    type: 'Polygon',
    coordinates: [],
  });
  // @ts-expect-error hint 未知字段
  User.find().hint({ nam: 1 });
  // @ts-expect-error populate 未知路径
  User.find().populate('nam');
  // @ts-expect-error near 未知路径
  User.find().near('nam', [1, 2]);

  await User.createSearchIndex({
    name: 'default',
    definition: { mappings: { dynamic: true } },
  });
  await User.createSearchIndexes();
  await User.listSearchIndexes();
  await User.updateSearchIndex('default', { mappings: { dynamic: false } });
  await User.dropSearchIndex('default');
}

const replacement = {
  name: 'neo',
  bio: null,
  role: 'user',
  active: true,
  owner: new mongo.ObjectId(),
  amount: new mongo.Decimal128('1'),
  when: new Date(),
  tags: [] as string[],
  scores: [] as number[],
  profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
  items: [] as { sku: string; qty: number }[],
  extra: {},
  createdAt: new Date(),
  updatedAt: new Date(),
};

// 极限：filter 算子、空对象、深层逻辑、数组下标、表达式
{
  User.find({ name: { $eq: 'neo', $ne: 'x', $nin: ['a'], $exists: false } });
  User.find({ age: { $gt: 1, $lte: 60, $in: [18, 20], $nin: [0] } });
  User.find({ active: { $in: [true, false], $nin: [false] } });
  User.find({
    owner: { $in: [new mongo.ObjectId(), '507f1f77bcf86cd799439011'] },
  });
  User.find({ when: { $in: [new Date(), '2026-01-01', 0] } });
  User.find({ amount: { $gte: '1', $lt: new mongo.Decimal128('9') } });
  User.find({ age: { $bitsAllClear: 1, $bitsAnySet: [1, 2] } });
  User.find({ bio: { $exists: true, $type: 'null' } });
  User.find({ tags: { $nin: ['x'], $elemMatch: { $regex: /^t/ } } });
  User.find({ scores: { $all: [1, 2], $size: 2 } });
  User.find({
    items: {
      $elemMatch: {
        $and: [{ sku: 'a' }, { qty: { $gte: 1 } }],
        $or: [{ sku: 'b' }, { qty: 0 }],
      },
    },
  });
  User.find({ 'items.0': { sku: 'a', qty: 1 } });
  User.find({ 'profile.geo': { lat: 1, lng: 2 } });
  User.find({
    profile: {
      $geoWithin: { $centerSphere: [[0, 0], 1] },
    },
  });
  User.find({
    $and: [
      { $or: [{ name: 'neo' }, { role: 'admin' }] },
      { $nor: [{ active: false }] },
      { age: { $not: { $lt: 18 } } },
    ],
  });
  User.find({
    name: /neo/,
    $expr: {
      $and: [
        { $gte: ['$age', 18] },
        { $regexMatch: { input: '$name', regex: /^n/, options: 'i' } },
      ],
    },
    $text: { $search: 'neo', $language: 'none' },
  });
  User.find({
    $expr: {
      $cond: {
        if: { $gt: ['$age', 18] },
        then: '$name',
        else: 'minor',
      },
    },
  });
  User.find({
    $expr: {
      $eq: [{ $concat: ['$name', '-', { $toString: '$age' }] }, 'neo-18'],
    },
  });
  User.find({
    $expr: {
      $gt: [
        {
          $size: {
            $filter: { input: '$tags', as: 'tag', cond: { $eq: ['$$tag', 'ts'] } },
          },
        },
        0,
      ],
    },
  });
  User.find({ $expr: { $eq: ['$profile.geo.lat', 1] } });
  User.find({ $expr: { $eq: ['$items.0.sku', 'a'] } });
  User.find({ $expr: { $eq: ['$$ROOT.name', 'neo'] } });
  User.find({ $comment: 'only-comment' });
  User.find({ extra: { nested: { deep: true } } });
  User.find({ 'extra.foo.bar': 1 });

  const emptyFind = await User.find({}).lean();
  expectType<string>(emptyFind[0]!.name);

  // @ts-expect-error $nin 元素类型错误
  User.find({ age: { $nin: ['18'] } });
  // @ts-expect-error $gt 不能拿字符串比数字
  User.find({ age: { $gt: '18' } });
  // @ts-expect-error 布尔字段不能 $gt
  User.find({ active: { $gt: true } });
  // @ts-expect-error $exists 必须是布尔
  User.find({ name: { $exists: 1 } });
  // @ts-expect-error $size 必须是数字
  User.find({ tags: { $size: '2' } });
  // @ts-expect-error $all 元素类型错误
  User.find({ scores: { $all: ['1'] } });
  // @ts-expect-error 数组下标后再写未知字段
  User.find({ 'items.0.missing': 1 });
  // @ts-expect-error 深层点路径类型错误
  User.find({ 'profile.geo.lng': '1' });
  // @ts-expect-error $and 空对象以外的未知根算子
  User.find({ $xor: [{ name: 'neo' }] });
  // @ts-expect-error $text 缺少 $search
  User.find({ $text: { $language: 'none' } });
  // @ts-expect-error $expr 深层未知路径
  User.find({ $expr: { $eq: ['$profile.nope', 1] } });
  // @ts-expect-error $expr 数组下标未知字段
  User.find({ $expr: { $eq: ['$items.0.missing', 'a'] } });
  // @ts-expect-error $expr $regexMatch 缺少 regex
  User.find({ $expr: { $regexMatch: { input: '$name' } } });
  // @ts-expect-error $or 里混入未知字段
  User.find({ $or: [{ name: 'neo' }, { nam: 'x' }] });
  // @ts-expect-error $nor 嵌套 $and 未知字段
  User.find({ $nor: [{ $and: [{ nam: 'neo' }] }] });
  // @ts-expect-error $elemMatch 内 $or 未知键
  User.find({ items: { $elemMatch: { $or: [{ nope: 1 }] } } });
  // @ts-expect-error ObjectId 字段不能当数字
  User.find({ owner: 1 });
  // @ts-expect-error Date 字段不能当布尔
  User.find({ when: true });
  // @ts-expect-error Decimal128 字段不能当布尔
  User.find({ amount: true });
}

// 极限：投影 / select / sort 交叉与返回值收窄
{
  const dropId = await User.find({}, { name: 1, _id: 0 }).lean();
  expectType<string>(dropId[0]!.name);
  // @ts-expect-error 显式排除后不应再有 _id
  dropId[0]!._id;
  // @ts-expect-error 包含投影排除 _id 后不应再有 role
  dropId[0]!.role;

  const boolProj = await User.find({}, { name: true, age: true }).lean();
  expectType<string>(boolProj[0]!.name);
  expectType<number | undefined>(boolProj[0]!.age);
  // @ts-expect-error boolean 包含投影后不应再有 role
  boolProj[0]!.role;

  const nestedDeep = await User.find({}, { profile: { geo: { lat: 1 } } }).lean();
  expectType<number>(nestedDeep[0]!.profile.geo.lat);
  // @ts-expect-error 深层嵌套投影后不应再有 lng
  nestedDeep[0]!.profile.geo.lng;
  // @ts-expect-error 深层嵌套投影后不应再有 bio
  nestedDeep[0]!.profile.bio;

  const dottedDeep = await User.find({}, { 'profile.geo.lat': 1 }).lean();
  expectType<number>(dottedDeep[0]!.profile.geo.lat);
  // @ts-expect-error 深层点路径投影后不应再有 lng
  dottedDeep[0]!.profile.geo.lng;

  const mixedMeta = await User.find(
    {},
    {
      name: 1,
      tags: { $slice: [1, 2] },
      items: { $elemMatch: { sku: 'a' } },
      score: { $meta: 'searchScore' },
      details: { $meta: 'scoreDetails' },
    },
  ).lean();
  expectType<string>(mixedMeta[0]!.name);
  expectType<string[] | undefined>(mixedMeta[0]!.tags);
  expectType<number>(mixedMeta[0]!.score);
  expectType<Record<string, unknown>>(mixedMeta[0]!.details);
  // @ts-expect-error 复合投影后不应再有 role
  mixedMeta[0]!.role;

  const positional = await User.find({}, { 'name': 1, 'items.$': 1 }).lean();
  expectType<string>(positional[0]!.name);
  expectType<string>(positional[0]!.items[0]!.sku);
  expectType<number>(positional[0]!.items[0]!.qty);

  const dottedItems = await User.find({}, { 'items.sku': 1 }).lean();
  expectType<string>(dottedItems[0]!.items![0]!.sku);
  // @ts-expect-error 点路径投影后数组元素不应再有 qty
  dottedItems[0]!.items![0]!.qty;
  const selectItems = await User.find().select('items.sku').lean();
  expectType<string>(selectItems[0]!.items![0]!.sku);
  // @ts-expect-error select 点路径后数组元素不应再有 qty
  selectItems[0]!.items![0]!.qty;
  const nestedItems = await User.find({}, { items: { sku: 1 } }).lean();
  expectType<string>(nestedItems[0]!.items![0]!.sku);
  const excludedItems = await User.find({}, { 'items.sku': 0 }).lean();
  expectType<number>(excludedItems[0]!.items![0]!.qty);
  // @ts-expect-error 排除投影后数组元素不应再有 sku
  excludedItems[0]!.items![0]!.sku;

  const plusSelect = await User.find().select('+age name').lean();
  expectType<string>(plusSelect[0]!.name);
  // @ts-expect-error +path 不能单独定义投影，与 name 一起时仍是包含投影
  plusSelect[0]!.role;
  const plusOnly = await User.find().select('+age').lean();
  expectType<string>(plusOnly[0]!.name);
  expectType<string | undefined>(plusOnly[0]!.role);

  const elemMatchOnly = await User.find(
    {},
    { items: { $elemMatch: { sku: 'a' } } },
  ).lean();
  expectType<{ sku: string; qty: number }[] | undefined>(elemMatchOnly[0]!.items);
  // @ts-expect-error 仅 $elemMatch 是包含投影，不应再有 name
  elemMatchOnly[0]!.name;
  const elemMatchExclusive = await User.find(
    {},
    { items: { $elemMatch: { sku: 'a' } }, name: 0 },
  ).lean();
  expectType<string | undefined>(elemMatchExclusive[0]!.role);
  // @ts-expect-error $elemMatch 与排除字段同时出现时按排除投影，不应再有 name
  elemMatchExclusive[0]!.name;

  const excludeWithId = await User.find({}, { role: 0, _id: 1 }).lean();
  expectType<string>(excludeWithId[0]!.name);
  // @ts-expect-error 排除投影里的 _id: 1 不会把结果收成只剩 _id
  excludeWithId[0]!.role;

  const nestedExclude = await User.find({}, { profile: { bio: 0 } }).lean();
  expectType<string>(nestedExclude[0]!.name);
  expectType<string | undefined>(nestedExclude[0]!.profile.city);
  // @ts-expect-error 嵌套排除投影后不应再有 profile.bio
  nestedExclude[0]!.profile.bio;
  const dottedExclude = await User.find({}, { 'profile.bio': 0 }).lean();
  expectType<string>(dottedExclude[0]!.name);
  expectType<string | undefined>(dottedExclude[0]!.profile.city);
  // @ts-expect-error 点路径排除后 profile 仍在，但不应再有 bio
  dottedExclude[0]!.profile.bio;
  const dottedExcludeSelect = await User.find().select('-profile.bio').lean();
  expectType<string | undefined>(dottedExcludeSelect[0]!.profile.city);
  // @ts-expect-error select('-profile.bio') 不应删掉整个 profile
  dottedExcludeSelect[0]!.profile.bio;

  const slicedAfterSelect = await User.find().select({ name: 1 }).slice('tags', 1).lean();
  expectType<string>(slicedAfterSelect[0]!.name);
  expectType<string[] | undefined>(slicedAfterSelect[0]!.tags);
  // @ts-expect-error 包含投影后再 slice 不应带回 role
  slicedAfterSelect[0]!.role;
  const slicedOnly = await User.find().slice('tags', 2).lean();
  expectType<string>(slicedOnly[0]!.name);

  const queryFindOneProjected = await User.find()
    .select({ name: 1, age: 1 })
    .findOne({ name: 'neo' }, { role: 1 });
  expectType<string | undefined>(queryFindOneProjected?.name);
  expectType<number | undefined>(queryFindOneProjected?.age);
  expectType<string | undefined>(queryFindOneProjected?.role);
  const queryFindOneLean = await User.find().findOne(
    { name: 'neo' },
    { name: 1 },
    { lean: true },
  );
  expectType<string | undefined>(queryFindOneLean?.name);
  // @ts-expect-error Query.findOne 投影后不应再有 role
  queryFindOneLean?.role;
  const queryFindByIdProjected = await User.find()
    .select({ name: 1 })
    .findById('507f1f77bcf86cd799439011', { age: 1 });
  expectType<string | undefined>(queryFindByIdProjected?.name);
  expectType<number | undefined>(queryFindByIdProjected?.age);

  const excludeId = await User.find().select('-_id -role').lean();
  expectType<string>(excludeId[0]!.name);
  // @ts-expect-error 字符串排除后不应再有 role
  excludeId[0]!.role;

  User.find().sort({ age: 'ascending', name: 'desc', createdAt: -1 });
  User.find().sort({ score: { $meta: 'textScore' } });
  User.find().sort([
    ['createdAt', -1],
    ['name', 'asc'],
  ]);
  User.find({}, null);
  User.findOne({}, { name: 1, _id: 0 }, { lean: true });

  const chainDrop = await User.find({ active: true })
    .select({ name: 1, profile: { bio: 1 } })
    .sort('-name')
    .lean()
    .orFail();
  expectType<string>(chainDrop[0]!.name);
  expectType<string>(chainDrop[0]!.profile.bio);
  // @ts-expect-error 链上嵌套 select 后不应再有 city
  chainDrop[0]!.profile.city;

  // @ts-expect-error $slice 不能用于非数组
  User.find({}, { name: { $slice: 1 } });
  // @ts-expect-error $elemMatch 投影不能用于非数组
  User.find({}, { name: { $elemMatch: { $eq: 'neo' } } });
  // @ts-expect-error 嵌套投影未知字段
  User.find({}, { profile: { nope: 1 } });
  // @ts-expect-error 嵌套投影混入未知字段
  User.find({}, { profile: { bio: 1, nope: 1 } });
  // @ts-expect-error $slice 混入未知键
  User.find({}, { tags: { $slice: 2, nope: 1 } });
  // @ts-expect-error 投影 $elemMatch 混入未知键
  User.find({}, { items: { $elemMatch: { sku: 'a', nope: 1 } } });
  // @ts-expect-error 深层点路径投影未知字段
  User.find({}, { 'profile.geo.nope': 1 });
  // @ts-expect-error 投影值不能是字符串
  User.find({}, { name: 'yes' });
  // @ts-expect-error select 字符串混入未知字段
  User.find().select('name nam');
  // @ts-expect-error select 数组混入未知字段
  User.find().select(['name', 'nam']);
  // @ts-expect-error sort 非法顺序
  User.find().sort({ age: 'up' });
  // @ts-expect-error sort 元组未知字段
  User.find().sort([['nam', 1]]);
  // @ts-expect-error $natural 只能是 1 或 -1
  User.find().sort({ $natural: 0 });
  // @ts-expect-error findOne 字符串投影未知字段
  User.findOne({ name: 'neo' }, 'nam');
}

// 极限：更新算子、替换文档、pipeline 更新
{
  User.updateOne({ name: 'neo' }, { $setOnInsert: { role: 'user', active: true } });
  User.updateOne({ name: 'neo' }, { $unset: { age: '', bio: true } });
  User.updateOne({ name: 'neo' }, { $currentDate: { when: { $type: 'timestamp' } } });
  User.updateOne({ name: 'neo' }, { $currentDate: { createdAt: true } });
  User.updateOne(
    { name: 'neo' },
    { $push: { tags: { $each: ['a', 'b'], $position: 0, $slice: -5, $sort: 1 } } },
  );
  User.updateOne({ name: 'neo' }, { $push: { items: { sku: 'a', qty: 1 } } });
  User.updateOne(
    { name: 'neo' },
    { $push: { items: { $each: [{ sku: 'b', qty: 2 }], $sort: { qty: 1 } } } },
  );
  User.updateOne({ name: 'neo' }, { $addToSet: { tags: 'ts' } });
  User.updateOne({ name: 'neo' }, { $pull: { items: { qty: { $lt: 1 } } } });
  User.updateOne({ name: 'neo' }, { $pull: { tags: { $regex: /ts/ } } });
  User.updateOne({ name: 'neo' }, { $pull: { items: { $in: [{ sku: 'a', qty: 1 }] } } });
  User.updateOne({ name: 'neo' }, { $pullAll: { tags: ['x', 'y'] } });
  User.updateOne({ name: 'neo' }, { $pop: { tags: -1 } });
  User.updateOne({ age: 1 }, { $bit: { age: { or: 2, xor: 4 } } });
  User.updateOne({ name: 'neo' }, { $min: { age: 1 }, $max: { when: new Date() } });
  User.updateOne({ name: 'neo' }, { $min: { when: '2020-01-01' } });
  User.updateOne({ name: 'neo' }, { $rename: { 'profile.city': 'profile.bio' } });
  User.updateOne({ name: 'neo' }, { $inc: { 'profile.geo.lat': 1 } });
  User.updateOne(
    { name: 'neo' },
    [
      { $set: { age: 1 } },
      { $set: { age: { $add: ['$age', 1] } } },
      { $unset: ['bio', 'age'] },
      { $addFields: { role: 'admin' } },
      { $addFields: { age: { $add: ['$age', 1] } } },
      { $project: { name: 1 } },
      { $project: { name: 'neo' } },
      { $replaceRoot: { newRoot: '$profile' } },
      { $replaceWith: { name: 'neo' } },
      { $replaceWith: '$profile' },
    ],
    { updatePipeline: true },
  );
  User.updateMany({ role: 'user' }, { $set: { extra: { flag: true } } });
  User.findOneAndUpdate({ name: 'neo' }, [{ $set: { age: 2 } }], {
    updatePipeline: true,
  });
  User.updateMany({ role: 'user' }, [{ $set: { age: 1 } }], { updatePipeline: true });
  User.findByIdAndUpdate('507f1f77bcf86cd799439011', [{ $set: { age: 2 } }], {
    updatePipeline: true,
  });
  User.find().updateOne({ name: 'neo' }, [{ $set: { age: 1 } }], {
    updatePipeline: true,
  });
  User.replaceOne({ name: 'neo' }, replacement);
  User.replaceOne({ name: 'neo' }, { ...replacement, _id: new mongo.ObjectId() });

  // @ts-expect-error 空更新没有任何算子
  User.updateOne({ name: 'neo' }, {});
  // @ts-expect-error 普通字段赋值不能当更新文档
  User.updateOne({ name: 'neo' }, { name: 'x' });
  // @ts-expect-error $unset 非法值
  User.updateOne({ name: 'neo' }, { $unset: { age: 0 } });
  // @ts-expect-error $pop 只能是 1 或 -1
  User.updateOne({ name: 'neo' }, { $pop: { tags: 0 } });
  // @ts-expect-error $push 元素类型错误
  User.updateOne({ name: 'neo' }, { $push: { scores: '1' } });
  // @ts-expect-error $push 子文档缺字段类型错误
  User.updateOne({ name: 'neo' }, { $push: { items: { sku: 1, qty: 1 } } });
  // @ts-expect-error $addToSet 元素类型错误
  User.updateOne({ name: 'neo' }, { $addToSet: { tags: 1 } });
  // @ts-expect-error $pullAll 元素类型错误
  User.updateOne({ name: 'neo' }, { $pullAll: { scores: ['1'] } });
  // @ts-expect-error $pull 原始类型数组拒绝错误元素
  User.updateOne({ name: 'neo' }, { $pull: { tags: 1 } });
  // @ts-expect-error $pull 条件拒绝错误元素类型
  User.updateOne({ name: 'neo' }, { $pull: { tags: { $in: [1] } } });
  // @ts-expect-error $pull 比较条件类型错误
  User.updateOne({ name: 'neo' }, { $pull: { scores: { $gte: '1' } } });
  // @ts-expect-error $pull 子文档条件字段类型错误
  User.updateOne({ name: 'neo' }, { $pull: { items: { qty: { $lt: '1' } } } });
  // @ts-expect-error $pull 条件未知算子
  User.updateOne({ name: 'neo' }, { $pull: { tags: { $in: ['ts'], $foo: 1 } } });
  // @ts-expect-error $rename 源路径未知
  User.updateOne({ name: 'neo' }, { $rename: { nam: 'bio' } });
  // @ts-expect-error $rename 目标路径未知
  User.updateOne({ name: 'neo' }, { $rename: { name: 'nam' } });
  // @ts-expect-error $min 不能用于布尔
  User.updateOne({ name: 'neo' }, { $min: { active: true } });
  // @ts-expect-error $currentDate 的 $type 非法
  User.updateOne({ name: 'neo' }, { $currentDate: { when: { $type: 'dateOnly' } } });
  // @ts-expect-error $bit 不能只有空对象以外的非法算子
  User.updateOne({ name: 'neo' }, { $bit: { age: { nand: 1 } } });
  // @ts-expect-error pipeline 更新未知阶段
  User.updateOne({ name: 'neo' }, [{ $match: { name: 'neo' } }], {
    updatePipeline: true,
  });
  // @ts-expect-error pipeline 更新 $set 未知字段
  User.updateOne({ name: 'neo' }, [{ $set: { nam: 'x' } }], { updatePipeline: true });
  // @ts-expect-error pipeline 更新 $replaceRoot 不能写裸路径
  User.updateOne({ name: 'neo' }, [{ $replaceRoot: { newRoot: 'profile' } }], {
    updatePipeline: true,
  });
  // @ts-expect-error pipeline 更新 $replaceWith 不能写裸路径
  User.updateOne({ name: 'neo' }, [{ $replaceWith: 'profile' }], {
    updatePipeline: true,
  });
  // @ts-expect-error pipeline 更新 $project 未知字段
  User.updateOne({ name: 'neo' }, [{ $project: { nam: 1 } }], { updatePipeline: true });
  // @ts-expect-error pipeline 更新 $set 表达式未知路径
  User.updateOne({ name: 'neo' }, [{ $set: { age: { $add: ['$ag', 1] } } }], {
    updatePipeline: true,
  });
  // @ts-expect-error pipeline 更新必须传 updatePipeline
  User.updateOne({ name: 'neo' }, [{ $set: { age: 1 } }]);
  // @ts-expect-error pipeline 更新 updatePipeline 不能为 false
  User.updateOne({ name: 'neo' }, [{ $set: { age: 1 } }], { updatePipeline: false });
  // @ts-expect-error pipeline 更新不能省略 updatePipeline
  User.updateMany({ role: 'user' }, [{ $set: { age: 1 } }]);
  // @ts-expect-error findOneAndUpdate pipeline 必须传 updatePipeline
  User.findOneAndUpdate({ name: 'neo' }, [{ $set: { age: 2 } }]);
  // @ts-expect-error findOneAndUpdate pipeline 即使带 includeResultMetadata 也必须传 updatePipeline
  User.findOneAndUpdate({ name: 'neo' }, [{ $set: { age: 2 } }], {
    includeResultMetadata: true,
  });
  User.findOneAndUpdate({ name: 'neo' }, [{ $set: { age: 2 } }], {
    includeResultMetadata: true,
    updatePipeline: true,
  });
  // @ts-expect-error findByIdAndUpdate pipeline 必须传 updatePipeline
  User.findByIdAndUpdate('507f1f77bcf86cd799439011', [{ $set: { age: 2 } }]);
  // @ts-expect-error Query.updateOne pipeline 必须传 updatePipeline
  User.find().updateOne({ name: 'neo' }, [{ $set: { age: 1 } }]);
  // @ts-expect-error 替换文档缺少必填字段
  User.replaceOne({ name: 'neo' }, { name: 'neo' });
  // @ts-expect-error 替换文档字段类型错误
  User.replaceOne({ name: 'neo' }, { ...replacement, age: '18' });
  // @ts-expect-error 替换文档未知字段
  User.replaceOne({ name: 'neo' }, { ...replacement, extraField: 1 });
  // @ts-expect-error pipeline 更新不能是空数组
  User.updateOne({ name: 'neo' }, [], { updatePipeline: true });
  User.bulkWrite([
    {
      updateOne: {
        filter: { name: 'neo' },
        // @ts-expect-error bulkWrite 更新未知字段
        update: { $set: { nam: 1 } },
      },
    },
  ]);
}

// 极限：pipeline 阶段组合、阶段后形状、非法阶段
{
  const groupedAvg = await User.aggregate([
    {
      $group: {
        _id: { role: '$role', active: '$active' },
        avgAge: { $avg: '$age' },
        minAge: { $min: '$age' },
        maxAge: { $max: '$age' },
        firstName: { $first: '$name' },
        lastName: { $last: '$name' },
        names: { $addToSet: '$name' },
        n: { $count: {} },
      },
    },
  ]);
  expectType<string | undefined>(groupedAvg[0]!._id.role);
  expectType<boolean | undefined>(groupedAvg[0]!._id.active);
  expectType<number | null>(groupedAvg[0]!.avgAge);
  expectType<number | null | undefined>(groupedAvg[0]!.minAge);
  expectType<number | null | undefined>(groupedAvg[0]!.maxAge);
  expectType<string[]>(groupedAvg[0]!.names);
  expectType<number>(groupedAvg[0]!.n);

  const nullGroup = await User.aggregate([{ $group: { _id: null, total: { $sum: 1 } } }]);
  expectType<null>(nullGroup[0]!._id);

  const replaced = await User.aggregate([{ $replaceRoot: { newRoot: '$profile' } }]);
  replaced[0];
  // @ts-expect-error aggregate $replaceRoot 不能写裸路径
  User.aggregate([{ $replaceRoot: { newRoot: 'profile' } }]);
  // @ts-expect-error aggregate $replaceWith 不能写裸路径
  User.aggregate([{ $replaceWith: 'profile' }]);
  User.aggregate([{ $replaceRoot: { newRoot: { bio: '$profile.bio' } } }]);
  User.aggregate([{ $replaceWith: { name: '$name' } }]);
  User.aggregate([{ $sortByCount: { $toLower: '$role' } }]);
  // @ts-expect-error aggregate $replaceRoot 对象表达式未知路径
  User.aggregate([{ $replaceRoot: { newRoot: { bio: '$nam' } } }]);
  // @ts-expect-error aggregate $replaceWith 对象表达式未知路径
  User.aggregate([{ $replaceWith: { name: '$nam' } }]);
  // @ts-expect-error aggregate $sortByCount 不能写字段对象
  User.aggregate([{ $sortByCount: { nam: 1 } }]);
  // @ts-expect-error aggregate $sortByCount 必须带 $
  User.aggregate([{ $sortByCount: 'role' }]);
  User.aggregate().append({ $sortByCount: '$role' });
  // @ts-expect-error append $sortByCount 必须带 $
  User.aggregate().append({ $sortByCount: 'role' });

  const bucketed = await User.aggregate([
    {
      $bucketAuto: {
        groupBy: '$age',
        buckets: 4,
        output: { total: { $sum: 1 } },
      },
    },
  ]);
  bucketed[0]!._id;

  const sortedCount = await User.aggregate([{ $sortByCount: '$role' }]);
  expectType<number>(sortedCount[0]!.count);

  const withFields = await User.aggregate([
    { $addFields: { label: '$name', year: { $toInt: '2026' } } },
    { $set: { flag: true } },
    { $project: { label: 1, flag: 1 } },
  ]);
  withFields[0]!.label;
  // @ts-expect-error $project 后不应再保留未选出的原字段
  withFields[0]!.role;

  const afterUnset = await User.aggregate([{ $unset: ['bio', 'role'] }]);
  expectType<string>(afterUnset[0]!.name);
  // @ts-expect-error $unset 后不应再有 role
  afterUnset[0]!.role;
  const afterNestedUnset = await User.aggregate([{ $unset: 'profile.city' }]);
  expectType<string>(afterNestedUnset[0]!.profile.bio);
  // @ts-expect-error $unset 点路径后不应再有 profile.city
  afterNestedUnset[0]!.profile.city;

  const geo = await User.aggregate([
    {
      $geoNear: {
        near: [0, 0],
        distanceField: 'dist',
        spherical: true,
        query: { active: true },
      },
    },
  ]);
  expectType<number>(geo[0]!.dist);

  const graphed = await User.aggregate([
    {
      $graphLookup: {
        from: 'users',
        startWith: '$owner',
        connectFromField: 'owner',
        connectToField: '_id',
        as: 'mates',
        maxDepth: 2,
      },
    },
  ]);
  expectType<unknown[]>(graphed[0]!.mates);

  const unioned = await User.aggregate([
    { $unionWith: { coll: 'archive', pipeline: [{ $match: { active: true } }] } },
  ]);
  expectType<string>(unioned[0]!.name);

  const searched = await User.aggregate([
    {
      $search: {
        index: 'default',
        compound: {
          must: [{ text: { query: 'neo', path: 'name' } }],
          filter: [{ equals: { path: 'active', value: true } }],
        },
        highlight: { path: ['name', 'bio'] },
      },
    },
    { $limit: 5 },
  ]);
  expectType<string>(searched[0]!.name);

  const vectorText = await User.aggregate([
    {
      $vectorSearch: {
        index: 'vec',
        path: 'name',
        query: { text: 'neo' },
        limit: 3,
      },
    },
  ]);
  expectType<string>(vectorText[0]!.name);

  const filled = await User.aggregate([
    { $fill: { output: { age: { method: 'locf' }, bio: { value: '' } } } },
  ]);
  expectType<number | undefined>(filled[0]!.age);

  const windowed = await User.aggregate([
    {
      $setWindowFields: {
        partitionBy: '$role',
        sortBy: { createdAt: 1 },
        output: { rank: { $denseRank: {}, window: { documents: [-1, 1] } } },
      },
    },
  ]);
  windowed[0]!.rank;

  const plan = await User.aggregate([{ $planCacheStats: {} }]);
  plan[0];
  const queryStats = await User.aggregate([{ $queryStats: {} }]);
  queryStats[0];
  const listed = await User.aggregate([{ $listSearchIndexes: 'default' }]);
  expectType<string | undefined>(listed[0]!.name);

  const chained = await User.aggregate()
    .match({ active: true })
    .unwind('$items')
    .addFields({ sku: '$items.sku' })
    .sort({ 'items.qty': -1 })
    .limit(3);
  expectType<string | undefined>(chained[0]!.items?.sku);
  // @ts-expect-error unwind 后再 sort / limit，items 仍是对象而不是数组
  chained[0]!.items?.[0];

  const projectedSorted = await User.aggregate().project({ name: 1 }).sort({ name: 1 });
  expectType<string>(projectedSorted[0]!.name);
  // @ts-expect-error project 后再 sort 不应回到原文档
  projectedSorted[0]!.items;
  // @ts-expect-error project 丢掉数组后不能再 unwind 该路径
  User.aggregate().project({ name: 1 }).unwind('$items');

  const groupedSorted = await User.aggregate()
    .group({ _id: '$role', total: { $sum: 1 } })
    .sort({ total: -1 });
  expectType<number>(groupedSorted[0]!.total);
  // @ts-expect-error group 之后不应再有原文档字段
  groupedSorted[0]!.name;

  const lookedUp = await User.aggregate().lookup({
    from: 'orders',
    as: 'orders',
    localField: '_id',
  });
  expectType<string>(lookedUp[0]!.name);
  lookedUp[0]!.orders;
  // @ts-expect-error lookup 不应把任意键收成 unknown[]
  lookedUp[0]!.nam;

  const counted = await User.aggregate().count('total');
  expectType<number>(counted[0]!.total);
  // @ts-expect-error count 之后不应再有原文档字段
  counted[0]!.name;

  const nearDocs = await User.aggregate().near({
    near: { type: 'Point', coordinates: [1, 2] },
    distanceField: 'dist',
    spherical: true,
  });
  expectType<number>(nearDocs[0]!.dist);
  expectType<string>(nearDocs[0]!.name);

  User.aggregate().group({ _id: '$role', total: { $sum: 1 } });
  const chainedDecimalGroup = await User.aggregate().group({
    _id: '$role',
    total: { $sum: '$amount' },
    avg: { $avg: '$amount' },
  });
  expectType<mongo.Decimal128 | 0>(chainedDecimalGroup[0]!.total);
  expectType<mongo.Decimal128 | null>(chainedDecimalGroup[0]!.avg);
  User.aggregate().lookup({ from: 'orders', as: 'orders', localField: '_id' });
  User.aggregate().facet({ names: [{ $project: { name: 1 } }] });
  User.aggregate().unionWith('archive');
  User.aggregate().unionWith({
    coll: 'archive',
    pipeline: [{ $match: { name: 'neo' } }, { $project: { name: 1 } }],
  });
  // @ts-expect-error 链上 facet 嵌套 $match 未知字段
  User.aggregate().facet({ bad: [{ $match: { name: 'neo', nam: 'x' } }] });
  // @ts-expect-error 链上 facet 嵌套 $project 未知字段
  User.aggregate().facet({ bad: [{ $project: { nam: 1 } }] });
  // @ts-expect-error 链上 facet 嵌套 $group 不能写裸路径
  User.aggregate().facet({ bad: [{ $group: { _id: '$role', total: '$name' } }] });
  User.aggregate().unionWith({
    coll: 'archive',
    pipeline: [{ $match: { total: 1 } }, { $project: { nam: 1 } }],
  });
  User.aggregate().unionWith({
    coll: 'archive',
    // @ts-expect-error 链上 unionWith 子 pipeline 未知阶段
    pipeline: [{ $foo: 1 }],
  });
  User.aggregate().rankFusion({
    // @ts-expect-error 链上 rankFusion 嵌套 $match 未知字段
    input: { pipelines: { recent: [{ $match: { nam: 'x' } }] } },
  });
  User.aggregate().scoreFusion({
    // @ts-expect-error 链上 scoreFusion 嵌套 $project 未知字段
    input: { pipelines: { recent: [{ $project: { nam: 1 } }] } },
  });
  User.aggregate().sample(2);
  User.aggregate().sortByCount('$role');
  User.aggregate().sortByCount('role');
  User.aggregate().densify({ field: 'age', range: { step: 1, bounds: 'partition' } });
  User.aggregate().fill({ output: { age: { method: 'linear' } } });
  User.aggregate().append({ $skip: 1 }, { $limit: 2 });
  User.aggregate().scoreFusion({
    input: { pipelines: { recent: [{ $sort: { createdAt: -1 } }] } },
  });

  User.aggregate([{ $project: { name: 1 } }, { $addFields: { label: '$name' } }]);
  User.aggregate([
    { $count: 'total' },
    // @ts-expect-error $count 之后不能再按原文档字段匹配
    { $match: { name: 'neo' } },
  ]);
  User.aggregate([
    { $project: { tags: 1 } },
    // @ts-expect-error $project 丢掉数组后不能再 unwind 该路径
    { $unwind: '$items' },
  ]);

  // @ts-expect-error $limit 必须是数字
  User.aggregate([{ $limit: '1' }]);
  // @ts-expect-error $skip 必须是数字
  User.aggregate([{ $skip: '1' }]);
  // @ts-expect-error $sample 缺少 size
  User.aggregate([{ $sample: {} }]);
  // @ts-expect-error $count 必须是字符串
  User.aggregate([{ $count: 1 }]);
  // @ts-expect-error $lookup 缺少 as
  User.aggregate([{ $lookup: { from: 'orders' } }]);
  // @ts-expect-error $bucket 缺少 boundaries
  User.aggregate([{ $bucket: { groupBy: '$age' } }]);
  // @ts-expect-error $bucketAuto 缺少 buckets
  User.aggregate([{ $bucketAuto: { groupBy: '$age' } }]);
  // @ts-expect-error $fill 未知输出字段
  User.aggregate([{ $fill: { output: { nam: { value: 0 } } } }]);
  // @ts-expect-error $setWindowFields 排序未知字段
  User.aggregate([{ $setWindowFields: { sortBy: { nam: 1 }, output: { rank: {} } } }]);
  // @ts-expect-error $facet 子 pipeline 未知字段
  User.aggregate([{ $facet: { bad: [{ $match: { nam: 'neo' } }] } }]);
  User.aggregate([
    {
      $unionWith: { pipeline: [{ $match: { nam: 'neo' } }] },
    },
  ]);
  User.aggregate([
    {
      // @ts-expect-error $unionWith 子 pipeline 未知阶段
      $unionWith: { pipeline: [{ $foo: 1 }] },
    },
  ]);
  User.aggregate([
    {
      $scoreFusion: {
        // @ts-expect-error $scoreFusion 子 pipeline 未知字段
        input: { pipelines: { bad: [{ $match: { nam: 'neo' } }] } },
      },
    },
  ]);
  User.aggregate([
    {
      // @ts-expect-error $vectorSearch 不能同时给 query 和 queryVector
      $vectorSearch: {
        index: 'vec',
        path: 'name',
        queryVector: [0.1],
        query: { text: 'neo' },
        limit: 1,
      },
    },
  ]);
  // @ts-expect-error 链上 unwind 未知路径
  User.aggregate().unwind('$nam');
  // @ts-expect-error 链上 addFields 未知路径
  User.aggregate().addFields({ label: '$nam' });
  // @ts-expect-error 链上 densify 未知字段
  User.aggregate().densify({ field: 'nam', range: { step: 1, bounds: 'full' } });
  // @ts-expect-error 链上 fill 未知字段
  User.aggregate().fill({ output: { nam: { value: 0 } } });
  // @ts-expect-error append 未知阶段
  User.aggregate().append({ $foo: 1 });
  // @ts-expect-error $group 累加器未知路径
  User.aggregate([{ $group: { _id: '$role', total: { $sum: '$nam' } } }]);
  // @ts-expect-error $group 非 _id 字段必须是累加器
  User.aggregate([{ $group: { _id: '$role', total: '$amount' } }]);
  // @ts-expect-error 链上 $group 非 _id 字段必须是累加器
  User.aggregate().group({ _id: '$role', total: '$amount' });
  const bareGroup = { _id: '$role' as const, total: '$amount' as const };
  // @ts-expect-error 变量 $group 也不能写裸路径
  User.aggregate([{ $group: bareGroup }]);
  // @ts-expect-error 变量链上 $group 也不能写裸路径
  User.aggregate().group(bareGroup);
  // @ts-expect-error $group 必须有 _id
  User.aggregate([{ $group: { total: { $sum: 1 } } }]);
  // @ts-expect-error $group _id 未知路径
  User.aggregate([{ $group: { _id: '$nam', total: { $sum: 1 } } }]);
  // @ts-expect-error $group _id 对象未知路径
  User.aggregate([{ $group: { _id: { nam: '$nam' }, total: { $sum: 1 } } }]);
  // @ts-expect-error $avg 未知路径
  User.aggregate([{ $group: { _id: '$role', avg: { $avg: '$nam' } } }]);
  const ageSum = await User.aggregate([
    { $group: { _id: '$role', total: { $sum: '$age' } } },
  ]);
  expectType<number>(ageSum[0]!.total);
  // @ts-expect-error $unwind 路径必须带 $
  User.aggregate([{ $unwind: 'tags' }]);
  // @ts-expect-error $unset 未知字段
  User.aggregate([{ $unset: 'nam' }]);
}

// 极限：Query 链、geo、populate、hint、cursor、orFail
{
  User.find()
    .where('name')
    .equals('neo')
    .where({ age: { $gte: 18 } })
    .and([{ active: true }, { role: 'user' }])
    .or([{ role: 'admin' }, { 'profile.city': 'sz' }])
    .nor([{ bio: null }])
    .hint('name_1')
    .hint({ name: 1, age: -1 })
    .populate(['owner', 'profile.bio'])
    .populate({ path: 'owner', select: 'name', match: { active: true } })
    .near('profile.geo', { type: 'Point', coordinates: [1, 2] })
    .within('profile.geo', [
      [0, 0],
      [1, 1],
    ])
    .box('profile.geo', [0, 0], [1, 1])
    .circle('profile.geo', { center: [0, 0], radius: 1 })
    .polygon('profile.geo', [0, 0], [1, 0], [1, 1])
    .geometry('profile.geo', { type: 'Point', coordinates: [0, 0] })
    .intersects('profile.geo')
    .maxDistance('profile.geo', 10)
    .cursor();

  const q = User.find({ active: true });
  expectType<MongooseFilter<Doc>>(q.getQuery());
  q.set('profile.city', 'sz');
  q.set({ age: 18, active: true });
  q.set({
    owner: '507f1f77bcf86cd799439011',
    amount: '1.5',
    when: '2026-01-01',
  });
  expectType<string | undefined>(q.get('name'));
  expectType<number | undefined>(q.get('age'));
  expectType<mongo.ObjectId | string | undefined>(q.get('owner'));
  expectType<mongo.Decimal128 | string | number | undefined>(q.get('amount'));
  expectType<Date | string | number | undefined>(q.get('when'));
  expectType<string | undefined>(q.get('profile.city'));
  q.getUpdate();

  const one = await User.findOne({ name: 'neo' }).orFail(() => new Error('missing'));
  expectType<string>(one.name);

  const leanedCursor = User.find().lean().cursor();
  leanedCursor;
  const cursorLeanOption = User.find().lean().cursor();
  const cursorLeanDoc = await cursorLeanOption.next();
  // @ts-expect-error lean 后 cursor 产出普通对象，没有 Document 方法
  cursorLeanDoc?.save;
  const cursorProjected = User.find().select({ name: 1 }).cursor();
  const cursorProjectedDoc = await cursorProjected.next();
  expectType<string | undefined>(cursorProjectedDoc?.name);
  // @ts-expect-error select 后 cursor 不应再有 role
  cursorProjectedDoc?.role;
  // @ts-expect-error 严格入口不暴露会改写 Query 的 cursor options
  User.find().cursor({ lean: true });

  User.find().findById('507f1f77bcf86cd799439011');
  User.find().findByIdAndUpdate('507f1f77bcf86cd799439011', { $set: { age: 1 } });
  User.find().findByIdAndDelete(new mongo.ObjectId());
  User.find().replaceOne({ name: 'neo' }, replacement);
  User.find().distinct('profile.geo.lat', { active: true });

  // @ts-expect-error or 未知字段
  User.find().or([{ nam: 'neo' }]);
  // @ts-expect-error nor 未知字段
  User.find().nor([{ nam: 'neo' }]);
  // @ts-expect-error gte 未知路径
  User.find().gte('nam', 1);
  // @ts-expect-error lt 值类型错误
  User.find().lt('age', '18');
  // @ts-expect-error nin 元素类型错误
  User.find().nin('age', ['18']);
  // @ts-expect-error all 只能用于数组
  User.find().all('name', ['neo']);
  // @ts-expect-error elemMatch 只能用于数组
  User.find().elemMatch('name', { $eq: 'neo' });
  // @ts-expect-error exists 未知路径
  User.find().exists('nam', true);
  // @ts-expect-error mod 只能用于数字
  User.find().mod('name', [2, 0]);
  // @ts-expect-error mod 不能用于 Decimal128
  User.find().mod('amount', [2, 0]);
  // @ts-expect-error mod 不能用于 BigInt
  Extended.find().mod('big', [2, 0]);
  // @ts-expect-error slice 只能用于数组
  User.find().slice('name', 1);
  // @ts-expect-error get 未知路径
  User.find().get('nam');
  // @ts-expect-error set 值类型错误
  User.find().set('age', '18');
  // @ts-expect-error set 对象未知字段
  User.find().set({ nam: 'x' });
  // @ts-expect-error set 对象值类型错误
  User.find().set({ age: '18' });
  // @ts-expect-error setUpdate 未知字段
  User.find().setUpdate({ $set: { nam: 'x' } });
  // @ts-expect-error hint 对象值只能是 1 或 -1
  User.find().hint({ name: 2 });
  // @ts-expect-error populate 数组未知路径
  User.find().populate(['owner', 'nam']);
  // @ts-expect-error within 未知路径
  User.find().within('nam', [1, 2]);
  // @ts-expect-error box 未知路径
  User.find().box('nam', [0, 0], [1, 1]);
  // @ts-expect-error circle 未知路径
  User.find().circle('nam', { center: [0, 0], radius: 1 });
  // @ts-expect-error polygon 未知路径
  User.find().polygon('nam', [0, 0], [1, 1]);
  // @ts-expect-error maxDistance 未知路径
  User.find().maxDistance('nam', 1);
  // @ts-expect-error Query.distinct 未知路径
  User.find().distinct('nam');
}

// 极限：写操作返回值交叉、metadata、lean、null
{
  const metaLean = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 18 } },
    { includeResultMetadata: true },
  ).lean();
  expectType<0 | 1>(metaLean!.ok);
  metaLean!.value?.name;
  // @ts-expect-error metadata lean 结果没有 Document 方法
  metaLean!.value?.save;
  const metaHydrated = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 18 } },
    { includeResultMetadata: true },
  )
    .lean()
    .lean(false);
  expectType<0 | 1>(metaHydrated!.ok);
  metaHydrated!.value?.save;
  const metaSelectedHydrated = await User.find()
    .select({ name: 1 })
    .findOneAndUpdate(
      { name: 'neo' },
      { $set: { age: 18 } },
      { includeResultMetadata: true },
    )
    .lean()
    .lean(false);
  expectType<string | undefined>(metaSelectedHydrated!.value?.name);
  metaSelectedHydrated!.value?.save;
  // @ts-expect-error metadata lean(false) 后仍保持先前的 select
  metaSelectedHydrated!.value?.role;

  const noMeta = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 18 } },
    { includeResultMetadata: false },
  );
  expectType<TypeEqual<null extends typeof noMeta ? true : false, true>>(true);
  // @ts-expect-error 未开 metadata 时返回值可能为 null
  noMeta.name;
  const metaBool = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 18 } },
    { includeResultMetadata: true as boolean },
  );
  expectType<TypeEqual<null extends typeof metaBool ? true : false, true>>(true);
  if (metaBool && 'ok' in metaBool) {
    expectType<0 | 1>(metaBool.ok);
  } else {
    metaBool?.save;
  }
  const queryOptsMeta: QueryOptions = { includeResultMetadata: true };
  const metaQueryOpts = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 18 } },
    queryOptsMeta,
  );
  if (metaQueryOpts && 'ok' in metaQueryOpts) {
    expectType<0 | 1>(metaQueryOpts.ok);
  } else {
    metaQueryOpts?.name;
  }

  const deletedMeta = await User.findOneAndDelete(
    { name: 'neo' },
    { includeResultMetadata: true },
  );
  expectType<0 | 1>(deletedMeta!.ok);
  const queryDeletedMeta = await User.find().findOneAndDelete(
    { name: 'neo' },
    { includeResultMetadata: true },
  );
  expectType<0 | 1>(queryDeletedMeta!.ok);
  queryDeletedMeta!.value?.name;
  // @ts-expect-error 查询链 findOneAndDelete metadata 结果不能当文档直接读 name
  queryDeletedMeta!.name;
  const queryByIdDeletedMeta = await User.find().findByIdAndDelete(
    '507f1f77bcf86cd799439011',
    { includeResultMetadata: true },
  );
  expectType<0 | 1>(queryByIdDeletedMeta!.ok);
  // @ts-expect-error 查询链 findByIdAndDelete metadata 结果不能当文档直接读 name
  queryByIdDeletedMeta!.name;

  const byIdMeta = await User.findByIdAndUpdate(
    '507f1f77bcf86cd799439011',
    { $inc: { age: 1 } },
    { includeResultMetadata: true },
  ).lean();
  expectType<0 | 1>(byIdMeta!.ok);

  const replacedMeta = await User.findOneAndReplace({ name: 'neo' }, replacement, {
    includeResultMetadata: true,
    lean: true,
  });
  expectType<0 | 1>(replacedMeta!.ok);

  // @ts-expect-error findOneAndUpdate 更新未知字段
  User.findOneAndUpdate({ name: 'neo' }, { $set: { nam: 'x' } });
  // @ts-expect-error findByIdAndUpdate id 类型错误
  User.findByIdAndUpdate(1, { $set: { age: 1 } });
  // @ts-expect-error findOneAndReplace 替换文档不完整
  User.findOneAndReplace({ name: 'neo' }, { name: 'neo' });
  // @ts-expect-error findOneAndDelete 未知字段
  User.findOneAndDelete({ nam: 'neo' });
}

// 极限：扩展模型、空模型、自定义 _id、timestamps 交叉
{
  const Extended = defineMongooseModel('typed_query_extended_extreme', {
    schemas: {
      email: field.string().shape('email'),
      count: field.int(),
      status: field.string().enum(['on', 'off']),
      role: field.literal('admin'),
      payload: field.buffer(),
      big: field.bigint(),
      tags: field.array(field.literal('admin')),
      pair: field.tuple([field.string(), field.number()]),
      value: field.anyOf([field.string(), field.number()]),
    },
  });

  Extended.find({ status: { $in: ['on', 'off'], $nin: ['off'] } });
  Extended.find({ role: { $eq: 'admin' } });
  Extended.find({ tags: { $all: ['admin'], $elemMatch: { $eq: 'admin' } } });
  Extended.find({ pair: { $eq: ['neo', 18] } });
  Extended.find({ value: { $in: ['ok', 1] } });
  Extended.updateOne({ role: 'admin' }, { $set: { pair: ['neo', 1] } });
  Extended.updateOne({ role: 'admin' }, { $bit: { count: { and: 1 } } });
  Extended.find().select({ pair: 1, value: 1, big: 1 }).sort({ big: 'desc' });

  const tupleRows = await Extended.find({}, { pair: 1, status: 1 }).lean();
  expectType<[string, number] | undefined>(tupleRows[0]!.pair);
  // @ts-expect-error 投影后不应再有 role
  tupleRows[0]!.role;

  // @ts-expect-error tuple 等值必须同时给出两个位置
  Extended.find({ pair: { $eq: ['neo'] } });
  // @ts-expect-error anyOf 不能写成布尔
  Extended.find({ value: true });
  // @ts-expect-error literal 数组不能写入其它值
  Extended.updateOne({ role: 'admin' }, { $push: { tags: 'user' } });
  // @ts-expect-error $bit 不能用于 buffer
  Extended.updateOne({ role: 'admin' }, { $bit: { payload: { and: 1 } } });
  // @ts-expect-error enum $in 不能含未声明值
  Extended.find({ status: { $in: ['maybe'] } });

  const empty = defineMongooseModel('typed_query_empty_extreme', { schemas: {} });
  empty.find({ _id: { $in: [new mongo.ObjectId()] } });
  empty.distinct('_id');
  empty.aggregate([{ $project: { _id: 1 } }, { $limit: 1 }]);
  // @ts-expect-error 空模型不能投影未知字段
  empty.find({}, { name: 1 });
  // @ts-expect-error 空模型不能更新未知字段
  empty.updateOne({}, { $set: { name: 'neo' } });

  const customId = defineMongooseModel('typed_query_custom_id_extreme', {
    schemas: { _id: field.string(), name: field.string() },
    timestamps: false,
  });
  customId.findById('abc', { name: 1 });
  customId.findOneAndUpdate({ _id: 'abc' }, { $set: { name: 'neo' } });
  const customRows = await customId.find().lean();
  expectType<string>(customRows[0]!._id);
  // @ts-expect-error 自定义 string _id 不能 findById 数字
  customId.findById(1);
  // @ts-expect-error 关闭 timestamps 后不能 sort createdAt
  customId.find().sort({ createdAt: -1 });
}

// 极限：Search 索引 API 非法入参
{
  await User.listSearchIndexes('default');
  await User.createSearchIndex({
    type: 'vectorSearch',
    definition: { fields: [] },
  });
  // @ts-expect-error createSearchIndex 缺少 definition
  await User.createSearchIndex({ name: 'default' });
  // @ts-expect-error dropSearchIndex 必须传名字
  await User.dropSearchIndex();
  // @ts-expect-error updateSearchIndex 缺少 definition
  await User.updateSearchIndex('default');
}

// 官方 9.13.6 补上的入口：namespace / isPathSelectedInclusive / out
{
  expectType<string>(User.namespace());
  expectType<boolean>(User.find().isPathSelectedInclusive('name'));
  expectType<boolean>(User.find().select({ name: 1 }).isPathSelectedInclusive('name'));
  expectType<boolean>(
    User.find().select({ name: 1 }).isPathSelectedInclusive('profile.bio'),
  );
  expectType<boolean>(User.find().isPathSelectedInclusive('items.sku'));
  expectType<boolean>(User.find().isPathSelectedInclusive('_id'));
  User.aggregate().out('archive');
  User.aggregate([{ $match: { name: 'neo' } }]).out({ db: 'bak', coll: 'users' });
  User.aggregate([{ $out: 'archive' }]);
  User.aggregate([{ $out: { db: 'bak', coll: 'users' } }]);

  // @ts-expect-error isPathSelectedInclusive 未知字段
  User.find().isPathSelectedInclusive('missing');
  // @ts-expect-error isPathSelectedInclusive 必须传路径
  User.find().isPathSelectedInclusive();
  // @ts-expect-error isPathSelectedInclusive 不能传数字
  User.find().isPathSelectedInclusive(1);
  // @ts-expect-error out 必须传目标
  User.aggregate().out();
  // @ts-expect-error out 对象必须含 coll
  User.aggregate().out({ db: 'bak' });
  // @ts-expect-error namespace 不接受参数
  User.namespace('users');
}

// 写入：create / insertMany / 构造 / bulkWrite.insertOne
{
  const doc = {
    name: 'neo',
    bio: null,
    active: true,
    owner: new mongo.ObjectId(),
    amount: new mongo.Decimal128('1'),
    when: new Date(),
    tags: [] as string[],
    scores: [] as number[],
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
    items: [] as { sku: string; qty: number }[],
    extra: {},
  };

  const created = await User.create(doc);
  expectType<string>(created.name);
  created.save;

  const createdMany = await User.create([doc, { ...doc, name: 'trinity' }]);
  expectType<string>(createdMany[0]!.name);

  const inserted = await User.insertMany([doc]);
  expectType<string>(inserted[0]!.name);

  const leaned = await User.insertMany([doc], { lean: true });
  expectType<string>(leaned[0]!.name);
  expectType<mongo.ObjectId>(leaned[0]!._id);
  expectType<mongo.ObjectId>(leaned[0]!.owner);
  // @ts-expect-error lean insertMany 不补 default
  leaned[0]!.role;
  // @ts-expect-error lean insertMany 不补 timestamps
  leaned[0]!.createdAt;
  // @ts-expect-error lean insertMany 没有 Document 方法
  leaned[0]!.save;
  const leanedCast = await User.insertMany(
    [{ ...doc, owner: '507f1f77bcf86cd799439011', when: '2026-01-01' }],
    { lean: true },
  );
  expectType<string>(leanedCast[0]!.owner);
  expectType<string>(leanedCast[0]!.when);

  const constructed = new User(doc);
  expectType<string>(constructed.name);
  expectType<string>(constructed.role);
  expectType<mongo.ObjectId>(constructed._id);
  expectType<mongo.ObjectId>(constructed.owner);
  expectType<Date>(constructed.when);
  expectType<mongo.Decimal128>(constructed.amount);
  expectType<Date | undefined>(constructed.createdAt);
  expectType<number | undefined>(constructed.age);
  const constructedCast = new User({
    ...doc,
    owner: '507f1f77bcf86cd799439011',
    amount: '1.5',
    when: '2026-01-01',
  });
  expectType<mongo.ObjectId>(constructedCast.owner);
  expectType<mongo.Decimal128>(constructedCast.amount);
  expectType<Date>(constructedCast.when);
  new User();
  const emptyDoc = new User();
  expectType<string>(emptyDoc.role);
  expectType<string | undefined>(emptyDoc.name);

  User.create({ ...doc, age: 18, role: 'admin', _id: new mongo.ObjectId() });
  User.create({ ...doc, createdAt: new Date(), updatedAt: new Date() });
  User.create({
    ...doc,
    owner: '507f1f77bcf86cd799439011',
    amount: '1.5',
    when: '2026-01-01T00:00:00.000Z',
    _id: '507f1f77bcf86cd799439012',
  });
  User.create({
    ...doc,
    amount: 1.5,
    when: Date.now(),
    createdAt: '2026-01-01T00:00:00.000Z',
  });
  User.insertMany(doc);
  User.insertMany(doc, { lean: true });
  const rawInserted = await User.insertMany([doc], { rawResult: true });
  expectType<number>(rawInserted.insertedCount);
  const leanRaw = await User.insertMany(doc, { lean: true, rawResult: true });
  expectType<number>(leanRaw.insertedCount);
  const aggregated = await User.create([doc], { aggregateErrors: true });
  const aggregatedItem = aggregated[0];
  if (aggregatedItem instanceof Error) {
    aggregatedItem.message;
  } else {
    aggregatedItem?.name;
  }
  const insertLeanBool = await User.insertMany(doc, { lean: true as boolean });
  const insertLeanBoolItem = insertLeanBool[0];
  if (insertLeanBoolItem && 'save' in insertLeanBoolItem) {
    insertLeanBoolItem.save;
  } else {
    insertLeanBoolItem?.name;
  }
  const insertRawBool = await User.insertMany([doc], { rawResult: true as boolean });
  if ('insertedCount' in insertRawBool) {
    expectType<number>(insertRawBool.insertedCount);
  } else {
    insertRawBool[0]?.name;
  }
  const aggregatedBool = await User.create([doc], { aggregateErrors: true as boolean });
  const aggregatedBoolItem = aggregatedBool[0];
  if (aggregatedBoolItem instanceof Error) {
    aggregatedBoolItem.message;
  } else {
    aggregatedBoolItem?.name;
  }
  User.bulkWrite([{ insertOne: { document: doc } }]);
  User.bulkWrite([
    {
      insertOne: {
        document: { ...doc, owner: '507f1f77bcf86cd799439011', amount: '2' },
      },
    },
  ]);

  // @ts-expect-error create 缺少必填字段
  User.create({ name: 'neo' });
  // @ts-expect-error create 未知字段
  User.create({ ...doc, nam: 'neo' });
  // @ts-expect-error create 字段类型错误
  User.create({ ...doc, name: 1 });
  // @ts-expect-error insertMany 缺少必填字段
  User.insertMany([{ name: 'neo' }]);
  // @ts-expect-error insertMany 未知字段
  User.insertMany([{ ...doc, nam: 'neo' }]);
  // @ts-expect-error 构造缺少必填字段
  new User({ name: 'neo' });
  // @ts-expect-error bulkWrite.insertOne 缺少必填字段
  User.bulkWrite([{ insertOne: { document: { name: 'neo' } } }]);
  // @ts-expect-error create 空对象缺少必填字段
  User.create({});
  // @ts-expect-error ObjectId 字段不能传数字
  User.create({ ...doc, owner: 1 });
  // @ts-expect-error Date 字段不能传布尔
  User.create({ ...doc, when: true });
}

// 嵌套可空 / 默认值写入时可省略
{
  const Nested = defineMongooseModel('typed_query_nested_write', {
    schemas: {
      name: field.string(),
      profile: {
        bio: field.string().nullable(),
        age: field.number().default(1),
      },
    },
  });
  Nested.create({ name: 'neo', profile: {} });
  Nested.create({ name: 'neo', profile: { bio: null } });
  Nested.insertOne({ name: 'neo', profile: { age: 2 } });
  new Nested({ name: 'neo', profile: {} });
  const NestedCast = defineMongooseModel('typed_query_nested_cast', {
    schemas: {
      profile: {
        owner: field.objectId(),
        when: field.date(),
        amount: field.decimal128(),
      },
      rows: field.array({ _id: field.objectId(), n: field.number() }),
    },
  });
  NestedCast.updateOne(
    { 'profile.owner': '507f1f77bcf86cd799439011' },
    {
      $set: {
        'profile.owner': '507f1f77bcf86cd799439011',
        'profile.when': '2026-01-01',
        'profile.amount': '1.5',
        'rows.0._id': '507f1f77bcf86cd799439011',
      },
    },
  );
  NestedCast.updateOne(
    { 'profile.owner': new mongo.ObjectId() },
    { $min: { 'profile.owner': '507f1f77bcf86cd799439011' } },
  );
  NestedCast.find().set('profile.owner', '507f1f77bcf86cd799439011');
  NestedCast.find().set('profile.when', '2026-01-01');
  NestedCast.find().set('rows.0._id', '507f1f77bcf86cd799439011');
  expectType<mongo.ObjectId | string | undefined>(NestedCast.find().get('profile.owner'));
  const nestedDoc = new NestedCast({
    profile: {
      owner: '507f1f77bcf86cd799439011',
      when: '2026-01-01',
      amount: '1.5',
    },
    rows: [{ _id: '507f1f77bcf86cd799439011', n: 1 }],
  });
  nestedDoc.set('profile.owner', '507f1f77bcf86cd799439011');
  nestedDoc.set('profile.when', '2026-01-01');
  nestedDoc.$set('rows.0._id', '507f1f77bcf86cd799439011');
  // @ts-expect-error 嵌套 ObjectId 点路径拒绝非法类型
  NestedCast.find().set('profile.owner', true);
  // @ts-expect-error 嵌套日期点路径拒绝布尔
  nestedDoc.set('profile.when', true);
  const RequiredNested = defineMongooseModel('typed_query_nested_required', {
    schemas: {
      profile: { bio: field.string() },
    },
  });
  // @ts-expect-error 嵌套必填 bio 缺失
  RequiredNested.create({ profile: {} });
}

// 补齐：insertOne / hydrate / 文档实例 / watch / populate / 聚合链缺口
{
  const doc = {
    name: 'neo',
    bio: null,
    active: true,
    owner: new mongo.ObjectId(),
    amount: new mongo.Decimal128('1'),
    when: new Date(),
    tags: [] as string[],
    scores: [] as number[],
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
    items: [] as { sku: string; qty: number }[],
    extra: {},
  };

  const inserted = await User.insertOne(doc);
  expectType<string>(inserted.name);
  inserted.save;
  User.insertOne({ ...doc, owner: '507f1f77bcf86cd799439011' });
  const found = await User.findOne({ name: 'neo' }).orFail();
  await User.insertOne(found);

  const hydrated = User.hydrate({ name: 'neo', owner: '507f1f77bcf86cd799439011' });
  expectType<string>(hydrated.name);
  expectType<string>(hydrated.role);
  expectType<string[]>(hydrated.tags);
  expectType<mongo.ObjectId>(hydrated.owner);
  expectType<mongo.ObjectId | undefined>(hydrated._id);
  expectType<Date | undefined>(hydrated.createdAt);
  expectType<boolean | undefined>(hydrated.active);
  const hydratedProjected = User.hydrate(
    { name: 'neo', owner: '507f1f77bcf86cd799439011' },
    { name: 1 },
  );
  expectType<string>(hydratedProjected.name);
  // @ts-expect-error hydrate 投影后不应再有 role
  hydratedProjected.role;
  const hydratedLoose = User.hydrate({ name: 'neo', extraField: 1 }, null, {
    strict: false,
  });
  expectType<string>(hydratedLoose.name);
  expectType<string>(hydratedLoose.role);
  expectType<{ sku: string; qty: number }[]>(hydratedLoose.items);
  expectType<number>(hydratedLoose.extraField);
  const hydratedLooseIncluded = User.hydrate(
    { name: 'neo', extraField: 1 },
    { name: 1 },
    { strict: false },
  );
  expectType<string>(hydratedLooseIncluded.name);
  // @ts-expect-error hydrate 包含投影会丢掉 schema 外字段
  hydratedLooseIncluded.extraField;
  const hydratedLooseExcluded = User.hydrate(
    { name: 'neo', extraField: 1 },
    { role: 0 },
    { strict: false },
  );
  expectType<number>(hydratedLooseExcluded.extraField);
  const hydratedLooseStringIncluded = User.hydrate(
    { name: 'neo', extraField: 1 },
    'name',
    {
      strict: false,
    },
  );
  // @ts-expect-error hydrate 字符串包含投影会丢掉 schema 外字段
  hydratedLooseStringIncluded.extraField;
  // @ts-expect-error hydrate strict:false 已知字段类型仍检查
  User.hydrate({ name: 1, extraField: 1 }, null, { strict: false });
  const hydratedNoDefaults = User.hydrate(
    { name: 'neo', owner: '507f1f77bcf86cd799439011' },
    null,
    { defaults: false },
  );
  hydratedNoDefaults.save;
  expectType<TypeEqual<typeof hydratedNoDefaults.role, string | undefined>>(true);
  expectType<TypeEqual<typeof hydratedNoDefaults.tags, string[] | undefined>>(true);
  expectType<TypeEqual<typeof hydratedNoDefaults.bio, string | null | undefined>>(true);
  expectType<{ sku: string; qty: number }[]>(hydratedNoDefaults.items);
  expectType<mongo.ObjectId>(hydratedNoDefaults.owner);
  expectType<TypeEqual<typeof hydratedNoDefaults.when, Date | undefined>>(true);
  expectType<TypeEqual<typeof hydratedNoDefaults.amount, mongo.Decimal128 | undefined>>(
    true,
  );
  const LeafDefaults = defineMongooseModel('typed_query_defaults_off_leaves', {
    schemas: {
      name: field.string(),
      when: field.date(),
      owner: field.objectId(),
      amount: field.decimal128(),
      price: field.decimal128(),
      payload: field.buffer(),
      profile: {
        when: field.date(),
        price: field.decimal128(),
      },
    },
  });
  const leafHydrated = LeafDefaults.hydrate(
    {
      name: 'neo',
      when: new Date(),
      owner: '507f1f77bcf86cd799439011',
      amount: '1.5',
      price: '2.5',
      payload: Buffer.from('a'),
      profile: { when: new Date(), price: '3' },
    },
    null,
    { defaults: false },
  );
  expectType<TypeEqual<typeof leafHydrated.when, Date>>(true);
  expectType<TypeEqual<typeof leafHydrated.owner, mongo.ObjectId>>(true);
  expectType<TypeEqual<typeof leafHydrated.amount, mongo.Decimal128>>(true);
  expectType<TypeEqual<typeof leafHydrated.price, mongo.Decimal128>>(true);
  expectType<TypeEqual<typeof leafHydrated.payload, Buffer>>(true);
  expectType<TypeEqual<typeof leafHydrated.profile.when, Date>>(true);
  expectType<TypeEqual<typeof leafHydrated.profile.price, mongo.Decimal128>>(true);
  const leafOmitted = LeafDefaults.hydrate({ name: 'neo' }, null, { defaults: false });
  expectType<TypeEqual<typeof leafOmitted.price, mongo.Decimal128 | undefined>>(true);
  expectType<TypeEqual<typeof leafOmitted.when, Date | undefined>>(true);
  const leafLean = await LeafDefaults.find().lean();
  expectType<TypeEqual<(typeof leafLean)[0]['when'], Date>>(true);
  expectType<TypeEqual<(typeof leafLean)[0]['price'], mongo.Decimal128>>(true);
  expectType<TypeEqual<(typeof leafLean)[0]['payload'], mongo.Binary>>(true);
  const leafNoDefaults = await LeafDefaults.find({}, null, { defaults: false });
  expectType<TypeEqual<(typeof leafNoDefaults)[0]['when'], Date>>(true);
  expectType<TypeEqual<(typeof leafNoDefaults)[0]['price'], mongo.Decimal128>>(true);
  expectType<TypeEqual<(typeof leafNoDefaults)[0]['payload'], Buffer>>(true);
  const hydratedDefaultsNull = User.hydrate(
    { name: 'neo', owner: '507f1f77bcf86cd799439011' },
    null,
    { defaults: null },
  );
  expectType<string>(hydratedDefaultsNull.role);
  expectType<string[]>(hydratedDefaultsNull.tags);
  const hydratedDefaultsTrue = User.hydrate(
    { name: 'neo', owner: '507f1f77bcf86cd799439011' },
    null,
    { defaults: true },
  );
  expectType<string>(hydratedDefaultsTrue.role);
  const hydratedDefaultsUndefined = User.hydrate(
    { name: 'neo', owner: '507f1f77bcf86cd799439011' },
    null,
    { defaults: undefined },
  );
  expectType<string>(hydratedDefaultsUndefined.role);
  const hydratedNoDefaultsProjected = User.hydrate(
    { name: 'neo', owner: '507f1f77bcf86cd799439011' },
    { name: 1, role: 1 },
    { defaults: false },
  );
  expectType<string>(hydratedNoDefaultsProjected.name);
  expectType<TypeEqual<typeof hydratedNoDefaultsProjected.role, string | undefined>>(
    true,
  );
  // @ts-expect-error hydrate defaults:false 投影后不应再有 tags
  hydratedNoDefaultsProjected.tags;
  const hydratedNoDefaultsStrict = User.hydrate({ name: 'neo', extraField: 1 }, null, {
    strict: false,
    defaults: false,
  });
  expectType<TypeEqual<typeof hydratedNoDefaultsStrict.role, string | undefined>>(true);
  expectType<{ sku: string; qty: number }[]>(hydratedNoDefaultsStrict.items);
  hydratedNoDefaultsStrict.extraField;
  // @ts-expect-error hydrate 投影未知字段
  User.hydrate({ name: 'neo' }, { nam: 1 });
  const validated = await User.validate({ name: 'neo' });
  expectType<string>(validated.name);
  // @ts-expect-error validate 不补 default，也不补未传入的字段
  validated.role;
  // @ts-expect-error validate 不补 _id
  validated._id;
  // @ts-expect-error Model.validate 必须传入对象
  await User.validate();
  await User.validate({ name: 'neo' }, ['name', 'owner']);
  const casted = User.castObject({
    name: 'neo',
    owner: '507f1f77bcf86cd799439011',
    age: 18,
  });
  expectType<string>(casted.name);
  expectType<mongo.ObjectId>(casted.owner);
  expectType<number>(casted.age);
  // @ts-expect-error castObject 不补 default
  casted.role;
  const nestedCasted = User.castObject({
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
  });
  expectType<string>(nestedCasted.profile.bio);
  // @ts-expect-error 嵌套 castObject 不补未传入的 city
  nestedCasted.profile.city;
  User.castObject({ age: 18 });
  const castIgnored = User.castObject(
    { name: 'neo', age: 18 },
    { ignoreCastErrors: true },
  );
  expectType<string | undefined>(castIgnored.name);
  expectType<number | undefined>(castIgnored.age);
  const castIgnoredOff = User.castObject(
    { name: 'neo', age: 18 },
    { ignoreCastErrors: false },
  );
  expectType<string>(castIgnoredOff.name);
  const defaulted = User.applyDefaults({
    name: 'neo',
    owner: '507f1f77bcf86cd799439011',
  });
  expectType<string>(defaulted.name);
  expectType<string>(defaulted.role);
  expectType<mongo.ObjectId>(defaulted._id);
  expectType<string>(defaulted.owner);
  expectType<string[]>(defaulted.tags);
  expectType<string | null>(defaulted.bio);
  // @ts-expect-error applyDefaults 不补没有 default 的嵌套对象
  defaulted.profile;
  // @ts-expect-error applyDefaults 不补 Mixed 对象
  defaulted.extra;
  // @ts-expect-error applyDefaults 不补没有 default 的必填字段
  defaulted.active;
  const nestedFilled = User.applyDefaults({
    name: 'neo',
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
  });
  expectType<string>(nestedFilled.profile.bio);
  // @ts-expect-error 嵌套 applyDefaults 不补 _id
  nestedFilled.profile._id;
  const NullTags = defineMongooseModel('typed_query_apply_defaults_null_array', {
    schemas: {
      name: field.string(),
      tags: field.array(field.string()).nullable(),
    },
  });
  const nullTags = NullTags.applyDefaults({ name: 'neo' });
  expectType<null>(nullTags.tags);
  const StrId = defineMongooseModel('typed_query_apply_defaults_str_id', {
    schemas: { _id: field.string(), name: field.string() },
  });
  const strIdFilled = StrId.applyDefaults({ name: 'neo' });
  // @ts-expect-error 自定义 _id 不会自动生成
  strIdFilled._id;
  const TupleDefaults = defineMongooseModel('typed_query_apply_defaults_tuple', {
    schemas: {
      name: field.string(),
      pair: field.tuple([field.string(), field.number().default(1)]),
      pairNull: field.tuple([field.string(), field.number()]).nullable(),
    },
  });
  const tupleMissing = TupleDefaults.applyDefaults({ name: 'neo' });
  expectType<unknown[]>(tupleMissing.pair);
  expectType<null>(tupleMissing.pairNull);
  const tupleShort = TupleDefaults.applyDefaults({ name: 'neo', pair: ['a', 1] });
  expectType<(string | number)[]>(tupleShort.pair);
  const ComboDefaults = defineMongooseModel('typed_query_apply_defaults_combo', {
    schemas: {
      payload: field.anyOf([
        field.object({ role: field.string().default('user'), n: field.number() }),
        field.object({ role: field.string().default('user'), n: field.number() }),
      ]),
    },
  });
  const comboFilled = ComboDefaults.applyDefaults({ payload: { n: 1 } });
  expectType<string>(comboFilled.payload.role);
  const ComboConflict = defineMongooseModel('typed_query_combinator_default_conflict', {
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
  const conflictHydrated = ComboConflict.hydrate({
    anyOfPayload: {},
    oneOfPayload: {},
    tuplePayload: [{}, {}],
  });
  expectType<TypeEqual<typeof conflictHydrated.anyOfPayload.n, number>>(true);
  expectType<TypeEqual<typeof conflictHydrated.oneOfPayload.n, number>>(true);
  expectType<unknown>((typeof conflictHydrated.tuplePayload)[0]);
  const conflictApplied = ComboConflict.applyDefaults({
    anyOfPayload: {},
  });
  expectType<TypeEqual<typeof conflictApplied.anyOfPayload.n, number>>(true);
  const conflictFound = await ComboConflict.findOne();
  expectType<TypeEqual<NonNullable<typeof conflictFound>['anyOfPayload']['n'], number>>(
    true,
  );
  const conflictLean = await ComboConflict.findOne().lean();
  expectType<
    TypeEqual<NonNullable<typeof conflictLean>['anyOfPayload']['n'], number | undefined>
  >(true);
  const conflictOff = ComboConflict.hydrate(
    { anyOfPayload: {}, tuplePayload: [{}, {}] },
    null,
    { defaults: false },
  );
  expectType<TypeEqual<typeof conflictOff.anyOfPayload.n, number | undefined>>(true);
  expectType<unknown>((typeof conflictOff.tuplePayload)[0]);
  const PrimitiveCombo = defineMongooseModel('typed_query_primitive_combinator_default', {
    schemas: {
      same: field.anyOf([field.string().default('user'), field.string().default('user')]),
      conflict: field.anyOf([
        field.string().default('user'),
        field.string().default('admin'),
      ]),
    },
  });
  const primitiveHydrated = PrimitiveCombo.hydrate({});
  expectType<TypeEqual<typeof primitiveHydrated.same, string | undefined>>(true);
  expectType<TypeEqual<typeof primitiveHydrated.conflict, string | undefined>>(true);
  const primitiveApplied = PrimitiveCombo.applyDefaults({});
  expectType<false>(
    null as unknown as 'same' extends keyof typeof primitiveApplied ? true : false,
  );
  expectType<false>(
    null as unknown as 'conflict' extends keyof typeof primitiveApplied ? true : false,
  );
  const primitiveFound = await PrimitiveCombo.findOne();
  expectType<TypeEqual<NonNullable<typeof primitiveFound>['same'], string>>(true);
  const primitiveLean = await PrimitiveCombo.findOne().lean();
  expectType<TypeEqual<NonNullable<typeof primitiveLean>['same'], string | undefined>>(
    true,
  );
  const ComboTuple = defineMongooseModel('typed_query_combinator_tuple_default', {
    schemas: {
      payload: field.anyOf([
        field.tuple([
          field.object({ n: field.number().default(2) }),
          field.object({ n: field.number().default(3) }),
        ]),
        field.tuple([
          field.object({ n: field.number().default(2) }),
          field.object({ n: field.number().default(3) }),
        ]),
      ]),
    },
  });
  const comboTupleHydrated = ComboTuple.hydrate({ payload: [{}, {}] });
  expectType<unknown>((typeof comboTupleHydrated.payload)[0]);
  const ComboArrays = defineMongooseModel('typed_query_combinator_arrays', {
    schemas: {
      tags: field.anyOf([
        field.array(field.string()),
        field.array(field.string().shape('email')),
      ]),
      items: field.anyOf([
        field.array(
          field
            .object({ sku: field.string(), qty: field.number().default(1) })
            .additional(field.number()),
        ),
        field.array(
          field
            .object({ sku: field.string(), qty: field.number().default(1) })
            .additional(field.number()),
        ),
      ]),
    },
    timestamps: true,
  });
  const comboArrayApplied = ComboArrays.applyDefaults({});
  expectType<false>(
    null as unknown as 'tags' extends keyof typeof comboArrayApplied ? true : false,
  );
  expectType<false>(
    null as unknown as 'items' extends keyof typeof comboArrayApplied ? true : false,
  );
  const comboArrayHydrated = ComboArrays.hydrate({});
  expectType<string[] | undefined>(comboArrayHydrated.tags);
  expectType<unknown>(comboArrayHydrated.items);
  const comboArrayLean = await ComboArrays.findOne().lean();
  expectType<TypeEqual<NonNullable<typeof comboArrayLean>['tags'], string[] | undefined>>(
    true,
  );
  expectType<undefined>(
    null as unknown as undefined extends NonNullable<typeof comboArrayLean>['items']
      ? undefined
      : never,
  );
  const comboArrayOff = await ComboArrays.findOne({}, null, { defaults: false });
  expectType<TypeEqual<NonNullable<typeof comboArrayOff>['tags'], string[] | undefined>>(
    true,
  );
  expectType<unknown>(comboArrayOff!.items);
  const comboArrayStamped = ComboArrays.applyTimestamps({
    items: [{ sku: 'a', qty: 1 }],
  });
  expectType<Date>(comboArrayStamped.createdAt);
  expectType<false>(
    null as unknown as 'createdAt' extends keyof (typeof comboArrayStamped.items)[0]
      ? true
      : false,
  );
  // @ts-expect-error 组合器数组 $push 拒绝非法 additional 动态值
  ComboArrays.updateOne({}, { $push: { items: { sku: 'a', dyn: 'oops' } } });
  // @ts-expect-error 组合器数组 $elemMatch 拒绝非法 additional 动态值
  ComboArrays.find({ items: { $elemMatch: { dyn: 'oops' } } });
  const LooseComboArrays = defineMongooseModel('typed_query_loose_combinator_arrays', {
    schemas: {
      anyOptional: field.anyOf([
        field.array(
          field
            .object({ name: field.string(), age: field.number() })
            .additional(field.number()),
        ),
        field.array(
          field
            .object({ name: field.string(), age: field.number().optional() })
            .additional(field.number()),
        ),
      ]),
      anyNullable: field.anyOf([
        field.array(field.string()),
        field.array(field.string().nullable()),
      ]),
      anyHetero: field.anyOf([field.array(field.string()), field.array(field.number())]),
    },
    timestamps: true,
  });
  const looseApplied = LooseComboArrays.applyDefaults({});
  expectType<false>(
    null as unknown as 'anyOptional' extends keyof typeof looseApplied ? true : false,
  );
  expectType<false>(
    null as unknown as 'anyNullable' extends keyof typeof looseApplied ? true : false,
  );
  expectType<false>(
    null as unknown as 'anyHetero' extends keyof typeof looseApplied ? true : false,
  );
  const looseLean = await LooseComboArrays.findOne().lean();
  expectType<undefined>(
    null as unknown as undefined extends NonNullable<typeof looseLean>['anyOptional']
      ? undefined
      : never,
  );
  const looseOff = await LooseComboArrays.findOne({}, null, { defaults: false });
  expectType<unknown>(looseOff!.anyOptional);
  expectType<
    TypeEqual<
      NonNullable<typeof looseOff>['anyNullable'],
      (string | null | undefined)[] | undefined
    >
  >(true);
  const looseStamped = LooseComboArrays.applyTimestamps({
    anyOptional: [{ name: 'neo' }],
  });
  expectType<Date>(looseStamped.createdAt);
  expectType<false>(
    null as unknown as 'createdAt' extends keyof (typeof looseStamped.anyOptional)[0]
      ? true
      : false,
  );
  LooseComboArrays.updateOne(
    // @ts-expect-error 可选字段不一致的组合器数组仍检查 additional 动态值
    {},
    { $push: { anyOptional: { name: 'neo', dyn: 'oops' } } },
  );
  LooseComboArrays.find({
    // @ts-expect-error 可选字段不一致的组合器数组 $elemMatch 仍检查 additional 动态值
    anyOptional: { $elemMatch: { dyn: 'oops' } },
  });
  const SchemaMismatch = defineMongooseModel('typed_query_schema_mismatch_combinators', {
    schemas: {
      objArrays: field.anyOf([
        field.array(field.object({ name: field.string() })),
        field.array(field.object({ age: field.number() })),
      ]),
      nestedArrays: field.anyOf([
        field.array(field.array(field.string())),
        field.array(field.array(field.number())),
      ]),
      strictArrays: field.anyOf([
        field.array(field.object({ name: field.string() })),
        field.array(field.object({ name: field.string() }).additional(field.number())),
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
  const mismatchApplied = SchemaMismatch.applyDefaults({});
  expectType<false>(
    null as unknown as 'comboItems' extends keyof typeof mismatchApplied ? true : false,
  );
  expectType<false>(
    null as unknown as 'objArrays' extends keyof typeof mismatchApplied ? true : false,
  );
  expectType<false>(
    null as unknown as 'nestedArrays' extends keyof typeof mismatchApplied ? true : false,
  );
  expectType<false>(
    null as unknown as 'strictArrays' extends keyof typeof mismatchApplied ? true : false,
  );
  const mismatchFound = await SchemaMismatch.findOne();
  expectType<unknown>(null as unknown as NonNullable<typeof mismatchFound>['objArrays']);
  expectType<unknown>(null as unknown as NonNullable<typeof mismatchFound>['comboItems']);
  const mismatchLean = await SchemaMismatch.findOne().lean();
  expectType<{ name: string } | { name: number } | undefined>(mismatchLean!.mixedObjects);
  const mismatchStamped = SchemaMismatch.applyTimestamps({
    mixedObjects: { name: 'neo' },
    strictObjects: { name: 'neo' },
  });
  expectType<Date>(mismatchStamped.mixedObjects.createdAt);
  expectType<Date>(mismatchStamped.strictObjects.createdAt);
  const MixedBareArray = defineMongooseModel('typed_query_bare_array_mixed', {
    schemas: {
      bareVsAny: field.anyOf([
        field.array(field.string()),
        field.array(field.anyOf([field.string(), field.number()])),
      ]),
    },
  });
  const mixedApplied = MixedBareArray.applyDefaults({});
  expectType<false>(
    null as unknown as 'bareVsAny' extends keyof typeof mixedApplied ? true : false,
  );
  MixedBareArray.create({
    bareVsAny: [],
  });
  MixedBareArray.create({
    bareVsAny: ['x'],
  });
  const NumberIdModel = defineMongooseModel('typed_query_number_id_output', {
    schemas: { _id: field.number(), name: field.string() },
  });
  const numberId = toMongooseOutput({ _id: 7, name: 'neo' }, NumberIdModel);
  expectType<number>(numberId.id);
  const stamped = User.applyTimestamps({
    name: 'neo',
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
    items: [{ sku: 'a', qty: 1 }],
  });
  expectType<Date>(stamped.createdAt);
  expectType<Date>(stamped.updatedAt);
  expectType<Date>(stamped.profile.createdAt);
  expectType<Date>(stamped.items[0]!.updatedAt);
  const CustomStamp = defineMongooseModel('typed_query_apply_timestamps_custom', {
    schemas: {
      name: field.string(),
      profile: { bio: field.string() },
      items: field.array({ sku: field.string() }),
    },
    timestamps: { createdAt: 'created_at', updatedAt: false },
  });
  const stampedCustom = CustomStamp.applyTimestamps({
    name: 'neo',
    profile: { bio: 'hi' },
    items: [{ sku: 'a' }],
  });
  expectType<Date>(stampedCustom.created_at);
  expectType<Date>(stampedCustom.profile.createdAt);
  expectType<Date>(stampedCustom.profile.updatedAt);
  expectType<Date>(stampedCustom.items[0]!.createdAt);
  // @ts-expect-error 自定义 timestamps 后顶层没有 createdAt
  stampedCustom.createdAt;
  // @ts-expect-error 嵌套 Schema 不跟随父模型自定义 createdAt 名
  stampedCustom.profile.created_at;
  const stampedCustomUpdate = CustomStamp.applyTimestamps(
    { name: 'neo', profile: { bio: 'hi' } },
    { isUpdate: true },
  );
  expectType<Date>(stampedCustomUpdate.profile.updatedAt);
  // @ts-expect-error isUpdate 时嵌套不写 createdAt
  stampedCustomUpdate.profile.createdAt;
  const stampedUpdate = User.applyTimestamps({ name: 'neo' }, { isUpdate: true });
  expectType<Date>(stampedUpdate.updatedAt);
  // @ts-expect-error isUpdate 时不写 createdAt
  stampedUpdate.createdAt;
  const stampedUpdateBool = User.applyTimestamps(
    { name: 'neo' },
    { isUpdate: true as boolean },
  );
  expectType<Date>(stampedUpdateBool.updatedAt);
  expectType<
    TypeEqual<'createdAt' extends keyof typeof stampedUpdateBool ? true : false, false>
  >(true);
  if ('createdAt' in stampedUpdateBool) {
    expectType<Date>(stampedUpdateBool.createdAt);
  }
  const TimestampOff = defineMongooseModel('typed_query_apply_timestamps_off', {
    schemas: { name: field.string() },
    timestamps: false,
  });
  const stampedOff = TimestampOff.applyTimestamps({ name: 'neo' });
  expectType<Date>(stampedOff.createdAt);
  expectType<Date>(stampedOff.updatedAt);
  User.applyVirtuals({ name: 'neo' }, ['name']);
  await User.populate(hydrated, 'owner');
  await User.populate([hydrated], [{ path: 'owner', select: 'name' }]);
  const leanedForPopulate = await User.find().lean();
  const populatedLean = await User.populate(leanedForPopulate, 'owner');
  expectType<string>(populatedLean[0]!.name);
  // @ts-expect-error populate lean 文档后仍是普通对象
  populatedLean[0]!.save;

  User.watch();
  User.watch([{ $match: { operationType: 'insert' } }]);
  User.watch([{ $match: { 'fullDocument.name': 'neo' } }, { $limit: 1 }]);
  await User.listSearchIndexes({ batchSize: 10 });

  expectType<string>(found.get('name'));
  expectType<number | undefined>(found.get('age'));
  found.set('age', 18);
  found.set({ 'active': true, 'profile.city': 'sz' });
  found.set({
    owner: '507f1f77bcf86cd799439011',
    amount: '1.5',
    when: '2026-01-01',
  });
  found.set('owner', '507f1f77bcf86cd799439011');
  found.$set('age', 18);
  found.$set({ active: true });
  found.$inc('age');
  found.$inc(['age']);
  const docUpdate = found.updateOne({ $set: { age: 19 } });
  // @ts-expect-error 文档 updateOne 返回的 Query 不能再走松散 where
  docUpdate.where('nam', 'neo');
  const docDelete = found.deleteOne();
  // @ts-expect-error 文档 deleteOne 返回的 Query 不能再走松散 where
  docDelete.where('nam', 'neo');
  found.overwrite({
    name: 'neo',
    bio: null,
    role: 'user',
    active: true,
    owner: new mongo.ObjectId(),
    amount: new mongo.Decimal128('1'),
    when: new Date(),
    tags: [],
    scores: [],
    profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
    items: [],
    extra: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  found.markModified('profile.bio');
  found.isModified('name');
  found.updateOne({ $set: { age: 19 } });
  found.updateOne([{ $set: { age: 19 } }], { updatePipeline: true });
  found.replaceOne({
    ...doc,
    role: 'user',
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  await found.populate('owner');
  found.populated('owner');

  User.find().$where(function () {
    return this.active;
  });
  User.find().lean({ getters: true });
  User.find().setOptions({ batchSize: 10 }).cursor();
  User.find().updateOne({ name: 'neo' }, { $set: { age: 2 } }, { upsert: true });
  User.find().deleteOne({ name: 'neo' }, { maxTimeMS: 1000 });
  User.find().findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 3 } },
    { returnDocument: 'after', upsert: true },
  );
  // @ts-expect-error 严格入口不暴露废弃选项 new
  User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 3 } }, { new: true });
  // @ts-expect-error 严格入口不暴露废弃选项 returnOriginal
  User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 3 } }, { returnOriginal: false });
  // @ts-expect-error 严格聚合不暴露废弃的 addCursorFlag
  User.aggregate().addCursorFlag;

  const projectedUpdate = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { projection: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(projectedUpdate?.name);
  const upserted = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 21 } },
    { upsert: true, returnDocument: 'after' },
  );
  expectType<string>(upserted.name);
  const byIdUpserted = await User.findByIdAndUpdate(
    '507f1f77bcf86cd799439011',
    { $set: { age: 22 } },
    { upsert: true, returnDocument: 'after' },
  );
  expectType<string>(byIdUpserted.name);
  const byIdProjectedUpdate = await User.findByIdAndUpdate(
    '507f1f77bcf86cd799439011',
    { $set: { age: 22 } },
    { projection: { name: 1 }, returnDocument: 'after' },
  );
  expectType<string | undefined>(byIdProjectedUpdate?.name);
  // @ts-expect-error findByIdAndUpdate 投影后不应再有 role
  byIdProjectedUpdate?.role;

  User.aggregate().redact({ $eq: ['$active', true] }, '$$KEEP', '$$PRUNE');
  const rooted = await User.aggregate().replaceRoot('$profile');
  expectType<string>(rooted[0]!.bio);
  // @ts-expect-error replaceRoot 不能写裸路径
  User.aggregate().replaceRoot('profile');
  User.aggregate().replaceRoot({ bio: '$profile.bio' });
  // @ts-expect-error replaceRoot 对象表达式未知路径
  User.aggregate().replaceRoot({ bio: '$nam' });
  User.aggregate().hint({ name: 1 });
  const aggCursor = User.aggregate().cursor();
  const aggCursorDoc = await aggCursor.next();
  expectType<string | undefined>(aggCursorDoc?.name);
  const aggModel = User.aggregate().model();
  // @ts-expect-error aggregate().model() 不能再走松散 find
  aggModel.find({ nam: 'neo' });
  // @ts-expect-error aggregate cursor 结果仍按字段表检查
  aggCursorDoc?.nam;
  User.aggregate([{ $listSessions: { allUsers: true } }]);
  User.aggregate([{ $merge: { into: 'archive', whenMatched: 'merge' } }]);
  User.aggregate([{ $out: { db: 'bak', coll: 'users' } }]);
  User.aggregate([
    {
      $graphLookup: {
        from: 'users',
        startWith: '$owner',
        connectFromField: 'owner',
        connectToField: '_id',
        as: 'mates',
      },
    },
  ]);
  User.find({
    $expr: {
      $switch: {
        branches: [{ case: { $gte: ['$age', 18] }, then: 'adult' }],
        default: 'minor',
      },
    },
  });
  User.find({ $expr: { $gt: [{ $year: '$when' }, 2020] } });
  User.aggregate([
    {
      $search: {
        text: { query: 'neo', path: { value: 'name', multi: 'keyword' } },
      },
    },
  ]);

  // @ts-expect-error insertOne 缺少必填字段
  User.insertOne({ name: 'neo' });
  // @ts-expect-error insertOne 未知字段
  User.insertOne({ ...doc, nam: 'neo' });
  // @ts-expect-error hydrate 未知字段
  User.hydrate({ nam: 'neo' });
  // @ts-expect-error hydrate 字段类型错误
  User.hydrate({ name: 1 });
  // @ts-expect-error validate 未知字段
  User.validate({ nam: 'neo' });
  // @ts-expect-error validate 未知路径
  User.validate({ name: 'neo' }, ['nam']);
  // @ts-expect-error castObject 未知字段
  User.castObject({ nam: 'neo' });
  // @ts-expect-error populate 未知路径
  User.populate(hydrated, 'nam');
  User.watch([
    // @ts-expect-error watch 未知 change stream 字段
    { $match: { nam: 1 } },
  ]);
  // @ts-expect-error 文档 get 未知路径
  found.get('nam');
  // @ts-expect-error 文档 set 未知路径
  found.set('nam', 'x');
  // @ts-expect-error 文档 set 值类型错误
  found.set('age', '18');
  // @ts-expect-error 文档 $set 未知路径
  found.$set('nam', 'x');
  // @ts-expect-error 文档 overwrite 未知字段
  found.overwrite({ nam: 'neo' });
  // @ts-expect-error 文档 $inc 未知路径
  found.$inc('nam');
  // @ts-expect-error 文档 $inc 非数值路径
  found.$inc('name');
  // @ts-expect-error 文档 updateOne 未知字段
  found.updateOne({ $set: { nam: 'x' } });
  // @ts-expect-error 文档 updateOne pipeline 必须传 updatePipeline
  found.updateOne([{ $set: { age: 19 } }]);
  // @ts-expect-error 文档 updateOne pipeline 的 updatePipeline 不能为 false
  found.updateOne([{ $set: { age: 19 } }], { updatePipeline: false });
  // @ts-expect-error 文档 populate 未知路径
  found.populate('nam');
  User.find().$where(function () {
    // @ts-expect-error Query.$where 回调 this 无未知字段
    return this.nam;
  });
  User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 1 } },
    // @ts-expect-error findOneAndUpdate 投影未知字段
    { projection: { nam: 1 } },
  );
  const maybe = await User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 1 } });
  // @ts-expect-error 默认 findOneAndUpdate 可能为 null
  maybe.name;
  User.aggregate().redact(
    // @ts-expect-error redact 未知字段路径
    { $eq: ['$nam', true] },
    '$$KEEP',
    '$$PRUNE',
  );
  // @ts-expect-error replaceRoot 未知路径
  User.aggregate().replaceRoot('$nam');
  // @ts-expect-error aggregate hint 未知字段
  User.aggregate().hint({ nam: 1 });
  // @ts-expect-error $listSessions users 项缺少 db
  User.aggregate([{ $listSessions: { users: [{ user: 'a' }] } }]);
  // @ts-expect-error $merge 缺少 into
  User.aggregate([{ $merge: { whenMatched: 'merge' } }]);
  User.aggregate([
    {
      $graphLookup: {
        from: 'users',
        // @ts-expect-error $graphLookup startWith 未知路径
        startWith: '$nam',
        connectFromField: 'owner',
        connectToField: '_id',
        as: 'mates',
      },
    },
  ]);
  User.find({
    $expr: {
      $switch: {
        branches: [
          {
            // @ts-expect-error $expr $switch 未知路径
            case: { $gte: ['$nam', 18] },
            then: 'adult',
          },
        ],
      },
    },
  });
  User.aggregate().vectorSearch({
    index: 'vec',
    // @ts-expect-error $vectorSearch 未知路径
    path: 'nam',
    queryVector: [0.1],
    limit: 1,
  });
  User.aggregate([
    // @ts-expect-error $lookup localField 未知路径
    { $lookup: { from: 'orders', as: 'orders', localField: 'nam' } },
  ]);
  User.aggregate([
    // @ts-expect-error Search path 未知字段
    { $search: { text: { query: 'neo', path: 'nam' } } },
  ]);
}

// defaultSort 时 findAndCount 可以省略 sort
{
  const Sorted = defineMongooseModel('typed_query_default_sort', {
    schemas: { name: field.string() },
    defaultSort: { name: 1 },
  });
  const pair = await Sorted.findAndCount({ name: 'neo' }, null, { limit: 10 });
  expectType<string>(pair[0][0]!.name);
  const chained = await Sorted.find().limit(10).findAndCount();
  expectType<string>(chained[0][0]!.name);
  const fromOptions = await Sorted.find({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
  }).findAndCount();
  expectType<number>(fromOptions[1]);
  // @ts-expect-error defaultSort 不能配未知排序字段
  Sorted.findAndCount({ name: 'neo' }, null, { limit: 10, sort: { nam: 1 } });
  // @ts-expect-error defaultSort 下 sort(null) 后不能 findAndCount
  Sorted.find().sort(null).limit(10).findAndCount();
  // @ts-expect-error defaultSort 下空 sort 不能 findAndCount
  Sorted.find().sort({}).limit(10).findAndCount();
  // @ts-expect-error defaultSort 下 setOptions 清空 sort 后不能 findAndCount
  Sorted.find().setOptions({ sort: null, limit: 10 }).findAndCount();
  // @ts-expect-error defaultSort 下无参 sort() 不能 findAndCount
  Sorted.find().sort().limit(10).findAndCount();
  // @ts-expect-error defaultSort 下 sort: undefined 不能 findAndCount
  Sorted.find({ name: 'neo' }, null, { sort: undefined, limit: 10 }).findAndCount();
  defineMongooseModel('typed_query_empty_default_sort', {
    schemas: { name: field.string() },
    // @ts-expect-error defaultSort 不能是空对象
    defaultSort: {},
  });
  defineMongooseModel('typed_query_empty_default_sort_array', {
    schemas: { name: field.string() },
    // @ts-expect-error defaultSort 不能是空数组
    defaultSort: [],
  });
  defineMongooseModel('typed_query_bad_default_sort', {
    schemas: { name: field.string() },
    // @ts-expect-error defaultSort 模型不能声明未知排序字段
    defaultSort: { nam: 1 },
  });
  const Timed = defineMongooseModel('typed_query_default_sort_time', {
    schemas: { name: field.string() },
    timestamps: true,
    defaultSort: { createdAt: -1 },
  });
  const timedPair = await Timed.findAndCount({ name: 'neo' }, null, { limit: 10 });
  expectType<Date>(timedPair[0][0]!.createdAt);
}

// schema lean：构造 Query 时写入，默认结果是普通对象
{
  const LeanUser = defineMongooseModel('typed_query_schema_lean', {
    schemas: { name: field.string(), age: field.number().optional() },
    lean: true,
  });
  const leaned = await LeanUser.find();
  expectType<string>(leaned[0]!.name);
  // @ts-expect-error schema lean 默认查询没有 Document 方法
  leaned[0]!.save;
  const leanedOne = await LeanUser.findOne({ name: 'neo' });
  // @ts-expect-error schema lean 的 findOne 没有 Document 方法
  leanedOne?.save;
  const hydrated = await LeanUser.find().lean(false);
  expectType<string>(hydrated[0]!.name);
  hydrated[0]!.save;
  const hydratedOne = await LeanUser.find()
    .lean(false)
    .findOne({ name: 'neo' }, { name: 1 });
  hydratedOne?.save;
  const leanedOneAgain = await LeanUser.find()
    .lean(false)
    .findOne({ name: 'neo' }, { name: 1 }, {});
  // @ts-expect-error lean(false) 后再传 options 会重新套用 schema lean
  leanedOneAgain?.save;
  const hydratedDelete = await LeanUser.find()
    .lean(false)
    .findOneAndDelete({ name: 'neo' });
  hydratedDelete?.save;
  const leanedDelete = await LeanUser.find()
    .lean(false)
    .findOneAndDelete({ name: 'neo' }, {});
  // @ts-expect-error lean(false) 后 findOneAndDelete 传入 options 会重新套用 schema lean
  leanedDelete?.save;
  const leanedUpdate = await LeanUser.find()
    .lean(false)
    .findOneAndUpdate({ name: 'neo' }, { $set: { age: 1 } });
  // @ts-expect-error lean(false) 后 findOneAndUpdate 仍会 setOptions 并重新套用 schema lean
  leanedUpdate?.save;
  const explicitHydrated = await LeanUser.find({ name: 'neo' }, null, { lean: false });
  explicitHydrated[0]!.save;
  const stillLean = await LeanUser.find({ name: 'neo' }, null, {});
  // @ts-expect-error 传入空 options 时仍套用 schema lean
  stillLean[0]!.save;
  const restored = await LeanUser.find().lean(false).setOptions({});
  // @ts-expect-error setOptions 未传 lean 时重新套用 schema lean
  restored[0]!.save;
  const keptHydrated = await LeanUser.find().lean(false).setOptions({ lean: false });
  keptHydrated[0]!.save;
  const undefinedLean = await LeanUser.find({ name: 'neo' }, null, { lean: undefined });
  undefinedLean[0]!.save;
  const clearedLean = await LeanUser.find().setOptions({ lean: undefined });
  const clearedLeanDocs = await clearedLean;
  clearedLeanDocs[0]!.save;
  const updated = await LeanUser.findOneAndUpdate({ name: 'neo' }, { $set: { age: 1 } });
  // @ts-expect-error schema lean 的 findOneAndUpdate 没有 Document 方法
  updated?.save;
  const counted = await LeanUser.findAndCount({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
  });
  // @ts-expect-error schema lean 的 findAndCount 没有 Document 方法
  counted[0][0]!.save;

  const LeanObj = defineMongooseModel('typed_query_schema_lean_obj', {
    schemas: { name: field.string() },
    lean: { virtuals: true },
  });
  const objLeaned = await LeanObj.find();
  // @ts-expect-error schema lean 选项对象同样返回普通对象
  objLeaned[0]!.save;

  const LeanOff = defineMongooseModel('typed_query_schema_lean_off', {
    schemas: { name: field.string() },
    lean: false,
  });
  const stillDoc = await LeanOff.find();
  stillDoc[0]!.save;
  const leanOffRestored = await LeanOff.find().lean().setOptions({});
  leanOffRestored[0]!.save;
  const leanOffKept = await LeanOff.find().lean().setOptions({ lean: true });
  // @ts-expect-error lean: true 仍返回普通对象
  leanOffKept[0]!.save;
  const leanOffUpdate = await LeanOff.find()
    .lean()
    .findOneAndUpdate({ name: 'neo' }, { $set: { name: 'neo' } });
  leanOffUpdate?.save;
  const leanOffReplace = await LeanOff.find()
    .lean()
    .findOneAndReplace({ name: 'neo' }, { name: 'neo' });
  leanOffReplace?.save;
}

// lean 不补 schema default；hydrate 会补
{
  const DefaultUser = defineMongooseModel('typed_query_lean_default', {
    schemas: {
      name: field.string(),
      role: field.string().default('user'),
      profile: {
        bio: field.string(),
        city: field.string().default('sz'),
      },
      items: field.array({
        sku: field.string(),
        qty: field.number().default(1),
      }),
    },
  });
  const leaned = await DefaultUser.find().lean();
  expectType<string>(leaned[0]!.name);
  expectType<string | undefined>(leaned[0]!.role);
  expectType<string | undefined>(leaned[0]!.profile.city);
  expectType<{ sku: string; qty?: number | undefined }[] | undefined>(leaned[0]!.items);
  const hydrated = await DefaultUser.find();
  expectType<string>(hydrated[0]!.role);
  expectType<string>(hydrated[0]!.profile.city);
  expectType<number>(hydrated[0]!.items[0]!.qty);
  const filled = DefaultUser.applyDefaults({
    name: 'neo',
    items: [{ sku: 'a' }],
    profile: { bio: 'hi' },
  });
  expectType<string>(filled.role);
  expectType<string>(filled.profile.city);
  expectType<number>(filled.items[0]!.qty);
  expectType<mongo.ObjectId>(filled._id);
  expectType<string>(filled.profile.bio);
  const missingNested = DefaultUser.applyDefaults({ name: 'neo' });
  // @ts-expect-error applyDefaults 不创建未传入的嵌套对象
  missingNested.profile;
  const restored = await DefaultUser.find().lean().lean(false);
  expectType<string>(restored[0]!.role);
  const LeanDefault = defineMongooseModel('typed_query_schema_lean_default', {
    schemas: {
      name: field.string(),
      role: field.string().default('user'),
    },
    lean: true,
  });
  const schemaLeaned = await LeanDefault.find();
  expectType<string | undefined>(schemaLeaned[0]!.role);
  const schemaHydrated = await LeanDefault.find().lean(false);
  expectType<string>(schemaHydrated[0]!.role);
}

// 点路径字符串投影、聚合原始模型、options 校验、projection/select 键顺序
{
  const dottedString = await User.find().select('profile.bio').lean();
  expectType<string>(dottedString[0]!.profile.bio);
  // @ts-expect-error 字符串点路径投影后不应再有 city
  dottedString[0]!.profile.city;
  const dottedArray = await User.find().select(['profile.bio']).lean();
  expectType<string>(dottedArray[0]!.profile.bio);
  // @ts-expect-error 数组点路径投影后不应再有 city
  dottedArray[0]!.profile.city;
  const dottedFind = await User.find({}, 'profile.bio').lean();
  expectType<string>(dottedFind[0]!.profile.bio);
  // @ts-expect-error find 字符串点路径投影后不应再有 city
  dottedFind[0]!.profile.city;

  const aggModel = User.aggregate().project({ name: 1 }).model();
  const aggFound = await aggModel.findOne({ name: 'neo' });
  aggFound?.save;
  expectType<string | undefined>(aggFound?.name);
  // @ts-expect-error 聚合 model() 仍按原始字段表检查
  aggModel.find({ nam: 'neo' });
  const resetAggModel = User.aggregate().model(User);
  resetAggModel.find({ name: 'neo' });
  // @ts-expect-error aggregate.model(setter) 返回 Model，不是 Aggregate
  resetAggModel.exec;

  // @ts-expect-error 严格模型不暴露 discriminator
  User.discriminator;
  // @ts-expect-error 严格模型不暴露 discriminators
  User.discriminators;

  // @ts-expect-error countDocuments 未知投影字段
  User.countDocuments({}, { projection: 'nam' });
  // @ts-expect-error estimatedDocumentCount 未知排序字段
  User.estimatedDocumentCount({ sort: 'nam' });
  // @ts-expect-error distinct 未知 select 字段
  User.distinct('name', {}, { select: 'nam' });
  // @ts-expect-error updateOne 未知投影字段
  User.updateOne({ name: 'neo' }, { $set: { age: 1 } }, { projection: 'nam' });
  // @ts-expect-error updateMany 未知排序字段
  User.updateMany({ role: 'user' }, { $inc: { age: 1 } }, { sort: 'nam' });
  // @ts-expect-error deleteOne 未知投影字段
  User.deleteOne({ name: 'neo' }, { projection: 'nam' });
  // @ts-expect-error deleteMany 未知 select 字段
  User.deleteMany({ active: false }, { select: 'nam' });
  User.replaceOne(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    // @ts-expect-error replaceOne 未知投影字段
    { projection: 'nam' },
  );
  // @ts-expect-error Query.countDocuments 未知投影字段
  User.find().countDocuments({}, { projection: 'nam' });
  // @ts-expect-error Query.updateOne 未知排序字段
  User.find().updateOne({ name: 'neo' }, { $set: { age: 1 } }, { sort: 'nam' });
  // @ts-expect-error Query.deleteOne 未知 select 字段
  User.find().deleteOne({ name: 'neo' }, { select: 'nam' });
  // @ts-expect-error Query.distinct 未知投影字段
  User.find().distinct('name', {}, { projection: 'nam' });
  User.find().replaceOne(
    { name: 'neo' },
    {
      name: 'neo',
      bio: null,
      role: 'user',
      active: true,
      owner: new mongo.ObjectId(),
      amount: new mongo.Decimal128('1'),
      when: new Date(),
      tags: [],
      scores: [],
      profile: { bio: 'hi', geo: { lat: 1, lng: 2 } },
      items: [],
      extra: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    // @ts-expect-error Query.replaceOne 未知投影字段
    { projection: 'nam' },
  );

  const bothOrders = await User.find()
    .setOptions({ select: { age: 1 }, projection: { name: 1 } })
    .lean();
  expectType<string>(bothOrders[0]!.name);
  // @ts-expect-error projection 与 select 键顺序不定，不能保证 age
  bothOrders[0]!.age;
  const guaranteed = await User.find()
    .setOptions({ projection: { name: 1, age: 1 }, select: { name: 1 } })
    .lean();
  expectType<string>(guaranteed[0]!.name);
  expectType<number | undefined>(guaranteed[0]!.age);
  // @ts-expect-error select 合并后仍不应带回 role
  guaranteed[0]!.role;

  const LeanAgg = defineMongooseModel('typed_query_agg_schema_lean', {
    schemas: { name: field.string() },
    lean: true,
  });
  const leanAggFound = await LeanAgg.aggregate().project({ name: 1 }).model().find();
  // @ts-expect-error schema lean 模型经 aggregate().model() 仍返回普通对象
  leanAggFound[0]!.save;

  const mergedSelect = await User.find().select({ name: 1 }).select({ age: 1 }).lean();
  expectType<string>(mergedSelect[0]!.name);
  expectType<number | undefined>(mergedSelect[0]!.age);
  // @ts-expect-error 连续 select 合并后不应再有 role
  mergedSelect[0]!.role;
  const mergedSetOptions = await User.find()
    .select({ name: 1 })
    .setOptions({ select: { age: 1 } })
    .lean();
  expectType<string>(mergedSetOptions[0]!.name);
  expectType<number | undefined>(mergedSetOptions[0]!.age);

  // @ts-expect-error 严格 Query 不暴露 model
  User.find().model;
  // @ts-expect-error 严格 Query 不暴露 toConstructor
  User.find().toConstructor;

  const foundDoc = await User.findOne({ name: 'neo' });
  // @ts-expect-error 严格 Document 不暴露 model
  foundDoc?.model;
  // @ts-expect-error 严格 Document 不暴露 $model
  foundDoc?.$model;

  const explained = await User.find({ name: 'neo' }).explain();
  expectType<mongo.Document>(explained.queryPlanner);
  // @ts-expect-error explain 结果没有文档字段
  explained.name;
  const explainedOne = await User.findOne({ name: 'neo' }).explain('queryPlanner');
  expectType<mongo.Document>(explainedOne.queryPlanner);
  const restored = await User.find({ name: 'neo' }).explain().explain(false);
  expectType<string>(restored[0]!.name);
  const optionExplained = await User.find({ name: 'neo' }, null, { explain: true });
  expectType<mongo.Document>(optionExplained.queryPlanner);
  const optionOff = await User.find({ name: 'neo' }, null, { explain: false });
  expectType<string>(optionOff[0]!.name);
  const setOptionsExplained = await User.find({ name: 'neo' }).setOptions({
    explain: true,
  });
  expectType<mongo.Document>(setOptionsExplained.queryPlanner);
  const updatedExplain = await User.updateOne(
    { name: 'neo' },
    { $set: { age: 1 } },
    { explain: true },
  );
  expectType<mongo.Document>(updatedExplain.queryPlanner);
  const countedExplain = await User.find({ name: 'neo' }).countDocuments().explain();
  expectType<number>(countedExplain);
  const aggExplain = await User.aggregate([{ $match: { name: 'neo' } }]).explain();
  expectType<mongo.Document>(aggExplain.queryPlanner);
  const chainedExplain = await User.find({ name: 'neo' }).explain().select({ name: 1 });
  expectType<mongo.Document>(chainedExplain.queryPlanner);
  const modifyExplain = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 1 } },
  ).explain();
  expectType<null>(modifyExplain);
  const modelModifyExplain = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 1 } },
    { explain: true },
  );
  expectType<null>(modelModifyExplain);
  const modelDeleteExplain = await User.findOneAndDelete(
    { name: 'neo' },
    { explain: true },
  );
  expectType<null>(modelDeleteExplain);
  const modifyMetaExplain = await User.findOneAndUpdate(
    { name: 'neo' },
    { $set: { age: 1 } },
    { includeResultMetadata: true },
  ).explain();
  expectType<undefined>(modifyMetaExplain);
  const countedExplainPair = await User.findAndCount({ name: 'neo' }, null, {
    limit: 10,
    sort: { name: 1 },
    explain: true,
  });
  expectType<mongo.Document>(countedExplainPair[0].queryPlanner);
  expectType<number>(countedExplainPair[1]);
  const chainedCountExplain = await User.find({ name: 'neo' })
    .sort({ name: 1 })
    .limit(10)
    .explain()
    .findAndCount();
  expectType<mongo.Document>(chainedCountExplain[0].queryPlanner);
  const chainedCountExplainBool = await User.find({ name: 'neo' })
    .sort({ name: 1 })
    .limit(10)
    .setOptions({ explain: true as boolean })
    .findAndCount();
  expectType<
    TypeEqual<
      Extract<
        (typeof chainedCountExplainBool)[0],
        { queryPlanner: unknown }
      > extends never
        ? false
        : true,
      true
    >
  >(true);
}

// hydrate defaults:false 嵌套 default；Query / Aggregate / Document 返回 this 后仍保持严格类型
{
  const NestedDefault = defineMongooseModel('typed_query_hydrate_defaults_off', {
    schemas: {
      name: field.string(),
      role: field.string().default('user'),
      tags: field.array(field.string()),
      items: field.array({
        sku: field.string(),
        qty: field.number().default(1),
      }),
      profile: {
        bio: field.string(),
        city: field.string().default('sz'),
      },
    },
  });
  const nestedOff = NestedDefault.hydrate(
    {
      name: 'neo',
      items: [{ sku: 'x' }],
      profile: { bio: 'hi' },
    },
    null,
    { defaults: false },
  );
  expectType<TypeEqual<typeof nestedOff.role, string | undefined>>(true);
  expectType<TypeEqual<typeof nestedOff.tags, string[] | undefined>>(true);
  expectType<
    TypeEqual<NonNullable<(typeof nestedOff.items)[0]>['qty'], number | undefined>
  >(true);
  expectType<TypeEqual<typeof nestedOff.profile.city, string | undefined>>(true);
  const nestedOn = NestedDefault.hydrate({
    name: 'neo',
    items: [{ sku: 'x' }],
    profile: { bio: 'hi' },
  });
  expectType<string>(nestedOn.role);
  expectType<string[]>(nestedOn.tags);
  expectType<number>(nestedOn.items[0]!.qty);
  expectType<string>(nestedOn.profile.city);

  const afterMaxTime = await User.find().maxTimeMS(1000).select({ name: 1, role: 1 });
  expectType<TypeEqual<(typeof afterMaxTime)[0]['role'], string>>(true);
  // @ts-expect-error maxTimeMS 之后 select 仍丢掉未选字段
  afterMaxTime[0]!.age;
  const afterSessionLean = await User.find().session(null).lean();
  expectType<TypeEqual<(typeof afterSessionLean)[0]['role'], string | undefined>>(true);
  // @ts-expect-error session 之后 where 仍检查路径
  User.find().session(null).where('nam');
  User.find()
    .allowDiskUse(true)
    .batchSize(10)
    .clone()
    .collation({ locale: 'en' })
    .comment('typed')
    .j(true)
    .read('primary')
    .readConcern('majority')
    .sanitizeProjection(true)
    .schemaLevelProjections(true)
    .tailable()
    .w(1)
    .wtimeout(1000)
    .error(null)
    .pre(() => undefined)
    .post(() => undefined)
    .where('name');
  const queryError = User.find().error();
  expectType<Error | null>(queryError);

  const afterAggSession = await User.aggregate()
    .session(null)
    .allowDiskUse(true)
    .collation({ locale: 'en' })
    .read('primary')
    .readConcern('majority')
    .option({ allowDiskUse: true })
    .match({ name: 'neo' })
    .project({ name: 1, role: 1 });
  expectType<string>(afterAggSession[0]!.name);
  // @ts-expect-error session 之后 project 仍检查字段
  afterAggSession[0]!.nam;
  // @ts-expect-error session 之后 match 仍检查字段
  User.aggregate().session(null).match({ nam: 'neo' });

  const cloned = User.hydrate({
    name: 'neo',
    owner: '507f1f77bcf86cd799439011',
  })
    .$clone()
    .increment()
    .$clearModifiedPaths();
  cloned.save;
  expectType<TypeEqual<typeof cloned.role, string>>(true);
  cloned.$timestamps(false);
  cloned.init({ name: 'neo' });
  cloned.$init({ name: 'neo' });
  cloned.$restoreModifiedPathsSnapshot({});
  // @ts-expect-error clone 之后 set 仍检查路径
  cloned.set('nam', 'neo');

  const saved = await User.hydrate({
    name: 'neo',
    owner: '507f1f77bcf86cd799439011',
  }).save();
  saved.save;
  expectType<TypeEqual<typeof saved.role, string>>(true);
  // @ts-expect-error save 之后 set 仍检查路径
  saved.set('nam', 'neo');
  const depopulated = saved.depopulate('owner');
  expectType<TypeEqual<typeof depopulated.role, string>>(true);
  // @ts-expect-error depopulate 之后 set 仍检查路径
  depopulated.set('nam', 'neo');
  const asserted = saved.$assertPopulated('owner');
  expectType<TypeEqual<typeof asserted.role, string>>(true);
  // @ts-expect-error $assertPopulated 之后 set 仍检查路径
  asserted.set('nam', 'neo');
  // @ts-expect-error depopulate 未知路径
  saved.depopulate('nam');
  // @ts-expect-error $assertPopulated 未知路径
  saved.$assertPopulated('nam');

  const rebound = User.useConnection(conn);
  rebound.find({ name: 'neo' });
  // @ts-expect-error useConnection 之后 find 仍检查字段
  rebound.find({ nam: 'neo' });
  // @ts-expect-error useConnection 之后 where 仍检查路径
  rebound.find().where('nam');

  const initialized = User.init();
  expectType<Promise<void>>(initialized);
  // @ts-expect-error Model.init 不返回文档
  initialized.then((doc) => doc.save());

  saved.$isModified('role');
  saved.isSelected('name');
  saved.$populated('owner');
  // @ts-expect-error $isModified 未知路径
  saved.$isModified('nam');
  // @ts-expect-error isSelected 未知路径
  saved.isSelected('nam');
  // @ts-expect-error invalidate 未知路径
  saved.invalidate('nam', 'bad');
  saved.validate(['name']);
  saved.validate({ pathsToSkip: ['role'] });
  saved.$validate(['owner']);
  saved.$getChanges();
  // @ts-expect-error validate 未知路径
  saved.validate(['nam']);
  // @ts-expect-error $validate 未知路径
  saved.$validate(['nam']);
  // @ts-expect-error 严格文档不暴露废弃的 validateSync
  saved.validateSync;
  // @ts-expect-error 严格文档不暴露废弃的 getChanges
  saved.getChanges;
  // @ts-expect-error validate pathsToSkip 未知路径
  saved.validate({ pathsToSkip: ['nam'] });
  // @ts-expect-error $ignore 未知路径
  saved.$ignore('nam');
  // @ts-expect-error $populated 未知路径
  saved.$populated('nam');
  // @ts-expect-error 严格文档不暴露 $parent
  saved.$parent;
}

// Map / UUID 的写入、过滤和点路径
{
  const Mapped = defineMongooseModel('typed_query_map_uuid', {
    schemas: {
      bag: field.map(field.number()),
      uuid: field.uuid(),
    },
  });
  const uuid = '550e8400-e29b-41d4-a716-446655440000';
  Mapped.create({ bag: { a: 1 }, uuid });
  Mapped.create({ bag: new Map([['a', 1]]), uuid: new mongo.UUID(uuid) });
  Mapped.find({ uuid });
  Mapped.find({ uuid: new mongo.UUID(uuid) });
  Mapped.find({ bag: { a: 1 } });
  Mapped.find({ 'bag.a': 1 });
  Mapped.updateOne({ uuid }, { $set: { uuid, 'bag.a': 2 } });
  Mapped.find().select({ 'bag': 1, 'uuid': 1, 'bag.a': 1 });
  const mappedLean = await Mapped.find().lean();
  expectType<TypeEqual<(typeof mappedLean)[0]['bag'], { [key: string]: number }>>(true);

  // @ts-expect-error Map 值类型不匹配
  Mapped.find({ bag: { a: 'x' } });
  // @ts-expect-error UUID 不能当嵌套对象
  Mapped.find({ uuid: { $near: {} } });
}

// 真实业务模型：自定义 timestamps、optional+nullable、indexes、`$in` 不能触发 TS2589
{
  const ArticleModel = defineMongooseModel('typed_query_article', {
    schemas: {
      title: field.string(),
      content: field.string(),
      summary: field.string().optional().nullable(),
      published: field.boolean().default(false),
      tags: field.array(field.string()).optional().nullable(),
    },
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    indexes: [{ fields: { title: 1 } }],
  });

  ArticleModel.find({
    title: { $in: ['1', '2'] },
  });
  ArticleModel.find({});
  ArticleModel.find({ title: '1' });
  ArticleModel.find({ summary: null });
  ArticleModel.find({ summary: { $in: [null, '摘要'] } });
  ArticleModel.find({ published: false });
  ArticleModel.find({ tags: 'ts' });
  ArticleModel.find({ tags: { $in: ['ts', 'js'] } });
  ArticleModel.find({ tags: null });
  ArticleModel.find({ created_at: { $gte: new Date() } });
  ArticleModel.find({ updated_at: new Date() });
  ArticleModel.find({ $and: [{ title: { $in: ['1'] } }, { published: true }] });
  ArticleModel.find({ $expr: { $eq: ['$title', '1'] } });
  ArticleModel.find({ title: { $in: ['1', '2'] } })
    .sort({ title: 1, created_at: -1 })
    .select({ title: 1, created_at: 1 });
  ArticleModel.find().sort('title');
  ArticleModel.find().select('title created_at');

  const articleFilter: MongooseFilter<{
    title: string;
    content: string;
    summary?: string | null;
    published: boolean;
    tags?: string[] | null;
    created_at: Date;
    updated_at: Date;
    _id: mongo.ObjectId;
  }> = { title: { $in: ['1', '2'] } };
  void articleFilter;
  type TitleCond = NonNullable<
    MongooseFilter<{
      title: string;
      content: string;
      summary?: string | null;
      published: boolean;
      tags?: string[] | null;
      created_at: Date;
      updated_at: Date;
    }>['title']
  >;
  expectType<true>(true as string extends TitleCond ? true : false);
  expectType<true>(true as { $in: readonly string[] } extends TitleCond ? true : false);
  expectType<false>(false as number extends TitleCond ? true : false);

  const found = await ArticleModel.find({ title: { $in: ['1', '2'] } });
  expectType<string>(found[0]!.title);
  expectType<string>(found[0]!.content);
  expectType<boolean>(found[0]!.published);
  expectType<Date>(found[0]!.created_at);
  expectType<Date>(found[0]!.updated_at);
  found[0]!.save;
  const leaned = await ArticleModel.find({ title: { $in: ['1', '2'] } }).lean();
  expectType<string>(leaned[0]!.title);
  expectType<string | null | undefined>(leaned[0]!.summary);
  expectType<boolean | undefined>(leaned[0]!.published);
  expectType<string[] | null | undefined>(leaned[0]!.tags);
  expectType<Date>(leaned[0]!.created_at);
  expectType<Date>(leaned[0]!.updated_at);

  ArticleModel.aggregate([
    { $match: { title: { $in: ['1', '2'] } } },
    { $addFields: { label: '$title', upper: { $toUpper: '$title' } } },
  ]);
  ArticleModel.aggregate([{ $set: { upper: { $toUpper: '$title' } } }]);
  ArticleModel.aggregate().addFields({ upper: { $toUpper: '$title' } });
  ArticleModel.aggregate([{ $sort: { created_at: -1 } }]);

  // @ts-expect-error $in 元素类型错误
  ArticleModel.find({ title: { $in: [1] } });
  // @ts-expect-error 未知字段
  ArticleModel.find({ titl: '1' });
  // @ts-expect-error 自定义 timestamps 后默认名不可用
  ArticleModel.find({ createdAt: new Date() });
  // @ts-expect-error tags 元素不能是数字
  ArticleModel.find({ tags: { $in: [1] } });
  // @ts-expect-error published 不能查字符串
  ArticleModel.find({ published: 'yes' });
  // @ts-expect-error $expr 未知算子
  ArticleModel.find({ $expr: { $nope: 1 } });
  // @ts-expect-error $eq 表达式需要二元组
  ArticleModel.find({ $expr: { $eq: 1 } });
  // @ts-expect-error $expr 未知字段路径
  ArticleModel.find({ $expr: { $eq: ['$titl', '1'] } });
  // @ts-expect-error $addFields 未知字段路径
  ArticleModel.aggregate([{ $addFields: { label: '$nope' } }]);
  // @ts-expect-error $addFields 未知表达式算子
  ArticleModel.aggregate([{ $addFields: { bad: { $nope: 1 } } }]);
  // @ts-expect-error $addFields 表达式算子参数形状错误
  ArticleModel.aggregate([{ $addFields: { bad: { $eq: 1 } } }]);
  // @ts-expect-error sort 未知字段
  ArticleModel.find({ title: { $in: ['1'] } }).sort({ titl: 1 });
  // @ts-expect-error select 未知字段
  ArticleModel.find().select({ titl: 1 });
  // @ts-expect-error 不能查 __v
  ArticleModel.find({ __v: 0 });
}
