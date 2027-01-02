import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  field,
  type DocumentPath,
  type PathValue,
  type QueryDocument,
  type UpdatePath,
} from '../src';

type HasPath<Doc, Path extends string> = Path extends DocumentPath<Doc> ? true : false;
type HasUpdatePath<Doc, Path extends string> =
  Path extends UpdatePath<Doc> ? true : false;

const Nested = defineMongooseModel('typed_nested_array_paths', {
  schemas: {
    tags: field.array(field.string()),
    items: field.array({ sku: field.string(), qty: field.number() }),
    matrix: field.array(field.array(field.string())),
    grid: field.array(field.array({ o: field.string(), n: field.number() })),
    cube: field.array(field.array(field.array(field.number()))),
    tuples: field.array(field.tuple([field.string(), field.number()])),
    pair: field.tuple([field.string(), field.number()]),
    maybe: field.array(field.array(field.string())).optional(),
    boxed: {
      matrix: field.array(field.array(field.string())),
    },
  },
});

type Doc = QueryDocument<{
  tags: string[];
  items: { sku: string; qty: number }[];
  matrix: string[][];
  grid: { o: string; n: number }[][];
  cube: number[][][];
  tuples: [string, number][];
  pair: [string, number];
  maybe?: string[][] | undefined;
  boxed: { matrix: string[][] };
}>;

// 一层数组路径保持原样
{
  expectType<true>(true as HasPath<Doc, 'tags'>);
  expectType<true>(true as HasPath<Doc, 'tags.0'>);
  expectType<true>(true as HasPath<Doc, 'items'>);
  expectType<true>(true as HasPath<Doc, 'items.sku'>);
  expectType<true>(true as HasPath<Doc, 'items.0'>);
  expectType<true>(true as HasPath<Doc, 'items.0.sku'>);
  expectType<true>(true as HasPath<Doc, 'items.qty'>);
  expectType<false>(false as HasPath<Doc, 'tags.map'>);
  expectType<false>(false as HasPath<Doc, 'tags.length'>);
  expectType<false>(false as HasPath<Doc, 'items.0.missing'>);
}

// 嵌套数组只展开下标和内层字段，不把数组方法当成路径
{
  expectType<true>(true as HasPath<Doc, 'matrix'>);
  expectType<true>(true as HasPath<Doc, 'matrix.0'>);
  expectType<true>(true as HasPath<Doc, 'matrix.0.1'>);
  expectType<true>(true as HasPath<Doc, 'grid'>);
  expectType<true>(true as HasPath<Doc, 'grid.0'>);
  expectType<true>(true as HasPath<Doc, 'grid.0.0'>);
  expectType<true>(true as HasPath<Doc, 'grid.0.o'>);
  expectType<true>(true as HasPath<Doc, 'grid.0.0.o'>);
  expectType<true>(true as HasPath<Doc, 'grid.0.n'>);
  expectType<true>(true as HasPath<Doc, 'grid.0.0.n'>);
  expectType<false>(false as HasPath<Doc, 'grid.o'>);
  expectType<false>(false as HasPath<Doc, 'grid.n'>);
  expectType<true>(true as HasPath<Doc, 'cube.0.1.2'>);
  expectType<true>(true as HasPath<Doc, 'maybe.0.1'>);
  expectType<true>(true as HasPath<Doc, 'boxed.matrix.0.1'>);
  expectType<true>(true as HasPath<Doc, 'tuples.0'>);
  expectType<true>(true as HasPath<Doc, 'tuples.0.0'>);
  expectType<true>(true as HasPath<Doc, 'tuples.0.1'>);
  expectType<true>(true as HasPath<Doc, 'pair.0'>);
  expectType<true>(true as HasPath<Doc, 'pair.1'>);
  expectType<false>(false as HasPath<Doc, 'pair.2'>);

  expectType<false>(false as HasPath<Doc, 'matrix.map'>);
  expectType<false>(false as HasPath<Doc, 'matrix.length'>);
  expectType<false>(false as HasPath<Doc, 'matrix.filter'>);
  expectType<false>(false as HasPath<Doc, 'matrix.0.map'>);
  expectType<false>(false as HasPath<Doc, 'matrix.0.length'>);
  expectType<false>(false as HasPath<Doc, 'matrix.at'>);
  expectType<false>(false as HasPath<Doc, 'grid.map'>);
  expectType<false>(false as HasPath<Doc, 'grid.0.concat'>);
  expectType<false>(false as HasPath<Doc, 'grid.0.0.missing'>);
  expectType<false>(false as HasPath<Doc, 'cube.map'>);
  expectType<false>(false as HasPath<Doc, 'cube.0.flat'>);
  expectType<false>(false as HasPath<Doc, 'tuples.0.map'>);
  expectType<false>(false as HasPath<Doc, 'boxed.matrix.length'>);
}

// PathValue 要能穿过嵌套数组
{
  expectType<TypeEqual<PathValue<Doc, 'matrix'>, string[][]>>(true);
  expectType<TypeEqual<PathValue<Doc, 'matrix.0'>, string[]>>(true);
  expectType<TypeEqual<PathValue<Doc, 'matrix.0.1'>, string>>(true);
  expectType<TypeEqual<PathValue<Doc, 'grid.0.o'>, string>>(true);
  expectType<TypeEqual<PathValue<Doc, 'grid.0.0.o'>, string>>(true);
  expectType<TypeEqual<PathValue<Doc, 'grid.0.0.n'>, number>>(true);
  expectType<TypeEqual<PathValue<Doc, 'cube.0.1.2'>, number>>(true);
  expectType<TypeEqual<PathValue<Doc, 'items.sku'>, string>>(true);
  expectType<TypeEqual<PathValue<Doc, 'items.0.qty'>, number>>(true);
  expectType<TypeEqual<PathValue<Doc, 'boxed.matrix.0.1'>, string>>(true);
  expectType<TypeEqual<PathValue<Doc, 'tuples.0.1'>, number>>(true);
  expectType<TypeEqual<PathValue<Doc, 'pair.0'>, string>>(true);
  expectType<TypeEqual<PathValue<Doc, 'pair.1'>, number>>(true);
}

// 更新路径：位置符后面继续走内层下标或字段，不能跟数组方法
{
  expectType<true>(true as HasUpdatePath<Doc, 'tags.$'>);
  expectType<true>(true as HasUpdatePath<Doc, 'items.$.qty'>);
  expectType<true>(true as HasUpdatePath<Doc, 'items.$[].sku'>);
  expectType<true>(true as HasUpdatePath<Doc, 'matrix.$'>);
  expectType<true>(true as HasUpdatePath<Doc, 'matrix.$.0'>);
  expectType<true>(true as HasUpdatePath<Doc, 'matrix.$[].1'>);
  expectType<true>(true as HasUpdatePath<Doc, 'grid.$.0.o'>);
  expectType<true>(true as HasUpdatePath<Doc, 'grid.$[elem].0.n'>);
  expectType<false>(false as HasUpdatePath<Doc, 'matrix.$.map'>);
  expectType<false>(false as HasUpdatePath<Doc, 'matrix.$[].length'>);
  expectType<false>(false as HasUpdatePath<Doc, 'grid.$.map'>);
}

// 模型查询 / 排序 / 投影 / 更新都要接受嵌套数组路径
{
  Nested.find({ matrix: [['a']] });
  Nested.find({ 'matrix.0': 'a' });
  Nested.find({ 'matrix.0.1': 'b' });
  Nested.find({ 'matrix.0.1': { $in: ['a', 'b'] } });
  Nested.find({ grid: [[{ o: 'x', n: 1 }]] });
  Nested.find({ 'grid.0.o': 'x' });
  Nested.find({ 'grid.0.0.o': 'x' });
  Nested.find({ 'grid.0.0.n': { $gt: 0 } });
  Nested.find({ 'cube.0.1.2': 3 });
  Nested.find({ 'maybe.0.1': 'z' });
  Nested.find({ 'boxed.matrix.0.1': 'q' });
  Nested.find({ 'tuples.0.1': 2 });
  Nested.find({ 'items.sku': 'a' });
  Nested.find({ 'tags.0': 'ts' });
  Nested.find({ $expr: { $eq: ['$matrix.0.1', 'b'] } });
  Nested.find({ $expr: { $eq: ['$grid.0.0.o', 'x'] } });
  Nested.where('matrix.0.1', 'b');
  Nested.where('grid.0.0.n', { $gte: 1 });
  Nested.distinct('matrix.0.1');
  Nested.distinct('grid.0.o');
  Nested.find().sort({ 'matrix.0.1': 1 });
  Nested.find().sort({ 'grid.0.0.n': -1 });
  Nested.find().select({ 'matrix.0': 1 });
  Nested.find().select({ 'grid.0.0.o': 1 });
  Nested.find({}, { 'cube.0.1.2': 1 });
  Nested.updateOne({}, { $set: { 'matrix.0.1': 'c' } });
  Nested.updateOne({}, { $set: { 'grid.0.0.o': 'y' } });
  Nested.updateOne({}, { $inc: { 'grid.0.0.n': 1 } });
  Nested.updateOne({}, { $inc: { 'cube.0.1.2': 2 } });
  Nested.updateOne({ 'matrix.0': 'a' }, { $set: { 'matrix.$': ['z'] } });
  Nested.updateOne({ 'grid.0.o': 'x' }, { $set: { 'grid.$.0.o': 'y' } });
  Nested.updateOne({}, { $set: { 'items.$.qty': 2 } });

  const matrixCell = await Nested.distinct('matrix.0.1');
  expectType<string[]>(matrixCell);
  const gridField = await Nested.distinct('grid.0.0.o');
  expectType<string[]>(gridField);
  const cubeCell = await Nested.distinct('cube.0.1.2');
  expectType<number[]>(cubeCell);

  // @ts-expect-error 嵌套对象数组不能省略中间下标
  Nested.find({ 'grid.o': 'x' });
  // @ts-expect-error 嵌套数组不能把 map 当成查询路径
  Nested.find({ 'matrix.map': 1 });
  // @ts-expect-error 嵌套数组不能把 length 当成查询路径
  Nested.find({ 'matrix.length': 2 });
  // @ts-expect-error 内层数组也不能把 map 当成查询路径
  Nested.find({ 'matrix.0.map': 1 });
  // @ts-expect-error 嵌套对象数组不能把 concat 当成查询路径
  Nested.find({ 'grid.0.concat': [] });
  // @ts-expect-error 嵌套对象数组未知字段
  Nested.find({ 'grid.0.0.missing': 1 });
  // @ts-expect-error 三层数组不能把 flat 当成查询路径
  Nested.find({ 'cube.0.flat': 1 });
  // @ts-expect-error 元组数组不能把 map 当成查询路径
  Nested.find({ 'tuples.0.map': 1 });
  // @ts-expect-error 嵌套对象里的数组也不能走方法名
  Nested.find({ 'boxed.matrix.length': 1 });
  // @ts-expect-error distinct 不能走数组方法路径
  Nested.distinct('matrix.map');
  // @ts-expect-error where 不能走数组方法路径
  Nested.where('matrix.length', 2);
  // @ts-expect-error sort 不能走数组方法路径
  Nested.find().sort({ 'matrix.map': 1 });
  // @ts-expect-error select 不能走数组方法路径
  Nested.find().select({ 'grid.0.concat': 1 });
  // @ts-expect-error $expr 不能走数组方法路径
  Nested.find({ $expr: { $eq: ['$matrix.map', 1] } });
  // @ts-expect-error 更新不能走数组方法路径
  Nested.updateOne({}, { $set: { 'matrix.0.map': 1 } });
  // @ts-expect-error 位置更新不能走数组方法路径
  Nested.updateOne({}, { $set: { 'matrix.$.length': 1 } });
  // @ts-expect-error 嵌套数组单元格类型错误
  Nested.find({ 'matrix.0.1': 1 });
  // @ts-expect-error 嵌套对象数组字段类型错误
  Nested.find({ 'grid.0.0.n': '1' });
}
