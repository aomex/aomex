import { type TypeEqual, expectType } from 'ts-expect';
import type { Logger } from '@aomex/logger';
import { ConsoleApp, ConsoleContext, ConsoleError } from '../../src';
import { TestConsoleApp, createTestConsoleLogger } from '../../src/testing';
import { middleware } from '@aomex/common';

const language = 'zh-CN' as const;

// @ts-expect-error logger/language 必填
new ConsoleApp();
// @ts-expect-error logger/language 必填
new ConsoleApp({});

{
  const logger = createTestConsoleLogger();
  // @ts-expect-error 缺少 language
  new ConsoleApp({ logger });
  const app = new ConsoleApp({ logger, language });

  // language
  {
    new ConsoleApp({ logger, language: 'en-US' });
    // @ts-expect-error
    new ConsoleApp({ logger, language: 'zh_CN' });
  }

  // 挂载
  {
    new ConsoleApp({
      logger,
      language,
      mount: undefined,
    });
    new ConsoleApp({ logger, language, mount: [] });
    new ConsoleApp({
      logger,
      language,
      mount: [middleware.console(() => {}), middleware.mixin(() => {})],
    });
    // @ts-expect-error
    new ConsoleApp({ logger, language, mount: {} });
  }

  // logger
  {
    // @ts-expect-error 缺少 logger
    new ConsoleApp({ language });

    const withLogger = createTestConsoleLogger();
    new ConsoleApp({
      logger: withLogger,
      language,
    });
    // @ts-expect-error
    new ConsoleApp({ logger: 1, language });
  }

  // TestConsoleApp：logger/language 选填
  {
    new TestConsoleApp();
    new TestConsoleApp({});
    new TestConsoleApp({ mount: [] });
    new TestConsoleApp({ language: 'en-US' });
  }

  // 事件
  {
    app.on('error', (err, ctx, level) => {
      expectType<TypeEqual<ConsoleError, typeof err>>(true);
      expectType<TypeEqual<ConsoleContext & ConsoleApp.Props, typeof ctx>>(true);
      expectType<TypeEqual<number, typeof level>>(true);
    });

    // @ts-expect-error 监听器参数类型须匹配 error 事件
    app.on('error', (err: string) => {});

    app.on('exit', (code) => {
      expectType<TypeEqual<0 | 1, typeof code>>(true);
    });

    // @ts-expect-error 监听器参数类型须匹配 exit 事件
    app.on('exit', (code: string) => {});
  }

  // 执行
  {
    app.run();
    app.run('--foo', 'bar');
    // @ts-expect-error
    app.run([]);
  }

  // 结果
  {
    const code = await app.run();
    expectType<TypeEqual<0 | 1, typeof code>>(true);
  }

  // 关停
  {
    const done = app.exit();
    expectType<TypeEqual<Promise<void>, typeof done>>(true);
    app.exit(undefined);
    app.exit(0);
    app.exit(1);
    // @ts-expect-error
    app.exit(2);
  }

  // ctx.logger
  {
    const ctx = null as unknown as ConsoleContext;
    expectType<TypeEqual<Logger, typeof ctx.logger>>(true);
    expectType<TypeEqual<Logger, (typeof app)['logger']>>(true);
  }
}
