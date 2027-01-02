import { mongo } from 'mongoose';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  field,
  type MongooseFilter,
  type MongooseProjection,
  type MongooseSort,
  type QueryDocument,
} from '../src';
import type {
  ContainsRegex,
  MongooseLeafCondition,
  MongooseObjectCondition,
} from '../src/query/filter';

const User = defineMongooseModel('typed_query_input_user', {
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

// 展示类型必须直接露出字段取值，不能停在内部别名
{
  type NameSort = NonNullable<MongooseSort<Doc>['name']>;
  type NameSelect = NonNullable<MongooseProjection<Doc>['name']>;
  type TagsSelect = NonNullable<MongooseProjection<Doc>['tags']>;
  type TagsCond = NonNullable<MongooseFilter<Doc>['tags']>;
  type NameCond = NonNullable<MongooseFilter<Doc>['name']>;
  expectType<
    TypeEqual<
      NameSort,
      1 | -1 | 'asc' | 'ascending' | 'desc' | 'descending' | { $meta: string }
    >
  >(true);
  expectType<TypeEqual<NameSelect, 0 | 1 | boolean | { $meta: string }>>(true);
  expectType<true>(true as { $slice: number } extends TagsSelect ? true : false);
  expectType<true>(
    true as { $elemMatch: { $eq: string } } extends TagsSelect ? true : false,
  );
  expectType<false>(false as 'up' extends NameSort ? true : false);
  expectType<true>(true as string extends NameCond ? true : false);
  expectType<true>(true as { $in: readonly string[] } extends NameCond ? true : false);
  expectType<false>(false as number extends NameCond ? true : false);
  expectType<true>(true as string extends TagsCond ? true : false);
  expectType<true>(true as string[] extends TagsCond ? true : false);
  expectType<true>(true as readonly string[] extends TagsCond ? true : false);
  expectType<false>(false as number extends TagsCond ? true : false);
}

// 数组包含语义、整数组等值、只读字面量、嵌套数组、tuple
{
  User.find({ tags: 'ts' });
  User.find({ tags: ['ts', 'js'] });
  User.find({ tags: { $eq: ['ts'] } });
  User.find({ tags: { $eq: ['ts', 'js'] } });
  User.find({ tags: { $in: ['ts', ['ts', 'js']] } });
  User.find({ tags: { $all: ['ts', 'js'] } });
  User.find({ tags: { $elemMatch: { $eq: 'ts', $regex: /^t/ } } });
  User.find({ matrix: ['a'] });
  User.find({ matrix: [['a', 'b']] });
  User.find({ matrix: { $eq: [['a']] } });
  User.find({ pair: ['neo', 18] });
  User.find({ pair: { $eq: ['neo', 18] } });
  User.find({ scores: 1 });
  User.find({ scores: [1, 2] });
  User.find({ scores: { $eq: [1, 2] } });

  const tagsEq: string[] = ['ts'];
  const tagsReadonly: readonly string[] = ['ts'];
  User.find({ tags: tagsEq });
  User.find({ tags: { $eq: tagsEq } });
  User.find({ tags: { $in: [tagsReadonly] } });

  // @ts-expect-error tuple 等值必须同时给出两个位置
  User.find({ pair: { $eq: ['neo'] } });
  // @ts-expect-error tuple 不能多写位置
  User.find({ pair: { $eq: ['neo', 18, true] } });
  // @ts-expect-error 字符串数组不能写成数字
  User.find({ tags: { $eq: [1] } });
  // @ts-expect-error 嵌套数组元素类型错误
  User.find({ matrix: { $eq: [[1]] } });
}

// 正则：裸等值、BSONRegExp、算子、数组元素、逻辑组合
{
  User.find({ name: /neo/ });
  User.find({ name: new mongo.BSONRegExp('neo', 'i') });
  User.find({ name: { $eq: /neo/ } });
  User.find({ name: { $eq: new mongo.BSONRegExp('neo', 'i') } });
  User.find({ name: { $ne: /x/ } });
  User.find({ name: { $in: [/neo/, 'neo'] } });
  User.find({ name: { $nin: [/x/] } });
  User.find({ name: { $not: /neo/ } });
  User.find({ name: { $regex: /neo/, $options: 'i' } });
  User.find({ tags: /ts/ });
  User.find({ tags: { $all: ['ts', /js/] } });
  User.find({ tags: { $elemMatch: { $regex: /^t/ } } });
  User.find({ bio: /hi/ });
  User.find({ bio: { $eq: /hi/, $in: [null, 'hi', /hi/] } });
  User.find({ 'profile.bio': /h/ });
  User.find({
    $and: [{ name: /neo/ }, { tags: { $in: [/ts/] } }],
    $or: [{ bio: { $eq: /hi/ } }, { active: true }],
    $nor: [{ name: { $nin: [/x/] } }],
  });
  User.find({
    $and: [{ $or: [{ $and: [{ name: /neo/ }] }] }],
  });
  User.find({
    $and: [
      {
        $or: [
          {
            $nor: [
              {
                $and: [{ $or: [{ 'profile.bio': /h/ }, { tags: /ts/ }] }],
              },
            ],
          },
        ],
      },
    ],
  });
  User.find({
    $and: [{ $or: [{ profile: { bio: /h/ } }, { items: { $elemMatch: { sku: /a/ } } }] }],
  });
  User.findOne({ $and: [{ $or: [{ name: new mongo.BSONRegExp('neo', 'i') }] }] });
  User.where({ $and: [{ $or: [{ $and: [{ name: /neo/ }] }] }] });
  User.aggregate([{ $match: { $and: [{ $or: [{ $and: [{ name: /neo/ }] }] }] } }]);
  User.bulkWrite([
    {
      updateOne: {
        filter: { $and: [{ $or: [{ $and: [{ name: /neo/ }] }] }] },
        update: { $set: { age: 1 } },
      },
    },
  ]);
  // @ts-expect-error 深层 $and 里数字字段仍不能写正则
  User.find({ $and: [{ $or: [{ $and: [{ age: /x/ }] }] }] });
  User.find().where('name', /neo/);
  User.where('name', { $regex: /neo/, $options: 'i' });
  User.where('name', { $gt: 'a', $lt: 'z' });
  User.find().where('name', { $in: ['neo', 'trinity'] });
  User.find().where('bio', /hi/);
  User.where('profile', { bio: /h/ });
  // @ts-expect-error where 数字字段对象条件不能写正则等值
  User.where('age', { $eq: /1/ });
  // @ts-expect-error Query.where 布尔字段不能写正则
  User.find().where('active', /true/);
  User.aggregate([{ $match: { name: /neo/ } }]);
  User.aggregate([{ $match: { name: { $eq: /neo/ }, tags: { $all: [/ts/] } } }]);
  User.aggregate().match({ tags: /ts/ });
  User.bulkWrite([
    {
      updateOne: {
        filter: { name: { $eq: /neo/ } },
        update: { $set: { age: 1 } },
      },
    },
  ]);

  // @ts-expect-error 数字字段不能写正则等值
  User.find({ age: /1/ });
  // @ts-expect-error 布尔字段不能 $eq 正则
  User.find({ active: { $eq: /true/ } });
}

// ContainsRegex 要认出深层逻辑组合、数组和子文档里的正则，普通字面量不能误判
{
  expectType<true>(true as ContainsRegex<RegExp>);
  expectType<true>(true as ContainsRegex<mongo.BSONRegExp>);
  expectType<false>(false as ContainsRegex<string>);
  expectType<false>(false as ContainsRegex<{ name: 'neo' }>);
  expectType<false>(false as ContainsRegex<{ $and: [{ name: 'neo' }] }>);
  expectType<false>(false as ContainsRegex<{ $and: [{ $or: [{ name: 'neo' }] }] }>);
  expectType<true>(true as ContainsRegex<{ name: RegExp }>);
  expectType<true>(true as ContainsRegex<{ $in: [RegExp] }>);
  expectType<true>(
    true as ContainsRegex<{ $and: [{ $or: [{ $and: [{ name: RegExp }] }] }] }>,
  );
  expectType<true>(
    true as ContainsRegex<{
      $and: [{ $or: [{ $nor: [{ $and: [{ $or: [{ name: RegExp }] }] }] }] }];
    }>,
  );
  expectType<true>(
    true as ContainsRegex<{
      $and: [{ $or: [{ profile: { bio: RegExp } }] }];
    }>,
  );
  expectType<true>(true as ContainsRegex<[{ name: mongo.BSONRegExp }]>);
  expectType<false>(false as ContainsRegex<Date>);
  expectType<false>(false as ContainsRegex<null>);
}

// Model / Query 的 update 与 replace 重载组合
{
  User.updateOne({ name: 'neo' }, { $set: { age: 18, bio: null } });
  User.updateOne({ $set: { age: 18 } });
  User.updateMany({ role: 'user' }, { $inc: { age: 1 } });
  User.replaceOne({ name: 'neo' }, replacement);
  User.replaceOne(replacement);
  User.find({ name: 'neo' }).updateOne({ $set: { age: 2 } });
  User.find().updateOne({ name: 'neo' }, { $set: { age: 2 } });
  User.find({ role: 'user' }).updateMany({ $set: { active: false } });
  User.find().updateMany({ role: 'user' }, { $inc: { age: 1 } });
  User.find({ name: 'neo' }).replaceOne(replacement);
  User.find().replaceOne({ name: 'neo' }, replacement);
  User.findOneAndUpdate({ name: 'neo' }, { $set: { age: 3 } });
  User.findByIdAndUpdate('507f1f77bcf86cd799439011', { $unset: { age: 1 } });
  User.find().setUpdate({ $set: { age: 18 } });

  // @ts-expect-error Model.updateMany 必须同时传 filter 和 update
  User.updateMany({ $inc: { age: 1 } });
  // @ts-expect-error 空更新没有任何算子
  User.updateOne({ name: 'neo' }, {});
  // @ts-expect-error Query 空更新没有任何算子
  User.find({ name: 'neo' }).updateOne({});
  // @ts-expect-error 普通字段赋值不能当更新文档
  User.updateOne({ name: 'neo' }, { name: 'x' });
  // @ts-expect-error replaceOne 替换文档不完整
  User.replaceOne({ name: 'neo' }, { name: 'neo' });
  // @ts-expect-error Query.replaceOne 替换文档不完整
  User.find({ name: 'neo' }).replaceOne({ name: 'neo' });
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
  // @ts-expect-error pipeline $replaceWith 裸路径会被当成字符串常量
  User.updateOne({ name: 'neo' }, [{ $replaceWith: 'profile' }], {
    updatePipeline: true,
  });
}

// 点路径、嵌套对象、空 filter、未知键
{
  User.find({});
  User.find({ 'profile.city': 'sz' });
  User.find({ 'tags.0': 'ts' });
  User.find({ 'items.0.sku': 'a' });
  User.find({ profile: { bio: 'hi', city: 'sz' } });
  User.find({ items: { $elemMatch: { sku: 'a', qty: { $gte: 1 } } } });
  User.find({
    $and: [{ name: 'neo' }, { age: { $gte: 18 } }],
    $or: [{ role: 'admin' }, { active: true }],
  });

  // @ts-expect-error 未知字段
  User.find({ nam: 'neo' });
  // @ts-expect-error 未知点路径
  User.find({ 'profile.nope': 'x' });
  // @ts-expect-error 未知算子
  User.find({ name: { $foo: 1 } });
  // @ts-expect-error 字符串字段不能当数字
  User.find({ name: 1 });
}

// sort / select / get 返回值
{
  User.find().sort({ name: 1, createdAt: -1, age: 'asc' });
  User.find().sort({ name: 'descending' });
  User.find().select({ name: 1, age: 1 });
  User.find().select({ role: 0, active: 0 });
  User.find().select('name age');
  expectType<string | undefined>(User.find().get('name'));
  expectType<number | undefined>(User.find().get('age'));
  expectType<string[] | readonly string[] | undefined>(User.find().get('tags'));

  const selected = await User.find().select({ name: 1, tags: 1 }).lean();
  expectType<mongo.ObjectId>(selected[0]!._id);
  expectType<string>(selected[0]!.name);
  expectType<string[] | undefined>(selected[0]!.tags);
  expectType<true>(
    true as TypeEqual<
      'role' extends keyof (typeof selected)[number] ? true : false,
      false
    >,
  );

  // @ts-expect-error 未知排序字段
  User.find().sort({ nam: 1 });
  // @ts-expect-error 非法排序值
  User.find().sort({ name: 'up' });
  // @ts-expect-error 未知投影字段
  User.find().select({ nam: 1 });
  // @ts-expect-error 未知 get 路径
  User.find().get('nam');
}

// additional 动态值：合法写入 / 查询，非法必须失败
{
  const Bag = defineMongooseModel('typed_query_input_additional', {
    schemas: {
      bag: field.object({ name: field.string() }).additional(field.number()),
      rows: field.array(
        field.object({ name: field.string() }).additional(field.number()),
      ),
    },
  });

  Bag.find({ bag: { name: 'neo', dyn: 1 } });
  Bag.find({ rows: { $elemMatch: { name: 'neo', dyn: 1 } } });
  Bag.updateOne({}, { $set: { bag: { name: 'neo', dyn: 1 } } });
  Bag.updateOne({}, { $push: { rows: { name: 'neo', dyn: 1 } } });
  Bag.replaceOne(
    {},
    {
      bag: { name: 'neo', dyn: 1 },
      rows: [{ name: 'neo', dyn: 1 }],
    },
  );

  // @ts-expect-error find 拒绝非法 additional 动态值
  Bag.find({ bag: { name: 'neo', dyn: 'oops' } });
  // @ts-expect-error $elemMatch 拒绝非法 additional 动态值
  Bag.find({ rows: { $elemMatch: { dyn: 'oops' } } });
  // @ts-expect-error $set 拒绝非法 additional 动态值
  Bag.updateOne({}, { $set: { bag: { name: 'neo', dyn: 'oops' } } });
  // @ts-expect-error $push 拒绝非法 additional 动态值
  Bag.updateOne({}, { $push: { rows: { name: 'neo', dyn: 'oops' } } });
  // @ts-expect-error replaceOne 拒绝非法 additional 动态值
  Bag.replaceOne({}, { bag: { name: 'neo', dyn: 'oops' }, rows: [] });
}

// where(path, value)：对象条件与等值分路过载，展示类型不能停在内部别名
{
  type NameObject = MongooseObjectCondition<Doc, 'name'>;
  type NameLeaf = MongooseLeafCondition<Doc, 'name'>;
  type AgeObject = MongooseObjectCondition<Doc, 'age'>;
  type AgeLeaf = MongooseLeafCondition<Doc, 'age'>;
  type TagsObject = MongooseObjectCondition<Doc, 'tags'>;
  type TagsLeaf = MongooseLeafCondition<Doc, 'tags'>;
  type ProfileObject = MongooseObjectCondition<Doc, 'profile'>;
  type ProfileLeaf = MongooseLeafCondition<Doc, 'profile'>;
  type ItemsObject = MongooseObjectCondition<Doc, 'items'>;
  type ItemsLeaf = MongooseLeafCondition<Doc, 'items'>;
  type PairLeaf = MongooseLeafCondition<Doc, 'pair'>;
  type BioLeaf = MongooseLeafCondition<Doc, 'bio'>;

  expectType<false>(false as string extends NameObject ? true : false);
  expectType<false>(false as RegExp extends NameObject ? true : false);
  expectType<true>(true as { $gt: string } extends NameObject ? true : false);
  expectType<true>(
    true as { $regex: RegExp; $options: string } extends NameObject ? true : false,
  );
  expectType<true>(true as string extends NameLeaf ? true : false);
  expectType<true>(true as RegExp extends NameLeaf ? true : false);
  expectType<false>(false as { $gt: string } extends NameLeaf ? true : false);
  expectType<false>(false as number extends NameLeaf ? true : false);
  expectType<true>(true as { $gte: number } extends AgeObject ? true : false);
  expectType<false>(false as { $eq: RegExp } extends AgeObject ? true : false);
  expectType<true>(true as number extends AgeLeaf ? true : false);
  expectType<true>(true as null extends AgeLeaf ? true : false);
  expectType<false>(false as RegExp extends AgeLeaf ? true : false);
  expectType<true>(true as string extends TagsLeaf ? true : false);
  expectType<true>(true as string[] extends TagsLeaf ? true : false);
  expectType<true>(true as readonly string[] extends TagsLeaf ? true : false);
  expectType<true>(
    true as { $all: string[]; $size: number } extends TagsObject ? true : false,
  );
  expectType<false>(false as string extends TagsObject ? true : false);
  expectType<true>(true as { bio: string } extends ProfileObject ? true : false);
  expectType<true>(
    true as { bio: { $regex: RegExp } } extends ProfileObject ? true : false,
  );
  expectType<true>(
    true as { $and: { bio: string }[] } extends ProfileObject ? true : false,
  );
  expectType<false>(false as { bio: number } extends ProfileLeaf ? true : false);
  expectType<true>(true as { sku: string } extends ItemsObject ? true : false);
  expectType<true>(
    true as { $elemMatch: { qty: { $gt: number } } } extends ItemsObject ? true : false,
  );
  expectType<true>(
    true as { sku: string; qty: number }[] extends ItemsLeaf ? true : false,
  );
  expectType<true>(true as [string, number] extends PairLeaf ? true : false);
  expectType<true>(true as readonly [string, number] extends PairLeaf ? true : false);
  expectType<false>(false as boolean extends PairLeaf ? true : false);
  expectType<true>(true as null extends BioLeaf ? true : false);
  expectType<true>(true as string extends BioLeaf ? true : false);

  User.where('name');
  User.where('name', 'neo');
  User.where('name', /neo/);
  User.where('name', { $gt: 'a', $lt: 'z' });
  User.where('name', {});
  User.find().where('name');
  User.find().where('name', 'neo');
  User.find().where('name', /neo/);
  User.find().where('name', { $in: ['neo', 'trinity'] });
  User.where('age', 18);
  User.where('age', { $gte: 18, $lt: 60 });
  User.where('age', null);
  User.where('bio', null);
  User.where('bio', /hi/);
  User.where('tags', 'ts');
  User.where('tags', ['ts', 'js']);
  User.where('tags', { $all: ['ts'], $size: 2 });
  User.find().where('tags', 'ts');
  User.where('scores', 1);
  User.where('scores', [1, 2]);
  User.where('pair', ['neo', 18]);
  User.where('matrix', ['a']);
  User.where('matrix', [['a', 'b']]);
  User.where('profile', { bio: 'hi' });
  User.where('profile', { bio: /h/, city: { $exists: true } });
  User.where('profile', { $or: [{ bio: 'hi' }, { city: 'zj' }] });
  User.find().where('profile', { bio: 'hi' });
  User.where('items', { sku: 'a' });
  User.where('items', { $elemMatch: { sku: 'a', qty: { $gt: 0 } } });
  User.find().where('items', { qty: 1 });
  User.where('profile.bio', 'hi');
  User.where('items.0.sku', { $eq: 'a' });
  User.find().where('name', 'neo').equals('neo');
  User.find().where('age', 18).gte(18);
  User.find().where('tags', 'ts').all(['ts']);

  // @ts-expect-error name 不能传数字
  User.where('name', 1);
  // @ts-expect-error Query.where name 不能传数字
  User.find().where('name', 1);
  // @ts-expect-error name 对象条件未知算子
  User.where('name', { $foo: 1 });
  // @ts-expect-error name 对象条件多余键
  User.where('name', { $gt: 'a', extra: 1 });
  // @ts-expect-error name $gt 不能传数字
  User.where('name', { $gt: 1 });
  // @ts-expect-error age 不能传字符串
  User.where('age', '18');
  // @ts-expect-error age 不能传正则
  User.where('age', /1/);
  // @ts-expect-error age 对象条件不能写正则等值
  User.where('age', { $eq: /1/ });
  // @ts-expect-error tags 元素不能是数字
  User.where('tags', 1);
  // @ts-expect-error tags 数组元素类型错误
  User.where('tags', [1]);
  User.where('pair', ['neo', 18] as const);
  User.find().where('pair', ['neo', 18]);
  User.find({ pair: { $eq: ['neo', 18] } });
  // @ts-expect-error pair where 位置类型错误
  User.where('pair', [18, 'neo']);
  // @ts-expect-error Query.where pair 位置类型错误
  User.find().where('pair', [18, 'neo']);
  // @ts-expect-error find tuple $eq 仍检查长度
  User.find({ pair: { $eq: ['neo'] } });
  // @ts-expect-error find tuple $eq 仍检查位置
  User.find({ pair: { $eq: [18, 'neo'] } });
  // @ts-expect-error profile 未知嵌套键
  User.where('profile', { nope: 1 });
  // @ts-expect-error profile 嵌套值类型错误
  User.where('profile', { bio: 1 });
  // @ts-expect-error items 未知元素键
  User.where('items', { nope: 1 });
  // @ts-expect-error items 元素值类型错误
  User.where('items', { qty: '1' });
  // @ts-expect-error 未知路径
  User.where('nam', 'neo');
  // @ts-expect-error Query.where 未知路径
  User.find().where('nam', { $gt: 'a' });
  // @ts-expect-error where('name', 'neo') 之后 equals 仍检查类型
  User.find().where('name', 'neo').equals(1);
  // @ts-expect-error where('age', 18) 之后 gte 不能传字符串
  User.find().where('age', 18).gte('18');
}

// 单独 tuple 模型：合法 where / find 可通过，$eq 仍检查长度与位置
{
  const TupleUser = defineMongooseModel('typed_query_input_tuple_where', {
    schemas: {
      pair: field.tuple([field.string(), field.number()]),
    },
  });

  TupleUser.where('pair', ['neo', 18]);
  TupleUser.find().where('pair', ['neo', 18]);
  TupleUser.where('pair', ['neo', 18] as const);
  TupleUser.find({ pair: ['neo', 18] });
  TupleUser.find({ pair: { $eq: ['neo', 18] } });
  // @ts-expect-error tuple where 位置类型错误
  TupleUser.where('pair', [18, 'neo']);
  // @ts-expect-error Query.where tuple 位置类型错误
  TupleUser.find().where('pair', [18, 'neo']);
  // @ts-expect-error tuple where 不能多写位置
  TupleUser.where('pair', ['neo', 18, true]);
  // @ts-expect-error tuple find 等值位置错误
  TupleUser.find({ pair: [18, 'neo'] });
  // @ts-expect-error tuple $eq 长度错误
  TupleUser.find({ pair: { $eq: ['neo'] } });
  // @ts-expect-error tuple $eq 位置错误
  TupleUser.find({ pair: { $eq: [18, 'neo'] } });
}
