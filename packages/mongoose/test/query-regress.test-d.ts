import { mongo } from 'mongoose';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  field,
  type MongooseFilter,
  type MongooseProjection,
  type MongooseSort,
  type MongooseUpdate,
  type QueryDocument,
} from '../src';
import type { MongooseUpdateOperators } from '../src/query/update';

const User = defineMongooseModel('typed_query_regress_user', {
  schemas: {
    name: field.string(),
    age: field.number().optional(),
    bio: field.string().nullable(),
    role: field.string().default('user'),
    active: field.boolean(),
    tags: field.array(field.string()),
    scores: field.array(field.number()),
    pair: field.tuple([field.string(), field.number()]),
    matrix: field.array(field.array(field.string())),
    profile: {
      bio: field.string(),
      city: field.string().optional(),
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
  tags: string[];
  scores: number[];
  pair: [string, number];
  matrix: string[][];
  profile: { bio: string } & { city?: string | undefined };
  items: { sku: string; qty: number }[];
  createdAt: Date;
  updatedAt: Date;
}>;

const replacement = {
  name: 'neo',
  bio: null,
  role: 'user',
  active: true,
  tags: [] as string[],
  scores: [] as number[],
  pair: ['neo', 18] as [string, number],
  matrix: [] as string[][],
  profile: { bio: 'hi' },
  items: [] as { sku: string; qty: number }[],
  createdAt: new Date(),
  updatedAt: new Date(),
};

const tagsEq: string[] = ['ts'];
const tagsReadonly: readonly string[] = ['ts'];
const tagsConst = ['ts', 'js'] as const;
const pairConst = ['neo', 18] as const;
const matrixConst = [['a', 'b'], ['c']] as const;
const regex = /neo/;
const bsonRegex = new mongo.BSONRegExp('neo', 'i');

// 展示类型必须等于展开后的联合，改回内部别名时这里要失败
{
  type NameSort = NonNullable<MongooseSort<Doc>['name']>;
  type TagsSort = NonNullable<MongooseSort<Doc>['tags']>;
  type NameSelect = NonNullable<MongooseProjection<Doc>['name']>;
  type AgeSelect = NonNullable<MongooseProjection<Doc>['age']>;
  type SetOps = NonNullable<MongooseUpdateOperators<Doc>['$set']>;
  type SetName = NonNullable<SetOps['name']>;
  type SetAge = SetOps['age'];
  type SetBio = SetOps['bio'];
  type SetTags = NonNullable<SetOps['tags']>;
  type SetPair = NonNullable<SetOps['pair']>;
  expectType<
    TypeEqual<
      NameSort,
      1 | -1 | 'asc' | 'ascending' | 'desc' | 'descending' | { $meta: string }
    >
  >(true);
  expectType<TypeEqual<TagsSort, NameSort>>(true);
  expectType<TypeEqual<NameSelect, 0 | 1 | boolean | { $meta: string }>>(true);
  expectType<TypeEqual<AgeSelect, NameSelect>>(true);
  expectType<TypeEqual<SetName, string>>(true);
  expectType<true>(true as number extends NonNullable<SetAge> ? true : false);
  expectType<true>(true as null extends SetBio ? true : false);
  expectType<true>(true as string[] extends SetTags ? true : false);
  expectType<true>(true as [string, number] extends SetPair ? true : false);
  expectType<false>(false as number extends SetName ? true : false);

  const update: MongooseUpdate<Doc> = { $set: { name: 'neo', bio: null } };
  void update;
  type NameCond = NonNullable<MongooseFilter<Doc>['name']>;
  type PairCond = NonNullable<MongooseFilter<Doc>['pair']>;
  type MatrixCond = NonNullable<MongooseFilter<Doc>['matrix']>;
  expectType<true>(true as string extends NameCond ? true : false);
  expectType<true>(true as RegExp extends NameCond ? true : false);
  expectType<true>(true as { $eq: RegExp } extends NameCond ? true : false);
  expectType<true>(true as [string, number] extends PairCond ? true : false);
  expectType<true>(true as readonly [string, number] extends PairCond ? true : false);
  expectType<true>(true as string[][] extends MatrixCond ? true : false);
  expectType<true>(
    true as readonly (readonly string[])[] extends MatrixCond ? true : false,
  );
}

// 数组 / tuple / 嵌套数组：包含语义、整值、只读、const、位置与长度
{
  User.find({ tags: 'ts' });
  User.find({ tags: ['ts'] });
  User.find({ tags: tagsEq });
  User.find({ tags: tagsReadonly });
  User.find({ tags: tagsConst });
  User.find({ tags: { $eq: 'ts' } });
  User.find({ tags: { $eq: ['ts'] } });
  User.find({ tags: { $eq: tagsReadonly } });
  User.find({ tags: { $eq: tagsConst } });
  User.find({ tags: { $ne: ['ts', 'js'] } });
  User.find({ tags: { $in: ['ts', ['ts', 'js'], tagsReadonly, tagsConst] } });
  User.find({ tags: { $nin: ['x', ['x']] } });
  User.find({ tags: { $all: ['ts', 'js'] } });
  User.find({ tags: { $size: 2 } });
  User.find({ tags: { $elemMatch: { $eq: 'ts', $regex: /^t/ } } });
  User.find({ 'tags.0': 'ts' });
  User.find({ 'tags.0': { $in: ['ts', 'js'] } });

  User.find({ scores: 1 });
  User.find({ scores: [1, 2] });
  User.find({ scores: { $eq: [1, 2] } });
  User.find({ scores: { $in: [1, [1, 2]] } });
  User.find({ scores: { $all: [1, 2] } });
  User.find({ 'scores.1': { $gte: 1 } });

  User.find({ pair: ['neo', 18] });
  User.find({ pair: pairConst });
  User.find({ pair: { $eq: ['neo', 18] } });
  User.find({ pair: { $eq: pairConst } });
  User.find({ pair: { $in: [['neo', 18], pairConst] } });
  User.find({ pair: 'neo' });
  User.find({ pair: 18 });
  User.find({ pair: { $eq: 'neo' } });
  User.find({ pair: { $in: ['neo', 18, ['neo', 18]] } });
  User.find({ pair: { $all: ['neo'] } });
  User.find({ 'pair.0': 'neo' });
  User.find({ 'pair.1': 18 });
  User.find({ 'pair.0': { $regex: /^n/ } });

  User.find({ matrix: ['a'] });
  User.find({ matrix: [['a', 'b']] });
  User.find({ matrix: matrixConst });
  User.find({ matrix: { $eq: [['a']] } });
  User.find({ matrix: { $eq: matrixConst } });
  User.find({ matrix: { $in: [[['a']], matrixConst] } });
  User.find({ matrix: 'a' });
  User.find({ 'matrix.0': ['a'] });
  User.find({ 'matrix.0.1': 'b' });
  User.find({ 'matrix.0.1': { $regex: /^b/ } });

  User.find({ items: { sku: 'a' } });
  User.find({ items: [{ sku: 'a', qty: 1 }] });
  User.find({ items: { $elemMatch: { sku: 'a', qty: { $gte: 1 } } } });
  User.find({ 'items.0.sku': 'a' });
  User.find({ 'items.sku': { $in: ['a', 'b'] } });

  // @ts-expect-error 字符串数组元素不能是数字
  User.find({ tags: 1 });
  // @ts-expect-error 字符串数组整值不能混数字
  User.find({ tags: [1] });
  // @ts-expect-error $eq 整数组不能混数字
  User.find({ tags: { $eq: [1] } });
  // @ts-expect-error $in 不能混入数字数组
  User.find({ tags: { $in: [[1]] } });
  // @ts-expect-error $all 元素类型错误
  User.find({ tags: { $all: [1] } });
  // @ts-expect-error $size 必须是数字
  User.find({ tags: { $size: '2' } });
  // @ts-expect-error 数字数组不能查字符串
  User.find({ scores: '1' });
  // @ts-expect-error tuple 等值缺位置
  User.find({ pair: { $eq: ['neo'] } });
  // @ts-expect-error tuple 等值多位置
  User.find({ pair: { $eq: ['neo', 18, true] } });
  // @ts-expect-error tuple 等值第二项类型错误
  User.find({ pair: { $eq: ['neo', '18'] } });
  // @ts-expect-error tuple 不能写成布尔
  User.find({ pair: true });
  // @ts-expect-error tuple 点路径第二项不能是字符串
  User.find({ 'pair.1': '18' });
  // @ts-expect-error 嵌套数组内层不能是数字
  User.find({ matrix: { $eq: [[1]] } });
  // @ts-expect-error 嵌套数组点路径不能是数字
  User.find({ 'matrix.0.1': 1 });
  // @ts-expect-error 子文档数组未知字段
  User.find({ items: { nope: 1 } });
}

// 同一套数组 / tuple / 只读条件必须能进所有查询入口
{
  const arrayFilter = {
    tags: tagsConst,
    scores: { $all: [1, 2], $size: 2 },
    pair: pairConst,
    matrix: matrixConst,
    items: { $elemMatch: { sku: 'a' } },
  } as const;

  User.find(arrayFilter);
  User.findOne(arrayFilter);
  User.countDocuments(arrayFilter);
  User.exists(arrayFilter);
  User.distinct('tags', arrayFilter);
  User.distinct('pair.0', arrayFilter);
  User.distinct('matrix.0.1', arrayFilter);
  User.where(arrayFilter);
  User.updateOne(arrayFilter, { $set: { name: 'neo' } });
  User.updateMany(arrayFilter, { $inc: { age: 1 } });
  User.deleteOne(arrayFilter);
  User.deleteMany(arrayFilter);
  User.replaceOne(arrayFilter, replacement);
  User.findOneAndUpdate(arrayFilter, { $set: { age: 20 } });
  User.findOneAndDelete(arrayFilter);
  User.findOneAndReplace(arrayFilter, replacement);
  User.findAndCount(arrayFilter, null, { limit: 10, sort: { name: 1 } });
  User.aggregate([{ $match: arrayFilter }]);
  User.aggregate().match(arrayFilter);
  User.bulkWrite([
    { updateOne: { filter: arrayFilter, update: { $set: { age: 1 } } } },
    { updateMany: { filter: arrayFilter, update: { $inc: { age: 1 } } } },
    { deleteOne: { filter: arrayFilter } },
    { deleteMany: { filter: arrayFilter } },
    { replaceOne: { filter: arrayFilter, replacement } },
  ]);
  User.find().find(arrayFilter);
  User.find().countDocuments(arrayFilter);
  User.find().updateOne(arrayFilter, { $set: { age: 2 } });
  User.find().deleteMany(arrayFilter);
  User.find().where('tags', tagsConst);
  User.find().where('pair', pairConst);
  User.find().in('tags', ['ts', 'js']);
  User.find().all('tags', ['ts']);

  const tagValues = await User.distinct('tags', arrayFilter);
  expectType<string[]>(tagValues);
  const pairHead = await User.distinct('pair.0', arrayFilter);
  expectType<string[]>(pairHead);
  const matrixCell = await User.distinct('matrix.0.1', arrayFilter);
  expectType<string[]>(matrixCell);

  // @ts-expect-error findOne 数组条件类型错误
  User.findOne({ tags: { $in: [1] } });
  // @ts-expect-error countDocuments tuple 长度错误
  User.countDocuments({ pair: { $eq: ['neo'] } });
  // @ts-expect-error exists 嵌套数组类型错误
  User.exists({ matrix: { $eq: [[1]] } });
  // @ts-expect-error updateMany 数组条件类型错误
  User.updateMany({ tags: [1] }, { $set: { name: 'neo' } });
  // @ts-expect-error $match 只读数组元素类型错误
  User.aggregate([{ $match: { tags: { $eq: [1] } } }]);
  User.bulkWrite([
    // @ts-expect-error bulkWrite tuple 位置类型错误
    { updateOne: { filter: { pair: ['neo', '18'] }, update: { $set: { age: 1 } } } },
  ]);
}

// 正则：裸等值、BSONRegExp、算子、数组元素、逻辑组合、各查询入口
{
  const regexFilter = {
    'name': { $eq: regex, $in: [regex, 'neo', bsonRegex], $nin: [/x/] },
    'bio': { $eq: /hi/, $not: /x/ },
    'tags': { $all: ['ts', /js/], $elemMatch: { $regex: /^t/ } },
    'profile.bio': /h/,
    '$and': [{ name: regex }, { tags: { $in: [/ts/] } }],
    '$or': [{ bio: { $eq: bsonRegex } }, { active: true }],
    '$nor': [{ name: { $nin: [bsonRegex] } }],
  } as const;

  User.find({ name: regex });
  User.find({ name: bsonRegex });
  User.find({ name: { $eq: regex } });
  User.find({ name: { $eq: bsonRegex } });
  User.find({ name: { $ne: /x/ } });
  User.find({ name: { $ne: bsonRegex } });
  User.find({ name: { $in: [regex, 'neo'] } });
  User.find({ name: { $nin: [bsonRegex] } });
  User.find({ name: { $not: regex } });
  User.find({ name: { $not: { $regex: regex, $options: 'i' } } });
  User.find({ name: { $regex: regex, $options: 'i' } });
  User.find({ name: { $regex: bsonRegex } });
  User.find({ name: { $regex: '^neo' } });
  User.find({ tags: regex });
  User.find({ tags: { $eq: /ts/ } });
  User.find({ bio: /hi/ });
  User.find({ bio: { $in: [null, 'hi', /hi/] } });
  User.find({ 'pair.0': /n/ });
  User.find(regexFilter);
  User.findOne(regexFilter);
  User.countDocuments(regexFilter);
  User.exists(regexFilter);
  User.distinct('name', regexFilter);
  User.where('name', regex);
  User.where('name', bsonRegex);
  User.where('name', { $eq: regex, $in: [regex, 'neo'] });
  User.find().where('name', { $not: regex });
  User.find().where('tags', { $all: [regex] });
  User.where(regexFilter);
  User.updateOne(regexFilter, { $set: { age: 1 } });
  User.updateMany(regexFilter, { $inc: { age: 1 } });
  User.deleteOne(regexFilter);
  User.deleteMany(regexFilter);
  User.replaceOne(regexFilter, replacement);
  User.findOneAndUpdate(regexFilter, { $set: { age: 2 } });
  User.findOneAndDelete(regexFilter);
  User.findOneAndReplace(regexFilter, replacement);
  User.aggregate([{ $match: regexFilter }]);
  User.aggregate().match(regexFilter);
  User.bulkWrite([
    { updateOne: { filter: regexFilter, update: { $set: { age: 1 } } } },
    { deleteMany: { filter: { name: { $eq: regex } } } },
  ]);
  User.find().where('name').equals(regex);
  User.find().regex('name', regex);
  User.find({ name: 'neo' }).updateOne({ $set: { age: 1 } });

  // @ts-expect-error 数字字段不能裸正则
  User.find({ age: regex });
  // @ts-expect-error 数字字段不能 $eq 正则
  User.find({ age: { $eq: regex } });
  // @ts-expect-error 布尔字段不能 $in 正则
  User.find({ active: { $in: [regex] } });
  // @ts-expect-error 布尔字段不能 $regex
  User.find({ active: { $regex: regex } });
  // @ts-expect-error 数字数组不能 $all 正则
  User.find({ scores: { $all: [regex] } });
  // @ts-expect-error $and 内正则不能落到数字字段
  User.find({ $and: [{ age: regex }] });
  User.find({ $and: [{ $or: [{ $and: [{ name: regex }] }] }] });
  User.find({
    $nor: [{ $and: [{ $or: [{ bio: bsonRegex }, { tags: { $in: [regex] } }] }] }],
  });
  User.findOne({ $and: [{ $or: [{ $and: [{ name: { $eq: regex } }] }] }] });
  User.aggregate([{ $match: { $and: [{ $or: [{ $and: [{ name: regex }] }] }] } }]);
  // @ts-expect-error 深层逻辑组合里数字字段仍不能写正则
  User.find({ $and: [{ $or: [{ $and: [{ age: regex }] }] }] });
  // @ts-expect-error $match 数字字段不能正则
  User.aggregate([{ $match: { age: { $eq: regex } } }]);
  // @ts-expect-error where 数字字段不能传正则
  User.where('age', regex);
}

// Model / Query 的 update 与 replace 重载：两参、单参、空更新、缺字段
{
  User.updateOne({ name: 'neo' }, { $set: { age: 18, bio: null } });
  User.updateOne({ $set: { age: 18 } });
  User.updateOne({ name: 'neo' }, { $unset: { age: 1 } });
  User.updateOne({ name: 'neo' }, { $inc: { age: 1 }, $set: { name: 'trinity' } });
  User.updateOne({ name: 'neo' }, { $setOnInsert: { role: 'user' } });
  User.updateOne({ name: 'neo' }, { $min: { age: 1 }, $max: { age: 9 } });
  User.updateOne({ name: 'neo' }, { $currentDate: { createdAt: true } });
  User.updateOne({ name: 'neo' }, { $rename: { name: 'bio' } });
  User.updateOne({ name: 'neo' }, { $push: { tags: 'ts' } });
  User.updateOne({ name: 'neo' }, { $push: { tags: { $each: ['ts'], $slice: -3 } } });
  User.updateOne({ name: 'neo' }, { $addToSet: { tags: { $each: ['a', 'b'] } } });
  User.updateOne({ name: 'neo' }, { $pull: { tags: 'ts' } });
  User.updateOne({ name: 'neo' }, { $pull: { scores: { $gte: 1 } } });
  User.updateOne({ name: 'neo' }, { $pullAll: { scores: [1, 2] } });
  User.updateOne({ name: 'neo' }, { $pop: { tags: 1 } });
  User.updateOne({ name: 'neo' }, { $bit: { age: { and: 1 } } });
  User.updateOne({ name: 'neo' }, { $set: { tags: tagsReadonly } });
  User.updateOne({ name: 'neo' }, { $set: { tags: tagsConst } });
  User.updateOne({ name: 'neo' }, { $set: { pair: pairConst } });
  User.updateOne({ name: 'neo' }, { $set: { matrix: matrixConst } });
  User.updateOne({ name: 'neo' }, { $set: { 'profile.city': 'sz' } });
  User.updateOne({ tags: 'ts' }, { $set: { 'tags.$': 'js' } });
  User.updateOne({ name: 'neo' }, { $set: { 'items.$.qty': 2 } });
  User.updateOne({ name: 'neo' }, { $inc: { 'items.$[].qty': 1 } });
  User.updateOne(
    { name: 'neo' },
    { $set: { 'items.$[elem].qty': 3 } },
    { arrayFilters: [{ 'elem.qty': { $gte: 0 } }] },
  );
  User.updateMany({ role: 'user' }, { $inc: { age: 1 } });
  User.replaceOne({ name: 'neo' }, replacement);
  User.replaceOne(replacement);
  User.replaceOne({ name: 'neo' }, { ...replacement, tags: tagsConst, pair: pairConst });

  User.find({ name: 'neo' }).updateOne({ $set: { age: 2 } });
  User.find().updateOne({ name: 'neo' }, { $set: { age: 2 } });
  User.find({ role: 'user' }).updateMany({ $set: { active: false } });
  User.find().updateMany({ role: 'user' }, { $inc: { age: 1 } });
  User.find({ name: 'neo' }).replaceOne(replacement);
  User.find().replaceOne({ name: 'neo' }, replacement);
  User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 3 } });
  User.findByIdAndUpdate('507f1f77bcf86cd799439011', { $unset: { age: 1 } });
  User.find().setUpdate({ $set: { age: 18 } });
  User.find().set('name', 'trinity');
  User.find().set('tags', tagsConst);
  User.find().set('pair', pairConst);
  User.find().set({ name: 'trinity', tags: tagsReadonly });

  expectType<string | undefined>(User.find().get('name'));
  expectType<number | undefined>(User.find().get('age'));
  expectType<string[] | readonly string[] | undefined>(User.find().get('tags'));
  expectType<[string, number] | readonly [string, number] | undefined>(
    User.find().get('pair'),
  );
  expectType<
    | (string[] | readonly string[])[]
    | readonly (string[] | readonly string[])[]
    | undefined
  >(User.find().get('matrix'));
  expectType<string | undefined>(User.find().get('profile.bio'));
  expectType<string | undefined>(User.find().get('items.0.sku'));

  // @ts-expect-error Model.updateMany 必须同时传 filter 和 update
  User.updateMany({ $inc: { age: 1 } });
  // @ts-expect-error Model.updateOne 空更新没有任何算子
  User.updateOne({ name: 'neo' }, {});
  // @ts-expect-error Model.updateOne 单参空更新没有任何算子
  User.updateOne({});
  // @ts-expect-error Query 空更新没有任何算子
  User.find({ name: 'neo' }).updateOne({});
  // @ts-expect-error Query.updateMany 空更新没有任何算子
  User.find({ role: 'user' }).updateMany({});
  // @ts-expect-error 普通字段赋值不能当更新文档
  User.updateOne({ name: 'neo' }, { name: 'x' });
  // @ts-expect-error $set 未知字段
  User.updateOne({ name: 'neo' }, { $set: { nam: 'x' } });
  // @ts-expect-error $set 值类型错误
  User.updateOne({ name: 'neo' }, { $set: { age: '18' } });
  // @ts-expect-error $set tuple 长度错误
  User.updateOne({ name: 'neo' }, { $set: { pair: ['neo'] } });
  // @ts-expect-error $set 嵌套数组元素类型错误
  User.updateOne({ name: 'neo' }, { $set: { matrix: [[1]] } });
  // @ts-expect-error $inc 不能用于字符串
  User.updateOne({ name: 'neo' }, { $inc: { name: 1 } });
  // @ts-expect-error $push 不能用于非数组
  User.updateOne({ name: 'neo' }, { $push: { name: 'x' } });
  // @ts-expect-error $bit 不能用于字符串
  User.updateOne({ name: 'neo' }, { $bit: { name: { and: 1 } } });
  // @ts-expect-error replaceOne 替换文档不完整
  User.replaceOne({ name: 'neo' }, { name: 'neo' });
  // @ts-expect-error replaceOne 单参替换文档不完整
  User.replaceOne({ name: 'neo' });
  // @ts-expect-error Query.replaceOne 替换文档不完整
  User.find({ name: 'neo' }).replaceOne({ name: 'neo' });
  // @ts-expect-error Query.replaceOne 两参替换文档不完整
  User.find().replaceOne({ name: 'neo' }, { name: 'neo' });
  // @ts-expect-error findOneAndUpdate 空更新
  User.findOneAndUpdate({ name: 'neo' }, {});
  // @ts-expect-error 未知 get 路径
  User.find().get('nam');
  // @ts-expect-error set 值类型错误
  User.find().set('age', '18');
}

// pipeline 更新：字符串 $unset、数组 $unset、投影字面量、路径替换
{
  User.updateOne({ name: 'neo' }, [{ $set: { age: 1 } }, { $unset: 'bio' }], {
    updatePipeline: true,
  });
  User.updateOne({ name: 'neo' }, [{ $unset: ['bio', 'age'] }], {
    updatePipeline: true,
  });
  User.updateOne(
    { name: 'neo' },
    [
      { $set: { age: { $add: ['$age', 1] } } },
      { $addFields: { role: 'admin' } },
      { $project: { name: 1 } },
      { $project: { name: 'neo' } },
      { $replaceRoot: { newRoot: '$profile' } },
      { $replaceWith: { name: 'neo' } },
      { $replaceWith: '$profile' },
    ],
    { updatePipeline: true },
  );
  User.updateMany({ role: 'user' }, [{ $set: { active: false } }], {
    updatePipeline: true,
  });
  User.find({ name: 'neo' }).updateOne([{ $unset: 'bio' }], { updatePipeline: true });
  User.find().updateMany({ role: 'user' }, [{ $set: { active: false } }], {
    updatePipeline: true,
  });
  User.bulkWrite([
    {
      updateOne: {
        filter: { name: 'neo' },
        update: [{ $set: { age: 2 } }, { $unset: 'bio' }],
      },
    },
  ]);

  // @ts-expect-error pipeline 更新必须打开 updatePipeline
  User.updateOne({ name: 'neo' }, [{ $set: { age: 1 } }]);
  // @ts-expect-error pipeline $unset 未知路径
  User.updateOne({ name: 'neo' }, [{ $unset: 'nam' }], { updatePipeline: true });
  // @ts-expect-error pipeline $set 未知字段
  User.updateOne({ name: 'neo' }, [{ $set: { nam: 'x' } }], { updatePipeline: true });
  // @ts-expect-error pipeline $replaceWith 裸路径会被当成字符串常量
  User.updateOne({ name: 'neo' }, [{ $replaceWith: 'profile' }], {
    updatePipeline: true,
  });
  // @ts-expect-error Query pipeline 更新必须打开 updatePipeline
  User.find({ name: 'neo' }).updateOne([{ $unset: 'bio' }]);
}

// sort / select / 投影返回值：对象、字符串、数组、排除、位置、$slice、$meta
{
  User.find().sort({ name: 1, createdAt: -1, age: 'asc' });
  User.find().sort({ name: 'descending' });
  User.find().sort({ tags: { $meta: 'textScore' } });
  User.find().sort({ $natural: 1 });
  User.find().sort('name -createdAt');
  User.find().sort([['age', 1]]);
  User.find().select({ name: 1, age: 1 });
  User.find().select({ role: 0, active: 0 });
  User.find().select({ tags: { $slice: 2 } });
  User.find().select({ items: { $elemMatch: { sku: 'a' } } });
  User.find().select({ 'tags.$': 1 });
  User.find().select('name age');
  User.find().select(['name', '-_id']);
  User.find({}, { name: 1, tags: { $slice: [1, 2] } });
  User.find({}, { name: 1, age: { $meta: 'textScore' } });

  const selected = await User.find().select({ name: 1, tags: 1, pair: 1 }).lean();
  expectType<mongo.ObjectId>(selected[0]!._id);
  expectType<string>(selected[0]!.name);
  expectType<string[] | undefined>(selected[0]!.tags);
  expectType<[string, number] | undefined>(selected[0]!.pair);
  expectType<true>(
    true as TypeEqual<
      'role' extends keyof (typeof selected)[number] ? true : false,
      false
    >,
  );

  const excluded = await User.find().select({ role: 0, active: 0 }).lean();
  expectType<string>(excluded[0]!.name);
  expectType<true>(
    true as TypeEqual<
      'role' extends keyof (typeof excluded)[number] ? true : false,
      false
    >,
  );

  const dotted = await User.find().select({ 'profile.bio': 1 }).lean();
  expectType<string>(dotted[0]!.profile.bio);

  // @ts-expect-error 未知排序字段
  User.find().sort({ nam: 1 });
  // @ts-expect-error 非法排序值
  User.find().sort({ name: 'up' });
  // @ts-expect-error $natural 只能是 1 / -1
  User.find().sort({ $natural: 2 });
  // @ts-expect-error 未知投影字段
  User.find().select({ nam: 1 });
  // @ts-expect-error $slice 不能用于非数组
  User.find().select({ name: { $slice: 1 } });
  // @ts-expect-error 排序字符串未知字段
  User.find().sort('nam');
}

// additional 动态值：查询、点路径、$elemMatch、写入、替换
{
  const Bag = defineMongooseModel('typed_query_regress_additional', {
    schemas: {
      bag: field.object({ name: field.string() }).additional(field.number()),
      rows: field.array(
        field.object({ name: field.string() }).additional(field.number()),
      ),
    },
  });

  Bag.find({ bag: { name: 'neo', dyn: 1 } });
  Bag.find({ 'bag.dyn': 1 });
  Bag.find({ 'bag.name': 'neo' });
  Bag.find({ rows: { $elemMatch: { name: 'neo', dyn: 1 } } });
  Bag.find({ 'rows.0.dyn': 1 });
  Bag.updateOne({}, { $set: { bag: { name: 'neo', dyn: 1 } } });
  Bag.updateOne({}, { $set: { 'bag.dyn': 2 } });
  Bag.updateOne({}, { $push: { rows: { name: 'neo', dyn: 1 } } });
  Bag.replaceOne(
    {},
    {
      bag: { name: 'neo', dyn: 1 },
      rows: [{ name: 'neo', dyn: 1 }],
    },
  );
  Bag.aggregate([{ $match: { bag: { dyn: 1 } } }]);

  // @ts-expect-error find 拒绝非法 additional 动态值
  Bag.find({ bag: { name: 'neo', dyn: 'oops' } });
  // @ts-expect-error 点路径拒绝非法 additional 动态值
  Bag.find({ 'bag.dyn': 'oops' });
  // @ts-expect-error $elemMatch 拒绝非法 additional 动态值
  Bag.find({ rows: { $elemMatch: { dyn: 'oops' } } });
  // @ts-expect-error $set 拒绝非法 additional 动态值
  Bag.updateOne({}, { $set: { bag: { name: 'neo', dyn: 'oops' } } });
  // @ts-expect-error $set 点路径拒绝非法 additional 动态值
  Bag.updateOne({}, { $set: { 'bag.dyn': 'oops' } });
  // @ts-expect-error $push 拒绝非法 additional 动态值
  Bag.updateOne({}, { $push: { rows: { name: 'neo', dyn: 'oops' } } });
  // @ts-expect-error replaceOne 拒绝非法 additional 动态值
  Bag.replaceOne({}, { bag: { name: 'neo', dyn: 'oops' }, rows: [] });
  // @ts-expect-error $match 拒绝非法 additional 动态值
  Bag.aggregate([{ $match: { 'bag.dyn': 'oops' } }]);
}

// optional / nullable / 自定义 timestamps 上的数组与正则组合
{
  const ArticleModel = defineMongooseModel('typed_query_regress_article', {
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
  });

  ArticleModel.find({ title: { $in: ['1', '2'] } });
  ArticleModel.find({ title: /1/ });
  ArticleModel.find({ summary: null });
  ArticleModel.find({ summary: /摘/ });
  ArticleModel.find({ summary: { $in: [null, '摘要', /摘/] } });
  ArticleModel.find({ tags: null });
  ArticleModel.find({ tags: 'ts' });
  ArticleModel.find({ tags: ['ts'] });
  ArticleModel.find({ tags: tagsConst });
  ArticleModel.find({ tags: { $eq: ['ts'] } });
  ArticleModel.find({ tags: { $in: ['ts', ['ts']] } });
  ArticleModel.find({ created_at: { $gte: new Date('2026-01-01') } });
  ArticleModel.updateOne({ title: '1' }, { $set: { tags: tagsConst } });
  ArticleModel.updateOne({ title: '1' }, { $set: { summary: null } });
  ArticleModel.find({ title: { $in: ['1'] } })
    .sort({ title: 1, created_at: -1 })
    .select({ title: 1, tags: 1, created_at: 1 })
    .lean();

  const leaned = await ArticleModel.find({ title: { $in: ['1'] } }).lean();
  expectType<string | null | undefined>(leaned[0]!.summary);
  expectType<string[] | null | undefined>(leaned[0]!.tags);
  expectType<boolean | undefined>(leaned[0]!.published);
  expectType<Date>(leaned[0]!.created_at);

  // @ts-expect-error optional tags 元素不能是数字
  ArticleModel.find({ tags: { $in: [1] } });
  // @ts-expect-error 自定义 timestamps 后默认名不可用
  ArticleModel.find({ createdAt: new Date() });
  // @ts-expect-error published 不能查字符串
  ArticleModel.find({ published: 'yes' });
  // @ts-expect-error 未知字段
  ArticleModel.find({ titl: '1' });
}

// 逻辑算子嵌套、点路径、空对象、多余键
{
  User.find({});
  User.find({
    $and: [
      { $or: [{ name: 'neo' }, { tags: 'ts' }] },
      { $nor: [{ pair: { $eq: ['x', 0] } }] },
    ],
    $or: [{ 'profile.city': 'sz' }, { 'matrix.0.1': 'b' }],
    $expr: { $and: [{ $gte: ['$age', 18] }, { $eq: ['$name', 'neo'] }] },
  });
  User.find({ profile: { bio: 'hi', city: 'sz' } });
  User.find({ 'profile.city': { $exists: true } });
  User.find({ name: { $exists: true, $type: ['string'] } });
  User.find({ age: { $mod: [2, 0], $bitsAllSet: 1 } });
  User.find({ $text: { $search: 'neo' } });
  User.find({ $comment: 'regress' });
  User.find({ $jsonSchema: { required: ['name'] } });
  User.find({ $where: 'this.active' });

  // @ts-expect-error 未知字段
  User.find({ nam: 'neo' });
  // @ts-expect-error 未知点路径
  User.find({ 'profile.nope': 'x' });
  // @ts-expect-error 未知算子
  User.find({ name: { $foo: 1 } });
  // @ts-expect-error 字符串字段不能当数字
  User.find({ name: 1 });
  // @ts-expect-error 非空字段不能查 null
  User.find({ name: null });
  // @ts-expect-error $and 内未知字段
  User.find({ $and: [{ nam: 'neo' }] });
  // @ts-expect-error $or 内类型错误
  User.find({ $or: [{ age: '18' }] });
  // @ts-expect-error $nor 内未知点路径
  User.find({ $nor: [{ 'profile.nope': 1 }] });
  // @ts-expect-error $not 内未知算子
  User.find({ age: { $not: { $gte: 18, $foo: 1 } } });
  // @ts-expect-error $text 缺少 $search
  User.find({ $text: { $language: 'none' } });
  // @ts-expect-error $expr 未知路径
  User.find({ $expr: { $eq: ['$nam', 'neo'] } });
  // @ts-expect-error 不能查 __v
  User.find({ __v: 0 });
}

// 正在输入的空条件对象必须合法；写完后的非法键仍要拦住
{
  User.find({ name: {} });
  User.find({ name: { $eq: 'neo' } });
  User.find({ tags: {} });
  User.find({ $and: [{ name: {} }, { age: { $gte: 18 } }] });
  User.find({ profile: {} });
  User.find({ 'profile.bio': {} });

  const hydrated = await User.findOne({ name: 'neo' });
  expectType<string | undefined>(hydrated?.name);
  expectType<mongo.ObjectId | undefined>(hydrated?._id);
  const leaned = await User.findOne({ name: 'neo' }).lean();
  expectType<string | undefined>(leaned?.name);

  // @ts-expect-error 空对象以外的未知条件键
  User.find({ name: { nope: 1 } });
}
