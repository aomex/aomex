import { expectType } from 'ts-expect';
import type { ConsoleMiddleware } from '@aomex/console';
import { asyncapi, type AsyncapiOptions } from '../src/console';

{
  const md = asyncapi({
    channels: [],
    docs: { asyncapi: '3.1.0' },
  });
  expectType<ConsoleMiddleware>(md);
}

{
  const opts: AsyncapiOptions = {
    channels: './src/channels',
    docs: { asyncapi: '3.0.0' },
    commandName: 'asyncapi:admin',
    saveToFile: 'asyncapi.yaml',
  };
  void opts;
}

{
  // @ts-expect-error channels 必填
  const opts: AsyncapiOptions = {
    docs: { asyncapi: '3.1.0' },
  };
  void opts;
}

{
  // @ts-expect-error docs 必填
  const opts: AsyncapiOptions = {
    channels: [],
  };
  void opts;
}

{
  const opts: AsyncapiOptions = {
    channels: [],
    docs: {
      // @ts-expect-error 不支持 2.x
      asyncapi: '2.6.0',
    },
  };
  void opts;
}

{
  asyncapi({
    channels: [],
    docs: { asyncapi: '3.1.0' },
    // @ts-expect-error commandName 须为字符串
    commandName: 1,
  });
}

{
  // @ts-expect-error 主入口不再导出 console 中间件
  type MainHasAsyncapi = typeof import('../src').asyncapi;
  void 0 as unknown as MainHasAsyncapi;
}

{
  // @ts-expect-error 主入口不再导出 console 相关 spinner
  type MainHasSpinner = typeof import('../src').generateAsyncapiWithSpinner;
  void 0 as unknown as MainHasSpinner;
}

{
  // @ts-expect-error 主入口不再导出 console 相关 spinner 选项
  type MainHasSpinnerOptions = import('../src').GenerateAsyncapiWithSpinnerOptions;
  void 0 as unknown as MainHasSpinnerOptions;
}
