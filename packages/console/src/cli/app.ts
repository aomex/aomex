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
  /**
   * 关停收尾完成（`combineServices` / `registerLifecycle` 销毁结束）。
   * `code`：干净结束为传入值或无参时的 `0`；销毁失败为 `1`。
   * 框架不调用 `process.exit`：由监听方决定退出；若仍有未释放句柄，进程会挂起以便暴露生命周期问题。
   *
   * ```ts
   * app.on('exit', (code) => {
   *   process.exit(code);
   * });
   * ```
   */
  exit: [code: 0 | 1];
}> {
  level: number = 0;
  protected readonly middlewareList: Middleware[];
  protected readonly logger: ConsoleApp.Logger;
  /** 关停进行中：后续 `exit()` 幂等空操作，只 emit 一次 */
  protected exiting = false;

  constructor(protected readonly options: ConsoleApp.Option<T>) {
    super();
    this.middlewareList = options.mount || [];
    this.logger = options.logger;
    this.bindServicesShutdown();
  }

  protected bindServicesShutdown() {
    // 无参 exit：成功 emit 0、失败 emit 1；已 exit 过则幂等（不会二次 emit）
    const destroy = () => {
      void this.exit();
    };
    // beforeExit：异步 onDestroy 会拖住事件循环直至结束（已销毁时为幂等空操作）
    process.once('beforeExit', destroy);

    // 信号：监听后不再走默认退出；销毁完成后由 exit 事件通知监听方。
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
   * 指令跑完后若仍有 Logger / 连接等句柄，需监听 `exit` 并调 `exit(code)` 销毁生命周期：
   * ```typescript
   * app.on('exit', (code) => {
   *   process.exit(code);
   * });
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
   * 销毁已登记的 `combineServices` / `registerLifecycle`，完成后触发 `exit` 事件。
   *
   * - 传入 `code` 时成功则 `emit('exit', code)`；未传则成功为 `0`（信号 / `beforeExit`）
   * - 销毁失败：`console.error` 后 `emit('exit', 1)`（不用 Logger，避免 `onDestroy` 清空 `ready` 后再懒连接占句柄）
   * - 幂等（只 emit 一次）；不调用 `process.exit` / 不写 `process.exitCode`
   *
   * ```typescript
   * app.on('exit', (code) => {
   *   process.exit(code);
   * });
   * const code = await app.run();
   * await app.exit(code);
   * ```
   */
  public async exit(code?: 0 | 1): Promise<void> {
    if (this.exiting) return;
    this.exiting = true;
    let exitCode: 0 | 1 = code ?? 0;
    try {
      await internalDestroyServices();
    } catch (err) {
      // Logger 可能已销毁并清空 ready；再走 logger.error 会重新 registerLifecycle
      console.error(err);
      exitCode = 1;
    } finally {
      this.emit('exit', exitCode);
    }
  }
}
