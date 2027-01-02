import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { defineMongooseModel, field } from '../src';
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

const createNestedModel = () =>
  defineMongooseModel('runtime_nested_array_paths', {
    schemas: {
      matrix: field.array(field.array(field.string())),
      grid: field.array(field.array({ o: field.string(), n: field.number() })),
      cube: field.array(field.array(field.array(field.number()))),
    },
  });

test('嵌套数组可以按下标和内层字段查询', async () => {
  const Nested = createNestedModel();
  await Nested.create({
    matrix: [
      ['a', 'b'],
      ['c', 'd'],
    ],
    grid: [
      [
        { o: 'x', n: 1 },
        { o: 'y', n: 2 },
      ],
    ],
    cube: [[[3, 4]]],
  });
  await Nested.create({
    matrix: [['z']],
    grid: [[{ o: 'q', n: 9 }]],
    cube: [[[8]]],
  });

  const byCell = await Nested.find({ 'matrix.0.1': 'b' }).lean();
  expect(byCell).toHaveLength(1);
  expect(byCell[0]?.matrix?.[0]?.[1]).toBe('b');

  const byInner = await Nested.find({ 'matrix.0': ['a', 'b'] }).lean();
  expect(byInner).toHaveLength(1);

  const byFirstCell = await Nested.find({ 'matrix.0.0': 'a' }).lean();
  expect(byFirstCell).toHaveLength(1);

  const byGridIndex = await Nested.find({ 'grid.0.0.o': 'x' }).lean();
  expect(byGridIndex).toHaveLength(1);
  expect(byGridIndex[0]?.grid?.[0]?.[0]?.n).toBe(1);

  const byGridField = await Nested.find({ 'grid.0.o': 'y' }).lean();
  expect(byGridField).toHaveLength(1);

  const byCube = await Nested.find({ 'cube.0.0.1': 4 }).lean();
  expect(byCube).toHaveLength(1);
});

test('嵌套数组可以按下标更新和 distinct', async () => {
  const Nested = createNestedModel();
  const created = await Nested.create({
    matrix: [
      ['a', 'b'],
      ['c', 'd'],
    ],
    grid: [[{ o: 'x', n: 1 }]],
    cube: [[[3]]],
  });

  await Nested.updateOne({ _id: created._id }, { $set: { 'matrix.0.1': 'bb' } });
  await Nested.updateOne({ _id: created._id }, { $inc: { 'grid.0.0.n': 4 } });
  await Nested.updateOne({ _id: created._id }, { $set: { 'cube.0.0.0': 7 } });

  const updated = await Nested.findById(created._id).lean();
  expect(updated?.matrix?.[0]?.[1]).toBe('bb');
  expect(updated?.grid?.[0]?.[0]?.n).toBe(5);
  expect(updated?.cube?.[0]?.[0]?.[0]).toBe(7);

  const cells = await Nested.distinct('matrix.0.1');
  expect(cells).toEqual(['bb']);
});
