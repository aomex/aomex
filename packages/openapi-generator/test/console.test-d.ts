import { expectType } from 'ts-expect';
import type { ConsoleMiddleware } from '@aomex/console';
import { TestWebApp } from '../../web/src/testing';
import { openapi, type OpenapiOptions } from '../src/console';

{
  const md = openapi({
    routers: [],
    app: new TestWebApp(),
    docs: { openapi: '3.2.1' },
  });
  expectType<ConsoleMiddleware>(md);
}

{
  const opts: OpenapiOptions = {
    routers: './src/routers',
    app: new TestWebApp(),
    docs: { openapi: '3.1.2' },
    commandName: 'openapi:admin',
    saveToFile: 'openapi.json',
  };
  void opts;
}

{
  // @ts-expect-error routers 必填
  const opts: OpenapiOptions = {
    app: new TestWebApp(),
    docs: { openapi: '3.2.1' },
  };
  void opts;
}

{
  // @ts-expect-error app 必填
  const opts: OpenapiOptions = {
    routers: [],
    docs: { openapi: '3.2.1' },
  };
  void opts;
}

{
  // @ts-expect-error docs 必填
  const opts: OpenapiOptions = {
    routers: [],
    app: new TestWebApp(),
  };
  void opts;
}

{
  const opts: OpenapiOptions = {
    routers: [],
    app: new TestWebApp(),
    docs: {
      // @ts-expect-error 不支持未发布版本
      openapi: '3.3.0',
    },
  };
  void opts;
}

{
  openapi({
    routers: [],
    app: new TestWebApp(),
    docs: { openapi: '3.2.1' },
    // @ts-expect-error commandName 须为字符串
    commandName: 1,
  });
}

{
  // @ts-expect-error 主入口不再导出 console 中间件
  type MainHasOpenapi = typeof import('../src').openapi;
  void 0 as unknown as MainHasOpenapi;
}

{
  // @ts-expect-error 主入口不再导出 console 相关 spinner
  type MainHasSpinner = typeof import('../src').generateOpenapiWithSpinner;
  void 0 as unknown as MainHasSpinner;
}

{
  // @ts-expect-error 主入口不再导出 console 相关 spinner 选项
  type MainHasSpinnerOptions = import('../src').GenerateOpenapiWithSpinnerOptions;
  void 0 as unknown as MainHasSpinnerOptions;
}
