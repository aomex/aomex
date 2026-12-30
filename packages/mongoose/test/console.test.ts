import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeEach, expect, test, vitest } from 'vitest';
import { terminal } from '@aomex/console';
import { TestConsoleApp } from '../../console/src/testing';
import { mongooseIndex } from '../src/console';
import { getMongoBinary } from './helper/get-mongo-binary';

const modelsDir = join(import.meta.dirname, 'fixtures/index-models');

let mongod!: MongoMemoryServer;
let originalIsTTY: boolean | undefined;

beforeEach(async () => {
  mongod = await MongoMemoryServer.create({ binary: getMongoBinary() });
  await mongoose.connect(mongod.getUri(), { autoIndex: false });
  originalIsTTY = process.stdin.isTTY;
  Object.defineProperty(process.stdin, 'isTTY', {
    configurable: true,
    value: true,
  });
}, 60_000);

afterEach(async () => {
  vitest.restoreAllMocks();
  Object.defineProperty(process.stdin, 'isTTY', {
    configurable: true,
    value: originalIsTTY,
  });
  await mongoose.disconnect();
  await mongod.stop({ doCleanup: true });
});

afterAll(() => {
  // 动态 import 会被缓存，不能在每个用例后 deleteModel，否则后续无法重新注册
  for (const modelName of Object.keys(mongoose.models)) {
    mongoose.deleteModel(modelName);
  }
});

const indexNames = async (collection: string) => {
  const indexes = await mongoose.connection.collection(collection).indexes();
  return indexes.map((item) => item.name).sort();
};

test('空模型目录时没有待同步索引', async () => {
  const emptyDir = await mkdtemp(join(tmpdir(), 'aomex-index-models-'));
  try {
    const app = new TestConsoleApp({
      mount: [mongooseIndex({ models: emptyDir })],
    });
    expect(await app.run('mongoose:index')).toBe(0);
  } finally {
    await rm(emptyDir, { recursive: true, force: true });
  }
});

test('帮助文档包含默认同步指令', async () => {
  const logs: string[] = [];
  const spy = vitest.spyOn(console, 'log').mockImplementation((data) => {
    logs.push(String(data));
  });

  try {
    const app = new TestConsoleApp({
      mount: [mongooseIndex({ models: modelsDir })],
    });
    expect(await app.run('-h')).toBe(0);
    const output = logs.join('\n');
    expect(output).toContain('mongoose:index');
    expect(output).toContain('同步 MongoDB 索引');
  } finally {
    spy.mockRestore();
  }
});

test('没有待同步索引时直接结束', async () => {
  await mongoose.connection
    .collection('index_user')
    .createIndex({ email: 1 }, { unique: true });
  await mongoose.connection.collection('index_post').createIndex({ slug: 1 });
  await mongoose.connection
    .collection('index_post')
    .createIndex({ slug: -1 }, { name: 'post_slug_desc' });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  const code = await app.run('mongoose:index');
  expect(code).toBe(0);
});

test('待同步索引默认都不选中', async () => {
  const selectedFlags: Array<boolean | undefined> = [];
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    for (const choice of options.choices) {
      if (choice.disabled) continue;
      selectedFlags.push(choice.selected);
    }
    return [];
  });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  expect(selectedFlags.length).toBeGreaterThan(0);
  expect(selectedFlags.every((flag) => flag === false)).toBe(true);
});

test('确认后创建选中的索引', async () => {
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    return options.choices.flatMap((choice) =>
      'value' in choice && choice.value ? [choice.value] : [],
    );
  });
  vitest.spyOn(terminal, 'confirmYesNo').mockResolvedValue(true);

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  const code = await app.run('mongoose:index');
  expect(code).toBe(0);
  await expect(indexNames('index_user')).resolves.toEqual(['_id_', 'email_1']);
  await expect(indexNames('index_post')).resolves.toEqual([
    '_id_',
    'post_slug_desc',
    'slug_1',
  ]);
});

test('只同步选中的索引', async () => {
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    return options.choices.flatMap((choice) => {
      if (!('value' in choice) || !choice.value) return [];
      const value = choice.value as { modelName: string };
      return value.modelName === 'index_user' ? [choice.value] : [];
    });
  });
  vitest.spyOn(terminal, 'confirmYesNo').mockResolvedValue(true);

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  await expect(indexNames('index_user')).resolves.toEqual(['_id_', 'email_1']);
  await expect(indexNames('index_post')).resolves.toEqual(['_id_']);
});

test('可以删除多余索引', async () => {
  await mongoose.connection
    .collection('index_user')
    .createIndex({ email: 1 }, { unique: true });
  await mongoose.connection.collection('index_user').createIndex({ name: 1 });
  await mongoose.connection.collection('index_post').createIndex({ slug: 1 });
  await mongoose.connection
    .collection('index_post')
    .createIndex({ slug: -1 }, { name: 'post_slug_desc' });

  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    return options.choices.flatMap((choice) =>
      'value' in choice && choice.value ? [choice.value] : [],
    );
  });
  vitest.spyOn(terminal, 'confirmYesNo').mockResolvedValue(true);

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  await expect(indexNames('index_user')).resolves.toEqual(['_id_', 'email_1']);
});

test('按 n 取消后不改索引', async () => {
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    return options.choices.flatMap((choice) =>
      'value' in choice && choice.value ? [choice.value] : [],
    );
  });
  vitest.spyOn(terminal, 'confirmYesNo').mockResolvedValue(false);

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  // 加载模型可能触发 mongoose autoCreate，空集合只带 _id_，不算同步了待处理索引
  await Promise.all(
    ['index_user', 'index_post'].flatMap((name) => {
      const model = mongoose.models[name];
      return model ? [model.init()] : [];
    }),
  );
  await expect(indexNames('index_user')).resolves.toEqual(['_id_']);
  await expect(indexNames('index_post')).resolves.toEqual(['_id_']);
});

test('未选择任何索引时不执行同步', async () => {
  vitest.spyOn(terminal, 'selectMany').mockResolvedValue([]);
  const confirm = vitest.spyOn(terminal, 'confirmYesNo');

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  expect(confirm).not.toHaveBeenCalled();
});

test('未连接时报错', async () => {
  await mongoose.disconnect();
  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(1);
});

test('指令结束后保持已有连接', async () => {
  vitest.spyOn(terminal, 'selectMany').mockResolvedValue([]);

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  expect(mongoose.connection.readyState).toBe(1);
});

test('非交互终端拒绝选择', async () => {
  Object.defineProperty(process.stdin, 'isTTY', {
    configurable: true,
    value: false,
  });
  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(1);
});

test('自定义指令名', async () => {
  await mongoose.connection
    .collection('index_user')
    .createIndex({ email: 1 }, { unique: true });
  await mongoose.connection.collection('index_post').createIndex({ slug: 1 });
  await mongoose.connection
    .collection('index_post')
    .createIndex({ slug: -1 }, { name: 'post_slug_desc' });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir, commandName: 'db:index' })],
  });
  expect(await app.run('db:index')).toBe(0);
});

test('指令不匹配时交给后续中间件', async () => {
  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index:other')).toBe(1);
});

test('模型路径不存在时任务失败', async () => {
  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: join(modelsDir, 'missing-models') })],
  });
  expect(await app.run('mongoose:index')).toBe(1);
});

test('listIndexes 非 NamespaceNotFound 错误会失败', async () => {
  await import('./fixtures/index-models/user.model');
  await import('./fixtures/index-models/post.model');
  vitest
    .spyOn(mongoose.models['index_user']!, 'listIndexes')
    .mockRejectedValue(Object.assign(new Error('list failed'), { codeName: 'Boom' }));

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(1);
});

test('diff 之后再次 listIndexes 失败会中断', async () => {
  await import('./fixtures/index-models/user.model');
  await import('./fixtures/index-models/post.model');
  const model = mongoose.models['index_user']!;
  const original = model.listIndexes.bind(model);
  let calls = 0;
  vitest.spyOn(model, 'listIndexes').mockImplementation(async () => {
    calls += 1;
    if (calls > 1) {
      throw Object.assign(new Error('list again failed'), { codeName: 'Boom' });
    }
    return original();
  });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(1);
});

test('索引行展示方向，唯一索引带唯一标记', async () => {
  const labels: string[] = [];
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    labels.push(...options.choices.map((choice) => choice.label));
    return [];
  });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);

  const email = labels.find((label) => label.includes('email_1'));
  const slugDesc = labels.find((label) => label.includes('post_slug_desc'));
  const slug = labels.find((label) => label.includes('slug_1'));
  expect(email).toContain('添加');
  expect(email).toContain('unique');
  expect(email).toContain("{ email: 'asc' }");
  expect(email!.indexOf('unique')).toBeLessThan(email!.indexOf("{ email: 'asc' }"));
  expect(slug).toContain('index');
  expect(slug).toContain("{ slug: 'asc' }");
  expect(slug).not.toContain('unique');
  expect(slug!.indexOf('index')).toBeLessThan(slug!.indexOf("{ slug: 'asc' }"));
  expect(slugDesc).toContain('index');
  expect(slugDesc).toContain("{ slug: 'desc' }");
  expect(slugDesc).not.toContain('unique');
});

test('待删除的唯一索引也会标出唯一', async () => {
  await mongoose.connection
    .collection('index_user')
    .createIndex({ email: 1 }, { unique: true });
  await mongoose.connection
    .collection('index_user')
    .createIndex({ name: 1 }, { unique: true });
  await mongoose.connection.collection('index_post').createIndex({ slug: 1 });
  await mongoose.connection
    .collection('index_post')
    .createIndex({ slug: -1 }, { name: 'post_slug_desc' });
  await mongoose.connection.collection('index_post').createIndex({ title: 1 });

  const labels: string[] = [];
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    labels.push(...options.choices.map((choice) => choice.label));
    return [];
  });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);

  const uniqueDrop = labels.find((label) => label.includes('name_1'));
  const plainDrop = labels.find((label) => label.includes('title_1'));
  expect(uniqueDrop).toContain('删除');
  expect(uniqueDrop).toContain('unique');
  expect(uniqueDrop).toContain("{ name: 'asc' }");
  expect(uniqueDrop!.indexOf('unique')).toBeLessThan(
    uniqueDrop!.indexOf("{ name: 'asc' }"),
  );
  expect(plainDrop).toContain('index');
  expect(plainDrop).toContain("{ title: 'asc' }");
  expect(plainDrop).not.toContain('unique');
});

test('文本、哈希和未知方向按原值展示', async () => {
  await import('./fixtures/index-models/user.model');
  await import('./fixtures/index-models/post.model');
  vitest.spyOn(mongoose.models['index_user']!, 'diffIndexes').mockResolvedValue({
    toDrop: [],
    toCreate: [
      [{ bio: 'text' }, { name: 'bio_text' }],
      [{ token: 'hashed' }, { name: 'token_hashed' }],
      [{ loc: '2dsphere' }, { name: 'loc_2dsphere' }],
      [{ email: 'ascending' }, { unique: true }],
      [{ name: 'descending' }, {}],
      [{ age: '1' }, {}],
      [{ score: '-1' }, {}],
      [{ role: 'asc' }, {}],
      [{ rank: 'desc' }, {}],
      [{ userId: 1, createdAt: -1 }, { name: 'order_user_created' }],
      [{ 'profile.email': 1 }, { name: 'profile_email_1' }],
    ],
  } as never);
  vitest.spyOn(mongoose.models['index_post']!, 'diffIndexes').mockResolvedValue({
    toDrop: [],
    toCreate: [],
  } as never);
  vitest
    .spyOn(mongoose.models['index_user']!, 'listIndexes')
    .mockResolvedValue([{ name: '_id_', key: { _id: 1 } }] as never);
  vitest
    .spyOn(mongoose.models['index_post']!, 'listIndexes')
    .mockResolvedValue([{ name: '_id_', key: { _id: 1 } }] as never);

  const labels: string[] = [];
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    labels.push(...options.choices.map((choice) => choice.label));
    return [];
  });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  expect(labels.some((label) => label.includes("{ bio: 'text' }"))).toBe(true);
  expect(labels.some((label) => label.includes("{ token: 'hashed' }"))).toBe(true);
  expect(labels.some((label) => label.includes("{ loc: '2dsphere' }"))).toBe(true);
  expect(
    labels.some(
      (label) =>
        label.includes('unique') &&
        label.includes("{ email: 'asc' }") &&
        label.indexOf('unique') < label.indexOf("{ email: 'asc' }"),
    ),
  ).toBe(true);
  expect(labels.some((label) => label.includes("{ name: 'desc' }"))).toBe(true);
  expect(labels.some((label) => label.includes("{ age: 'asc' }"))).toBe(true);
  expect(labels.some((label) => label.includes("{ score: 'desc' }"))).toBe(true);
  expect(labels.some((label) => label.includes("{ role: 'asc' }"))).toBe(true);
  expect(labels.some((label) => label.includes("{ rank: 'desc' }"))).toBe(true);
  expect(
    labels.some((label) => label.includes("{ userId: 'asc', createdAt: 'desc' }")),
  ).toBe(true);
  expect(labels.some((label) => label.includes('{ "profile.email": \'asc\' }'))).toBe(
    true,
  );
});

test('待删除索引缺少库内定义时仍可列出', async () => {
  await import('./fixtures/index-models/user.model');
  await import('./fixtures/index-models/post.model');
  for (const modelName of ['index_user', 'index_post'] as const) {
    const model = mongoose.models[modelName]!;
    vitest.spyOn(model, 'diffIndexes').mockResolvedValue({
      toDrop: ['ghost_1'],
      toCreate: [],
    } as never);
    vitest
      .spyOn(model, 'listIndexes')
      .mockResolvedValue([{ name: '_id_', key: { _id: 1 } }] as never);
  }

  const labels: string[] = [];
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    labels.push(...options.choices.map((choice) => choice.label));
    return [];
  });

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(0);
  expect(
    labels.some(
      (label) =>
        label.includes('ghost_1') && label.includes('删除') && label.includes('{}'),
    ),
  ).toBe(true);
});

test('创建索引失败时任务报错', async () => {
  await mongoose.connection
    .collection('index_user')
    .insertMany([{ email: 'a@example.com' }, { email: 'a@example.com' }]);
  vitest.spyOn(terminal, 'selectMany').mockImplementation(async (options) => {
    return options.choices.flatMap((choice) =>
      'value' in choice && choice.value ? [choice.value] : [],
    );
  });
  vitest.spyOn(terminal, 'confirmYesNo').mockResolvedValue(true);

  const app = new TestConsoleApp({
    mount: [mongooseIndex({ models: modelsDir })],
  });
  expect(await app.run('mongoose:index')).toBe(1);
});
