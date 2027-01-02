import { mongo } from 'mongoose';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  type MongooseFilter,
  type QueryDocument,
  field,
} from '../src';

const User = defineMongooseModel('typed_query_combo_user', {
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
  createdAt: Date;
  updatedAt: Date;
}>;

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
  createdAt: new Date(),
  updatedAt: new Date(),
};

const comboFilter = {
  'name': { $in: ['neo', 'trinity'], $regex: /^n/ },
  'age': { $gte: 18, $lt: 60, $nin: [0] },
  'bio': { $in: [null, 'hi'] },
  'role': { $in: ['user', 'admin'] },
  'active': true,
  'owner': { $in: [new mongo.ObjectId(), '507f1f77bcf86cd799439011'] },
  'amount': { $gte: 1 },
  'when': { $gte: new Date('2026-01-01') },
  'tags': { $all: ['ts'], $elemMatch: { $regex: /^t/ } },
  'scores': { $elemMatch: { $gte: 1, $lte: 10 } },
  'profile.city': { $exists: true },
  'items': { $elemMatch: { sku: 'a', qty: { $gt: 0 } } },
  '$and': [{ createdAt: { $gte: new Date() } }],
  '$or': [{ role: 'admin' }, { active: true }],
  '$nor': [{ bio: null }],
} as const;

// 字段类型 × 等值 / 比较 / 集合 / 字符串 / 数组算子
{
  User.find({ name: 'neo' });
  User.find({ name: { $eq: 'neo', $ne: 'x', $in: ['neo'], $nin: ['x'] } });
  User.find({ name: { $gt: 'a', $gte: 'a', $lt: 'z', $lte: 'z' } });
  User.find({ name: { $regex: /neo/, $options: 'i', $not: /x/ } });
  User.find({ name: { $exists: true, $type: 'string' } });
  User.find({ name: /neo/ });
  User.find({ $and: [{ $or: [{ $and: [{ name: /neo/ }] }] }] });

  User.find({ age: 18 });
  User.find({ age: null });
  User.find({ age: { $eq: 18, $ne: 0, $in: [18, 21], $nin: [0] } });
  User.find({ age: { $gt: 1, $gte: 18, $lt: 60, $lte: 60 } });
  User.find({ age: { $mod: [2, 0], $bitsAllSet: 1, $exists: true } });

  User.find({ active: true });
  User.find({ active: { $eq: true, $ne: false, $in: [true, false], $nin: [false] } });
  User.find({ active: { $exists: true, $type: 'bool' } });

  User.find({ bio: null });
  User.find({ bio: /hi/ });
  User.find({ bio: { $eq: /hi/, $ne: 'x', $in: [null, 'hi', /hi/], $nin: [null] } });
  User.find({ bio: { $regex: /hi/, $exists: true, $type: ['string', 'null'] } });
  User.where('bio', /hi/);

  User.find({ owner: new mongo.ObjectId() });
  User.find({ owner: '507f1f77bcf86cd799439011' });
  User.find({
    owner: {
      $gte: new mongo.ObjectId(),
      $in: [new mongo.ObjectId(), '507f1f77bcf86cd799439011'],
    },
  });

  User.find({ amount: new mongo.Decimal128('1.5') });
  User.find({ amount: { $gte: '1', $lt: 9, $in: [1, '1.5'] } });

  User.find({ when: new Date() });
  User.find({ when: { $gte: '2026-01-01', $lt: 0, $in: [new Date(), '2026-01-01'] } });

  User.find({ tags: 'ts' });
  User.find({ tags: ['ts', 'js'] });
  User.find({ tags: { $eq: ['ts'], $all: ['ts'], $size: 2, $in: ['ts', ['ts']] } });
  User.find({ tags: { $elemMatch: { $eq: 'ts', $regex: /^t/ }, $nin: ['x'] } });
  User.find({ 'tags.0': { $regex: /^t/, $in: ['ts'] } });

  User.find({ scores: { $gte: 1, $all: [1, 2], $size: 2 } });
  User.find({ 'scores.1': { $gt: 0, $in: [1, 2] } });

  User.find({ profile: { bio: 'hi', city: 'sz', geo: { lat: 1, lng: 2 } } });
  User.find({ 'profile.bio': { $regex: /h/, $in: ['hi'] } });
  User.find({ 'profile.city': null });
  User.find({ 'profile.city': /sz/ });
  User.find({ 'profile.city': { $regex: /^s/, $in: [null, 'sz'] } });
  User.find({ 'profile.geo.lat': { $gte: 0, $lt: 90 } });
  User.find({ items: { sku: 'a', qty: { $gte: 1 } } });
  User.find({ 'items.0.sku': { $in: ['a', 'b'] } });
  User.find({ createdAt: { $gte: new Date(), $lt: new Date() } });
  User.find({ _id: { $in: [new mongo.ObjectId(), '507f1f77bcf86cd799439011'] } });

  // @ts-expect-error 字符串字段不能当数字
  User.find({ name: 1 });
  // @ts-expect-error 字符串字段不能 $mod
  User.find({ name: { $mod: [2, 0] } });
  // @ts-expect-error 数字字段不能当字符串
  User.find({ age: '18' });
  // @ts-expect-error 数字比较不能用字符串
  User.find({ age: { $gt: '18' } });
  // @ts-expect-error 布尔字段不能 $gt
  User.find({ active: { $gt: true } });
  // @ts-expect-error 布尔字段不能 $regex
  User.find({ active: { $regex: /x/ } });
  // @ts-expect-error 非空字符串不能查 null
  User.find({ name: null });
  // @ts-expect-error $in 元素类型错误
  User.find({ age: { $in: ['18'] } });
  // @ts-expect-error $nin 元素类型错误
  User.find({ tags: { $nin: [1] } });
  // @ts-expect-error $all 元素类型错误
  User.find({ scores: { $all: ['1'] } });
  // @ts-expect-error $size 必须是数字
  User.find({ tags: { $size: '2' } });
  // @ts-expect-error 非数组不能 $all
  User.find({ name: { $all: ['neo'] } });
  // @ts-expect-error 非数组不能 $elemMatch
  User.find({ name: { $elemMatch: { $eq: 'neo' } } });
  // @ts-expect-error ObjectId 不能当数字
  User.find({ owner: 1 });
  // @ts-expect-error Date 不能当布尔
  User.find({ when: true });
  // @ts-expect-error Decimal128 不能当布尔
  User.find({ amount: true });
  // @ts-expect-error 未知算子
  User.find({ name: { $foo: 1 } });
  // @ts-expect-error 点路径类型错误
  User.find({ 'profile.geo.lat': '1' });
  // @ts-expect-error 数组下标未知字段
  User.find({ 'items.0.missing': 1 });
}

// 多字段、逻辑算子、点路径、数组下标交叉
{
  User.find(comboFilter);
  User.find({
    name: 'neo',
    age: { $gte: 18 },
    $and: [
      { $or: [{ role: 'admin' }, { active: true }] },
      { $nor: [{ bio: null }] },
      { tags: { $in: ['ts'] } },
    ],
    $or: [{ 'profile.city': 'sz' }, { 'items.0.qty': { $gt: 0 } }],
    $expr: { $and: [{ $gte: ['$age', 18] }, { $eq: ['$name', 'neo'] }] },
  });
  User.find({
    $and: [{ $and: [{ name: { $in: ['neo'] } }, { age: { $exists: true } }] }],
  });
  User.find({
    items: {
      $elemMatch: {
        $and: [{ sku: { $in: ['a'] } }, { qty: { $gte: 1 } }],
        $or: [{ sku: 'b' }, { qty: 0 }],
      },
    },
  });

  const filter: MongooseFilter<Doc> = {
    name: { $in: ['neo'] },
    age: { $gte: 18 },
    tags: { $all: ['ts'] },
  };
  void filter;
  type NameCond = NonNullable<MongooseFilter<Doc>['name']>;
  type AgeCond = NonNullable<MongooseFilter<Doc>['age']>;
  type TagsCond = NonNullable<MongooseFilter<Doc>['tags']>;
  expectType<true>(true as { $in: readonly string[] } extends NameCond ? true : false);
  expectType<true>(true as { $gte: number } extends AgeCond ? true : false);
  expectType<true>(true as { $all: readonly string[] } extends TagsCond ? true : false);
  expectType<false>(false as number extends NameCond ? true : false);

  // @ts-expect-error 组合条件里混入未知字段
  User.find({ name: { $in: ['neo'] }, nam: 'x' });
  // @ts-expect-error 组合条件里字段类型错误
  User.find({ name: { $in: ['neo'] }, age: '18' });
  // @ts-expect-error $and 内组合条件未知字段
  User.find({ $and: [{ name: { $in: ['neo'] }, nam: 'x' }] });
  // @ts-expect-error $or 内组合条件类型错误
  User.find({ $or: [{ age: { $in: ['18'] } }] });
  // @ts-expect-error $nor 内未知点路径
  User.find({ $nor: [{ 'profile.nope': 1 }] });
  // @ts-expect-error $elemMatch 组合未知键
  User.find({ items: { $elemMatch: { sku: { $in: ['a'] }, nope: 1 } } });
}

// 同一组合 filter 必须能进所有查询入口
{
  User.find(comboFilter);
  User.findOne(comboFilter);
  User.countDocuments(comboFilter);
  User.exists(comboFilter);
  User.distinct('name', comboFilter);
  User.distinct('profile.city', comboFilter);
  User.where(comboFilter);
  User.updateOne(comboFilter, { $set: { active: false } });
  User.updateMany(comboFilter, { $inc: { age: 1 } });
  User.deleteOne(comboFilter);
  User.deleteMany(comboFilter);
  User.replaceOne(comboFilter, replacement);
  User.findOneAndUpdate(comboFilter, { $set: { age: 20 } });
  User.findOneAndDelete(comboFilter);
  User.findOneAndReplace(comboFilter, replacement);
  User.findByIdAndUpdate('507f1f77bcf86cd799439011', { $set: { age: 21 } });
  User.findAndCount(comboFilter, null, { limit: 10, sort: { name: 1 } });
  User.aggregate([{ $match: comboFilter }]);
  User.aggregate().match(comboFilter);
  User.bulkWrite([
    { updateOne: { filter: comboFilter, update: { $set: { age: 1 } } } },
    { updateMany: { filter: comboFilter, update: { $inc: { age: 1 } } } },
    { deleteOne: { filter: comboFilter } },
    { deleteMany: { filter: comboFilter } },
    { replaceOne: { filter: comboFilter, replacement } },
  ]);
  User.find().find(comboFilter);
  User.find().countDocuments(comboFilter);
  User.find().updateOne(comboFilter, { $set: { age: 2 } });
  User.find().deleteMany(comboFilter);

  const counted = await User.countDocuments(comboFilter);
  expectType<TypeEqual<typeof counted, number>>(true);
  const existed = await User.exists(comboFilter);
  expectType<TypeEqual<typeof existed, { _id: mongo.ObjectId } | null>>(true);
  const names = await User.distinct('name', comboFilter);
  expectType<TypeEqual<typeof names, string[]>>(true);
  const cities = await User.distinct('profile.city', comboFilter);
  expectType<TypeEqual<typeof cities, string[]>>(true);

  // @ts-expect-error findOne 组合条件未知字段
  User.findOne({ name: { $in: ['neo'] }, nam: 'x' });
  // @ts-expect-error countDocuments 组合条件类型错误
  User.countDocuments({ age: { $in: ['18'] } });
  // @ts-expect-error exists 组合条件未知字段
  User.exists({ nam: 'neo' });
  // @ts-expect-error distinct 未知路径配组合条件
  User.distinct('nam', comboFilter);
  // @ts-expect-error distinct 合法路径但 filter 未知字段
  User.distinct('name', { nam: 'neo' });
  // @ts-expect-error updateOne 组合条件未知字段
  User.updateOne({ nam: 'neo', age: { $gte: 18 } }, { $set: { age: 1 } });
  // @ts-expect-error updateMany 组合条件类型错误
  User.updateMany({ role: { $in: [1] } }, { $set: { active: false } });
  // @ts-expect-error deleteOne 组合条件未知字段
  User.deleteOne({ nam: 'neo' });
  // @ts-expect-error deleteMany 组合条件类型错误
  User.deleteMany({ active: 'yes' });
  // @ts-expect-error findOneAndUpdate 组合条件未知字段
  User.findOneAndUpdate({ nam: 'neo' }, { $set: { age: 1 } });
  // @ts-expect-error findOneAndDelete 组合条件类型错误
  User.findOneAndDelete({ age: { $in: ['18'] } });
  // @ts-expect-error $match 组合条件未知字段
  User.aggregate([{ $match: { nam: 'neo', age: { $gte: 18 } } }]);
  User.bulkWrite([
    // @ts-expect-error bulkWrite filter 组合条件类型错误
    { updateOne: { filter: { age: { $in: ['18'] } }, update: { $inc: { age: 1 } } } },
  ]);
}

// find / findOne / findById：filter × projection × options × 返回值
{
  const listed = await User.find(comboFilter);
  expectType<TypeEqual<(typeof listed)[0]['name'], string>>(true);
  expectType<TypeEqual<(typeof listed)[0]['age'], number | undefined>>(true);
  expectType<TypeEqual<(typeof listed)[0]['bio'], string | null>>(true);
  listed[0]!.save;

  const listedLean = await User.find(comboFilter).lean();
  expectType<TypeEqual<(typeof listedLean)[0]['name'], string>>(true);
  expectType<TypeEqual<(typeof listedLean)[0]['age'], number | undefined>>(true);
  expectType<TypeEqual<(typeof listedLean)[0]['bio'], string | null | undefined>>(true);
  // @ts-expect-error 组合查询 lean 结果没有 Document 方法
  listedLean[0]!.save;

  const projected = await User.find(comboFilter, { name: 1, age: 1, tags: 1 });
  expectType<TypeEqual<(typeof projected)[0]['name'], string>>(true);
  expectType<TypeEqual<(typeof projected)[0]['age'], number | undefined>>(true);
  expectType<TypeEqual<(typeof projected)[0]['tags'], string[]>>(true);
  // @ts-expect-error 组合查询投影后不应再有 role
  projected[0]!.role;

  const projectedLean = await User.find(
    comboFilter,
    { 'name': 1, 'profile.city': 1 },
    { lean: true },
  );
  expectType<string | undefined>(projectedLean[0]!.name);
  // @ts-expect-error 组合查询 lean 投影后不应再有 role
  projectedLean[0]!.role;
  // @ts-expect-error 组合查询 lean 投影结果没有 Document 方法
  projectedLean[0]!.save;

  const optioned = await User.find(comboFilter, null, {
    lean: true,
    sort: { name: 1, createdAt: -1 },
    limit: 5,
    skip: 1,
  });
  expectType<string>(optioned[0]!.name);

  const one = await User.findOne(comboFilter);
  expectType<string | undefined>(one?.name);
  one?.save;

  const oneProjected = await User.findOne(
    comboFilter,
    { name: 1, role: 1 },
    { lean: true },
  );
  expectType<string | undefined>(oneProjected?.name);
  expectType<string | undefined>(oneProjected?.role);
  // @ts-expect-error findOne 组合查询投影后不应再有 age
  oneProjected?.age;

  const byId = await User.findById(new mongo.ObjectId(), { name: 1, createdAt: 1 });
  expectType<string | undefined>(byId?.name);
  // @ts-expect-error findById 投影后不应再有 role
  byId?.role;

  const pair = await User.findAndCount(
    comboFilter,
    { name: 1 },
    { limit: 5, sort: { name: 1 } },
  );
  expectType<string | undefined>(pair[0][0]!.name);
  expectType<number>(pair[1]);
  // @ts-expect-error findAndCount 投影后不应再有 role
  pair[0][0]!.role;

  // @ts-expect-error 组合查询投影未知字段
  User.find(comboFilter, { nam: 1 });
  // @ts-expect-error 组合查询 sort 选项未知字段
  User.find(comboFilter, null, { sort: { nam: 1 } });
  // @ts-expect-error findAndCount 组合查询必须带 limit
  User.findAndCount(comboFilter, null, { sort: { name: 1 } });
}

// Query 链：where / 比较 / 集合 / 数组 / 排序 / 投影 / lean
{
  User.find(comboFilter)
    .where('age')
    .gte(18)
    .lt(60)
    .in([18, 21, 30])
    .nin([0])
    .where('name')
    .regex(/^n/)
    .where('tags')
    .all(['ts'])
    .size(2)
    .elemMatch({ $eq: 'ts' })
    .where('items')
    .elemMatch({ sku: 'a', qty: { $gt: 0 } })
    .and([{ active: true }])
    .or([{ role: 'admin' }, { role: 'user' }])
    .nor([{ bio: null }])
    .merge({ 'profile.city': { $exists: true } })
    .sort({ name: 1, createdAt: -1 })
    .sort('name')
    .sort([['age', -1]])
    .select({ name: 1, age: 1, tags: 1 })
    .skip(1)
    .limit(10)
    .lean();

  User.find()
    .where('name', { $in: ['neo', 'trinity'] })
    .where('bio', { $regex: /h/, $options: 'i' })
    .where('age', { $gte: 18, $lt: 60 })
    .where('tags', { $all: ['ts'], $size: 2 })
    .sort({ name: 'asc' })
    .select('name age tags')
    .limit(10);

  const chained = await User.find(comboFilter)
    .sort({ name: 1 })
    .select({ name: 1, age: 1 })
    .lean();
  expectType<string | undefined>(chained[0]!.name);
  expectType<number | undefined>(chained[0]!.age);
  // @ts-expect-error 组合链投影后不应再有 role
  chained[0]!.role;
  // @ts-expect-error 组合链 lean 结果没有 Document 方法
  chained[0]!.save;

  const excluded = await User.find(comboFilter).select({ role: 0, active: 0 }).lean();
  expectType<string>(excluded[0]!.name);
  // @ts-expect-error 组合链排除投影后不应再有 role
  excluded[0]!.role;

  const sliced = await User.find(comboFilter).where('tags').slice(2);
  expectType<string[]>(sliced[0]!.tags);

  const oneChain = await User.findOne(comboFilter).select({ name: 1 }).lean().orFail();
  expectType<string>(oneChain.name);
  // @ts-expect-error findOne 组合链投影后不应再有 role
  oneChain.role;

  User.find(comboFilter).sort({ name: 1 }).limit(10).findAndCount();
  User.find(comboFilter).hint({ name: 1 }).maxTimeMS(1000).collation({ locale: 'en' });

  // @ts-expect-error 组合链 where 未知字段
  User.find(comboFilter).where('nam', 'neo');
  // @ts-expect-error 组合链 in 元素类型错误
  User.find().where('age').in(['18']);
  // @ts-expect-error 组合链 sort 未知字段
  User.find(comboFilter).sort({ nam: 1 });
  // @ts-expect-error 组合链 select 未知字段
  User.find(comboFilter).select({ nam: 1 });
  // @ts-expect-error 组合链 and 未知字段
  User.find(comboFilter).and([{ nam: 'neo' }]);
  // @ts-expect-error 组合链 merge 类型错误
  User.find(comboFilter).merge({ age: '18' });
  // @ts-expect-error 未 where 不能单参 gte
  User.find(comboFilter).gte(18);
  // @ts-expect-error size 只能用于数组
  User.find().size('name', 1);
  // @ts-expect-error regex 未知路径
  User.find().regex('nam', /x/);
}

// 聚合：match × sort × project × addFields × group × limit
{
  User.aggregate([
    { $match: comboFilter },
    { $sort: { name: 1, createdAt: -1 } },
    { $project: { name: 1, age: 1, upper: { $toUpper: '$name' } } },
    { $limit: 10 },
    { $skip: 1 },
  ]);
  User.aggregate([
    { $match: { name: { $in: ['neo'] }, tags: { $in: ['ts'] } } },
    { $addFields: { label: '$name', size: { $size: '$tags' } } },
    { $group: { _id: '$role', total: { $sum: 1 }, names: { $push: '$name' } } },
    { $sort: { total: -1 } },
    { $limit: 5 },
  ]);
  User.aggregate()
    .match(comboFilter)
    .sort({ age: -1 })
    .addFields({ upper: { $toUpper: '$name' } })
    .project({ name: 1, upper: 1 })
    .limit(5);

  const matched = await User.aggregate([{ $match: comboFilter }]);
  expectType<string>(matched[0]!.name);

  const projected = await User.aggregate([
    { $match: comboFilter },
    { $project: { name: 1, age: 1 } },
  ]);
  expectType<string>(projected[0]!.name);
  expectType<number | undefined>(projected[0]!.age);
  // @ts-expect-error 组合聚合投影后不应再有 role
  projected[0]!.role;

  const grouped = await User.aggregate([
    { $match: comboFilter },
    { $group: { _id: '$role', total: { $sum: 1 } } },
  ]);
  expectType<string | undefined>(grouped[0]!._id);
  expectType<number>(grouped[0]!.total);

  // @ts-expect-error 组合 $match 未知字段
  User.aggregate([{ $match: comboFilter }, { $match: { nam: 'neo' } }]);
  // @ts-expect-error 组合 $match 类型错误
  User.aggregate([{ $match: { age: { $in: ['18'] } } }]);
  // @ts-expect-error 组合后 $sort 未知字段
  User.aggregate([{ $match: comboFilter }, { $sort: { nam: 1 } }]);
  // @ts-expect-error 组合后 $project 未知字段
  User.aggregate([{ $match: comboFilter }, { $project: { nam: 1 } }]);
  // @ts-expect-error 组合后 $addFields 未知路径
  User.aggregate([{ $match: comboFilter }, { $addFields: { label: '$nam' } }]);
}

// 业务模型组合：自定义 timestamps、optional+nullable、`$in`、链式与写入口
{
  const ArticleModel = defineMongooseModel('typed_query_combo_article', {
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

  const articleCombo = {
    title: { $in: ['1', '2'], $regex: /^1/ },
    content: { $exists: true },
    summary: { $in: [null, '摘要'], $regex: /摘/ },
    published: { $in: [true, false] },
    tags: { $in: ['ts', 'js'] },
    created_at: { $gte: new Date('2026-01-01') },
    $or: [{ published: true }, { tags: null }],
  } as const;

  ArticleModel.find(articleCombo);
  ArticleModel.findOne(articleCombo);
  ArticleModel.countDocuments(articleCombo);
  ArticleModel.exists(articleCombo);
  ArticleModel.distinct('title', articleCombo);
  ArticleModel.updateOne(articleCombo, { $set: { published: true } });
  ArticleModel.updateMany(articleCombo, { $set: { summary: null } });
  ArticleModel.deleteMany(articleCombo);
  ArticleModel.findOneAndUpdate(articleCombo, { $inc: {} });
  ArticleModel.findAndCount(
    articleCombo,
    { title: 1 },
    { limit: 10, sort: { title: 1 } },
  );
  ArticleModel.where(articleCombo);
  ArticleModel.aggregate([{ $match: articleCombo }]);

  ArticleModel.find(articleCombo)
    .where('title')
    .in(['1', '2'])
    .where('tags')
    .all(['ts'])
    .sort({ title: 1, created_at: -1 })
    .select({ title: 1, summary: 1, created_at: 1 })
    .skip(0)
    .limit(20)
    .lean();

  ArticleModel.find({ summary: /摘/, tags: null });
  ArticleModel.where('summary', /摘/);
  ArticleModel.find({ summary: null, tags: { $all: ['ts'], $size: 1 } });

  const articleFound = await ArticleModel.find(articleCombo);
  expectType<TypeEqual<(typeof articleFound)[0]['title'], string>>(true);
  expectType<TypeEqual<(typeof articleFound)[0]['published'], boolean>>(true);
  expectType<TypeEqual<(typeof articleFound)[0]['created_at'], Date>>(true);
  articleFound[0]!.save;

  const articleLean = await ArticleModel.find(articleCombo).lean();
  expectType<TypeEqual<(typeof articleLean)[0]['summary'], string | null | undefined>>(
    true,
  );
  expectType<TypeEqual<(typeof articleLean)[0]['tags'], string[] | null | undefined>>(
    true,
  );
  expectType<TypeEqual<(typeof articleLean)[0]['published'], boolean | undefined>>(true);

  const articleProjected = await ArticleModel.find(
    articleCombo,
    { title: 1, created_at: 1 },
    { lean: true, sort: { created_at: -1 }, limit: 10 },
  );
  expectType<string | undefined>(articleProjected[0]!.title);
  expectType<Date | undefined>(articleProjected[0]!.created_at);
  // @ts-expect-error 业务模型组合投影后不应再有 content
  articleProjected[0]!.content;

  const articleChain = await ArticleModel.find({ title: { $in: ['1', '2'] } })
    .sort({ title: 1 })
    .select({ title: 1, published: 1 })
    .lean();
  expectType<string | undefined>(articleChain[0]!.title);
  expectType<boolean | undefined>(articleChain[0]!.published);
  // @ts-expect-error 业务模型链式投影后不应再有 content
  articleChain[0]!.content;

  ArticleModel.aggregate([
    { $match: articleCombo },
    { $sort: { created_at: -1 } },
    { $addFields: { upper: { $toUpper: '$title' } } },
    { $project: { title: 1, upper: 1 } },
    { $limit: 10 },
  ]);
  const articleAgg = await ArticleModel.aggregate([
    { $match: { title: { $in: ['1', '2'] } } },
    { $project: { title: 1, upper: { $toUpper: '$title' } } },
  ]);
  expectType<string>(articleAgg[0]!.title);
  expectType<string>(articleAgg[0]!.upper);
  // @ts-expect-error 业务模型聚合投影后不应再有 content
  articleAgg[0]!.content;

  // @ts-expect-error 业务模型组合 $in 元素类型错误
  ArticleModel.find({ title: { $in: [1] }, published: true });
  // @ts-expect-error 业务模型组合未知字段
  ArticleModel.findOne({ titl: '1', published: false });
  // @ts-expect-error 业务模型 count 不能查默认 timestamps 名
  ArticleModel.countDocuments({ createdAt: new Date() });
  // @ts-expect-error 业务模型 update 组合条件类型错误
  ArticleModel.updateOne({ published: 'yes' }, { $set: { published: true } });
  // @ts-expect-error 业务模型链式 sort 未知字段
  ArticleModel.find(articleCombo).sort({ createdAt: -1 });
  // @ts-expect-error 业务模型链式 select 未知字段
  ArticleModel.find(articleCombo).select({ createdAt: 1 });
  // @ts-expect-error 业务模型 $match 组合未知字段
  ArticleModel.aggregate([{ $match: { titl: { $in: ['1'] } } }]);
  // @ts-expect-error 业务模型不能查 __v
  ArticleModel.find({ __v: 0, title: { $in: ['1'] } });
}

// timestamps / lean / 自定义 _id 模型上的同一套组合
{
  const plain = defineMongooseModel('typed_query_combo_plain', {
    schemas: { name: field.string(), age: field.number() },
    timestamps: false,
  });
  plain.find({ name: { $in: ['neo'] }, age: { $gte: 18 } });
  plain
    .find({ name: { $in: ['neo'] } })
    .sort({ name: 1 })
    .select({ name: 1, age: 1 });
  // @ts-expect-error 关闭 timestamps 后组合查询不能带 createdAt
  plain.find({ name: { $in: ['neo'] }, createdAt: new Date() });

  const custom = defineMongooseModel('typed_query_combo_custom_ts', {
    schemas: { name: field.string() },
    timestamps: { createdAt: 'created_at', updatedAt: false },
  });
  custom.find({ name: { $in: ['neo'] }, created_at: { $gte: new Date() } });
  custom
    .find({ created_at: { $gte: new Date() } })
    .sort({ created_at: -1 })
    .select({
      name: 1,
      created_at: 1,
    });
  // @ts-expect-error 自定义 timestamps 后组合查询不能用 createdAt
  custom.find({ name: 'neo', createdAt: new Date() });

  const customId = defineMongooseModel('typed_query_combo_custom_id', {
    schemas: { _id: field.string(), name: field.string() },
  });
  customId.find({ _id: { $in: ['a', 'b'] }, name: { $regex: /^n/ } });
  customId.findById('a', { name: 1 });
  customId.findOneAndUpdate({ _id: { $in: ['a'] } }, { $set: { name: 'neo' } });
  // @ts-expect-error 自定义 string _id 的 $in 不能混数字
  customId.find({ _id: { $in: [1] } });

  const leanSchema = defineMongooseModel('typed_query_combo_lean', {
    schemas: { name: field.string(), age: field.number().optional() },
    lean: true,
  });
  const leanRows = await leanSchema.find({ name: { $in: ['neo'] }, age: { $gte: 18 } });
  expectType<string>(leanRows[0]!.name);
  // @ts-expect-error schema lean 组合查询结果没有 Document 方法
  leanRows[0]!.save;
  const leanProjected = await leanSchema.find({ name: { $in: ['neo'] } }, { name: 1 });
  expectType<string | undefined>(leanProjected[0]!.name);
  // @ts-expect-error schema lean 组合投影后不应再有 age
  leanProjected[0]!.age;
}

// 根算子 × 字段条件、Query 比较链、写入口返回值
{
  User.find({
    name: { $in: ['neo'], $regex: /^n/ },
    $text: { $search: 'neo', $caseSensitive: false },
    $comment: 'combo',
    $jsonSchema: { required: ['name'] },
    $where: 'this.active',
    $expr: { $gte: ['$age', 18] },
  });
  User.find({
    $and: [{ $text: { $search: 'neo' } }, { active: true }],
    $or: [{ $comment: { note: 'lookup' } }, { role: 'admin' }],
  });
  User.updateOne(comboFilter, [{ $set: { age: 1 } }, { $unset: 'bio' }], {
    updatePipeline: true,
  });
  User.updateMany(comboFilter, [{ $set: { active: false } }], {
    updatePipeline: true,
  });
  User.bulkWrite([
    {
      updateOne: {
        filter: comboFilter,
        update: [{ $set: { age: 2 } }],
      },
    },
    { insertOne: { document: replacement } },
  ]);

  User.find(comboFilter)
    .where('bio')
    .equals(/hi/)
    .where('age')
    .ne(null)
    .gte(18)
    .where('name')
    .equals('neo')
    .where('tags')
    .in(['ts', 'js'] as const)
    .nin(['x'] as const);

  const updated = await User.findOneAndUpdate(
    comboFilter,
    { $set: { age: 20 } },
    { returnDocument: 'after', lean: true },
  );
  expectType<TypeEqual<typeof updated, Awaited<typeof updated>>>(true);
  expectType<string | undefined>(updated?.name);

  const deleted = await User.findOneAndDelete(comboFilter, { lean: true });
  expectType<string | undefined>(deleted?.name);
  // @ts-expect-error findOneAndDelete lean 结果没有 Document 方法
  deleted?.save;

  const replaced = await User.findOneAndReplace(comboFilter, replacement, {
    returnDocument: 'after',
  });
  expectType<string | undefined>(replaced?.name);
  replaced?.save;

  const write = await User.updateOne(comboFilter, { $set: { active: false } });
  expectType<number>(write.matchedCount);

  // @ts-expect-error $text 组合缺少 $search
  User.find({ name: { $in: ['neo'] }, $text: { $language: 'none' } });
  // @ts-expect-error pipeline update 未知字段
  User.updateOne(comboFilter, [{ $set: { nam: 'x' } }], { updatePipeline: true });
  // @ts-expect-error bulkWrite insert 未知字段
  User.bulkWrite([{ insertOne: { document: { ...replacement, nam: 'x' } } }]);
  // @ts-expect-error equals 不能把数字字段写成字符串
  User.find().where('age').equals('18');
}

// 扩展字段组合：literal / enum / bigint / buffer / tuple / anyOf / map / uuid
{
  const Extended = defineMongooseModel('typed_query_combo_extended', {
    schemas: {
      email: field.string().shape('email'),
      status: field.string().enum(['on', 'off']),
      role: field.literal('admin'),
      payload: field.buffer(),
      big: field.bigint(),
      pair: field.tuple([field.string(), field.number()]),
      value: field.anyOf([field.string(), field.number()]),
      tags: field.array(field.literal('admin')),
      bag: field.map(field.number()),
      uuid: field.uuid(),
      note: field.string().optional().nullable(),
    },
  });
  const uuid = '550e8400-e29b-41d4-a716-446655440000';
  const extendedCombo = {
    email: { $regex: /@example\.com$/, $in: ['a@example.com'] },
    status: { $in: ['on', 'off'] },
    role: 'admin',
    payload: { $in: [Buffer.from('a'), 'YQ=='] },
    big: { $gte: 1n, $in: [1n, 2n] },
    pair: ['neo', 18],
    value: { $in: ['ok', 1] },
    tags: { $all: ['admin'], $elemMatch: { $eq: 'admin' } },
    bag: { a: 1 },
    uuid: { $in: [uuid, new mongo.UUID(uuid)] },
    note: { $in: [null, 'x'], $regex: /x/ },
    $or: [{ note: null }, { status: 'on' }],
  } as const;

  Extended.find(extendedCombo);
  Extended.findOne(extendedCombo);
  Extended.countDocuments(extendedCombo);
  Extended.updateOne(extendedCombo, { $set: { status: 'off', note: null } });
  Extended.aggregate([{ $match: extendedCombo }]);
  Extended.find(extendedCombo)
    .where('status')
    .in(['on', 'off'] as const)
    .where('note')
    .equals(/x/)
    .sort({ email: 1, big: -1 })
    .select({ email: 1, role: 1, payload: 1, note: 1 })
    .lean();

  const extendedLean = await Extended.find(extendedCombo).lean();
  expectType<TypeEqual<(typeof extendedLean)[0]['role'], 'admin'>>(true);
  expectType<TypeEqual<(typeof extendedLean)[0]['status'], 'on' | 'off'>>(true);
  expectType<TypeEqual<(typeof extendedLean)[0]['payload'], mongo.Binary>>(true);
  expectType<TypeEqual<(typeof extendedLean)[0]['big'], number | mongo.Long>>(true);
  expectType<TypeEqual<(typeof extendedLean)[0]['note'], string | null | undefined>>(
    true,
  );

  const extendedFound = await Extended.find(extendedCombo);
  expectType<TypeEqual<(typeof extendedFound)[0]['payload'], Buffer>>(true);
  expectType<TypeEqual<(typeof extendedFound)[0]['big'], bigint>>(true);

  // @ts-expect-error 扩展组合 literal 不能写成其它字符串
  Extended.find({ role: 'user', status: { $in: ['on'] } });
  // @ts-expect-error 扩展组合 enum 不能混入未声明取值
  Extended.find({ status: { $in: ['on', 'maybe'] } });
  // @ts-expect-error 扩展组合 bigint 不能当 number
  Extended.find({ big: { $in: [1] } });
  // @ts-expect-error 扩展组合 map 值类型错误
  Extended.find({ bag: { a: '1' }, uuid });
  // @ts-expect-error 扩展组合 tuple 第二项类型错误
  Extended.find({ pair: ['neo', '18'] });
  // @ts-expect-error 扩展组合 anyOf 不能是布尔
  Extended.find({ value: { $in: [true] } });
  // @ts-expect-error 扩展组合 $match 未知字段
  Extended.aggregate([{ $match: { emial: { $regex: /@/ }, status: 'on' } }]);
}
