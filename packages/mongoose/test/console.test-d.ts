import { expectType } from 'ts-expect';
import type { ConsoleMiddleware } from '@aomex/console';
import { mongooseIndex, type MongooseIndexOptions } from '../src/console';

{
  const md = mongooseIndex({
    models: './src/models',
  });
  expectType<ConsoleMiddleware>(md);
}

{
  const opts: MongooseIndexOptions = {
    models: './src/models',
    commandName: 'mongoose:index:admin',
  };
  void opts;
}

{
  mongooseIndex({
    // @ts-expect-error models 须为目录字符串
    models: ['./src/models', './src/legacy-models'],
  });
}

{
  mongooseIndex({
    // @ts-expect-error models 须为目录字符串
    models: { pattern: ['./src/models'] },
  });
}

{
  mongooseIndex({
    // @ts-expect-error models 须为目录字符串
    models: 1,
  });
}

{
  // @ts-expect-error models 必填
  const opts: MongooseIndexOptions = {};
  void opts;
}

{
  mongooseIndex({
    models: './src/models',
    // @ts-expect-error commandName 须为字符串
    commandName: 1,
  });
}

{
  mongooseIndex({
    models: './src/models',
    // @ts-expect-error 不接受 uri
    uri: 'mongodb://127.0.0.1:27017/app',
  });
}

{
  mongooseIndex({
    models: './src/models',
    // @ts-expect-error 不接受多余键
    extra: true,
  });
}

{
  // @ts-expect-error 主入口不导出 console 中间件
  type MainHasMongooseIndex = typeof import('../src').mongooseIndex;
  void 0 as unknown as MainHasMongooseIndex;
}
