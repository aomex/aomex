import EventEmitter from 'node:events';
import { hideBin } from 'yargs/helpers';
import {
  I18n,
  Middleware,
  compose,
  ensureI18nLanguage,
  internalDestroyServices,
  middleware,
  type I18nLanguage,
} from '@aomex/common';
import { ConsoleInput } from './input';
import { ConsoleContext } from './context';
import { helpLogger } from '../middleware/help-logger';
import type { ConsoleMiddlewareToken } from '../override';
import { type Union2Intersection } from '@aomex/internal-tools';
import { ConsoleError } from '../utils/console-error';

export namespace ConsoleApp {
  /** 与构造参数 `logger` 相同 */
  export type Logger = import('@aomex/logger').Logger;

  export interface Option<T extends ConsoleMiddlewareToken[] | []> {
    /**
     * 全局中间件
     * ```typescript
     *
     * const app = new ConsoleApp({
     *   logger,
     *   language: 'zh-CN',
     *   mount: [md1, md2],
     * });
     *
     * declare module '@aomex/console' {
     *   namespace ConsoleApp {
     *     type T = ConsoleApp.Infer<typeof app>;
     *     interface Props extends T {}
     *   }
     * }
     * ```
     */
    mount?: T;
    /**
     * 应用日志实例（`new Logger({ transports })`）。
     * 默认 `error` 监听 / `ctx.logger` 均走此实例。
     * 首次写日志时懒连接，并经内部 `registerLifecycle` 随 App 关停自动销毁。
     *
     * ```ts
     * import { Logger, ConsoleTransport } from '@aomex/logger';
     *
     * const logger = new Logger({
     *   transports: [{ transport: new ConsoleTransport() }],
     * });
     * new ConsoleApp({
     *   logger,
     *   language: 'zh-CN',
     * });
     * ```
     */
    logger: Logger;
    /**
     * 全局语言，只能是内置规范码（如 `zh-CN` / `en-US`）。
     * 异步语言包会在执行指令前按需加载。
     */
    language: I18nLanguage;
  }

  export type Infer<T> =
    T extends ConsoleApp<infer U>
      ? U extends any[]
        ? Union2Intersection<Middleware.CollectArrayType<U[number]>>
        : unknown
      : unknown;

  export interface Props {}
}

export class ConsoleApp<
  T extends ConsoleMiddlewareToken[] | [] = any[],
> extends EventEmitter<{
  error: [err: ConsoleError, ctx: ConsoleContext & ConsoleApp.Props, level: number];
}> {
  level: number = 0;
  protected readonly middlewareList: Middleware[];
  protected readonly logger: ConsoleApp.Logger;

  constructor(protected readonly options: ConsoleApp.Option<T>) {
    super();
    this.middlewareList = options.mount || [];
    this.logger = options.logger;
    this.bindServicesShutdown();
  }

  protected bindServicesShutdown() {
    // 不传 code：只销毁，不改写已有 process.exitCode（避免盖掉用户 exit(1)）
    const destroy = () => {
      void this.exit();
    };
    // beforeExit：异步 onDestroy 会拖住事件循环直至结束（已销毁时为幂等空操作）
    process.once('beforeExit', destroy);

    // 信号：监听后不再走默认退出；销毁完成后若事件循环已空则自然退出。
    // 不调用 process.exit：未释放句柄时应挂起，便于暴露生命周期问题。
    process.once('SIGTERM', destroy);
    process.once('SIGINT', destroy);
  }

  /**
   * 执行指令。如果不传参数，则使用内置的`process.argv`
   * ```typescript
   * app.run('schedule:a')
   * app.run('schedule:a', '-f', '--type', 'all')
   * ```
   *
   * 指令跑完后若仍有 Logger / 连接等句柄，需再调 `exit(code)` 销毁生命周期，进程才能自然退出：
   * ```typescript
   * const code = await app.run();
   * await app.exit(code);
   * ```
   */
  public async run(...commands: string[]): Promise<0 | 1> {
    const currentLevel = this.level++;
    const input = new ConsoleInput(
      this,
      commands.length ? commands : hideBin(process.argv),
    );
    const ctx = new ConsoleContext(this, input);

    // 至少需要一个监听者，否则程序会报错
    if (!this.listenerCount('error')) {
      this.on('error', (err) => {
        void this.logger.error(err);
      });
    }

    try {
      await compose([
        middleware.mixin(async (_, next) => {
          const language = this.options.language;
          await ensureI18nLanguage(language);
          return I18n.provider(language, next);
        }),
        helpLogger(this.middlewareList),
        ...this.middlewareList,
      ])(ctx);
      return 0;
    } catch (e) {
      const err = ConsoleError.from(e);
      this.emit('error', err, ctx as ConsoleContext & ConsoleApp.Props, currentLevel);
      return 1;
    } finally {
      --this.level;
    }
  }

  /**
   * 销毁已登记的 `combineServices` / `registerLifecycle`，释放句柄以便进程自然退出。
   *
   * - 传入 `code` 时写入 `process.exitCode`；未传则不改写（信号 / `beforeExit` 走此路径，避免盖掉已设的失败码）
   * - 销毁失败：`console.error` 后置码为 `1`（不用 Logger，避免 `onDestroy` 清空 `ready` 后再懒连接占句柄）
   * - 幂等；不调用 `process.exit`
   *
   * ```typescript
   * const code = await app.run();
   * await app.exit(code);
   * ```
   */
  public async exit(code?: 0 | 1): Promise<void> {
    try {
      await internalDestroyServices();
    } catch (err) {
      // Logger 可能已销毁并清空 ready；再走 logger.error 会重新 registerLifecycle
      console.error(err);
      process.exitCode = 1;
      return;
    }
    if (code !== undefined) {
      process.exitCode = code;
    }
  }
}
