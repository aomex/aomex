import { registerLifecycle } from '@aomex/common';
import cleanStack from 'clean-stack';
import { AsyncLocalStorage } from 'node:async_hooks';
import timers from 'node:timers/promises';
import type { Transport } from './transports/transport';
import {
  LOGGER_LEVELS,
  type LogRecord,
  type LoggerBindings,
  type LoggerLevel,
  type LoggerLevelGate,
  type SerializedError,
} from './types';

export namespace Logger {
  export type Level = LoggerLevel;
  export type LevelGate = LoggerLevelGate;

  export interface TransportEntry {
    transport: Transport;
    /**
     * 该 transport 的等级门槛。默认全开。
     * - `'warn'`：warn 及以上
     * - `{ min: 'info', max: 'error' }`：闭区间
     */
    level?: LevelGate;
    /**
     * 为 `true` 时跳过该 transport（不 `onInit` / 不投递 / 不 `flush` / 不 `onDestroy`）。
     */
    disabled?: boolean;
  }

  /**
   * `cleanStack` 开启后的附加选项（Node 内核帧始终去掉）。
   */
  export interface CleanStackOptions {
    /**
     * 是否去掉路径含 `node_modules` 的帧。默认 `true`；`false` 则保留依赖栈。
     */
    nodeModules?: boolean;
    /**
     * 额外路径关键词：帧路径包含任一非空字符串则去掉该帧。与 `nodeModules` 叠加。默认 `[]`。
     */
    exclude?: readonly string[];
    /**
     * 美化路径：`file://` 转为普通路径，家目录缩为 `~`。默认 `true`。
     * 与默认的 `basePath`（`process.cwd()`）一起用时，项目内路径会更短、更好读。
     * 设为 `false` 则不做上述美化（仍可能按 `basePath` 相对化）。
     */
    pretty?: boolean;
    /**
     * 从帧路径去掉此前缀，转为相对路径。默认 `process.cwd()`（项目根目录），配合 `pretty` 使用。
     * 设为 `false` 则不相对化，保留绝对路径。
     */
    basePath?: string | false;
  }

  export interface Options {
    /**
     * 日志出口。默认 `[]`（静默）。
     */
    transports?: TransportEntry[];
    /**
     * 序列化异常时清洗 `stack`：始终去掉 Node 内核帧；默认同时去掉 `node_modules`。
     * - `true` / `{}`：按默认规则删帧
     * - `{ nodeModules, exclude, pretty, basePath }`：细调依赖帧、关键词与路径改写
     * 默认 `false`。
     */
    cleanStack?: boolean | CleanStackOptions;
  }
}

type TransportGate = {
  transport: Transport;
  level?: LoggerLevelGate;
  disabled: boolean;
};

/**
 * 应用日志：组合 transports。首次投递 / `flush` 经 `ensureReady` 懒连接，
 * 并在内部 `registerLifecycle`，随 App 关停自动销毁。
 *
 * ```typescript
 * import { Logger, ConsoleTransport, FileTransport } from '@aomex/logger';
 *
 * const logger = new Logger({
 *   transports: [
 *     { transport: new ConsoleTransport(), level: 'debug' },
 *     {
 *       transport: new FileTransport({ file: './app.log' }),
 *       level: { min: 'warn', max: 'error' },
 *     },
 *   ],
 * });
 *
 * logger.info('hello');
 * logger.error(err, 'checkout failed');
 *
 * await logger.withBindings({ requestId: '…' }, async () => {
 *   logger.info('ok');
 * });
 *
 * new WebApp({ logger, language, proxyIP });
 * ```
 */
export class Logger {
  private readonly logs: LogRecord[] = [];
  private readonly transportGates: TransportGate[];
  private readonly cleanStackOptions: false | Logger.CleanStackOptions;
  private timer?: NodeJS.Timeout;
  private ready?: Promise<void>;
  private readonly bindingsStorage = new AsyncLocalStorage<LoggerBindings>();

  constructor(options: Logger.Options = {}) {
    this.cleanStackOptions =
      options.cleanStack === true
        ? {}
        : options.cleanStack === false || options.cleanStack == null
          ? false
          : options.cleanStack;
    this.transportGates = (options.transports ?? []).map(
      ({ transport, level, disabled }) => ({
        transport,
        level,
        disabled: disabled === true,
      }),
    );
  }

  /** 等待内存队列输送完毕，并 flush 各 transport 内部缓冲 */
  async flush(): Promise<void> {
    await this.ensureReady();
    await this.drainQueue();
  }

  /**
   * 极细诊断（逐步追踪、协议细节等）。仅文案；异常请用 `warn` / `error` / `fatal`。
   * 生产是否输出取决于 transport 的 `level` 门禁（框架不按 `NODE_ENV` 自动关）。
   */
  trace(message: string): void {
    this.write('trace', message);
  }

  /**
   * 开发调试（关键变量、分支走向）。仅文案；异常请用 `warn` / `error` / `fatal`。
   * 生产是否输出取决于 transport 的 `level` 门禁（框架不按 `NODE_ENV` 自动关）。
   */
  debug(message: string): void {
    this.write('debug', message);
  }

  /**
   * 正常业务事件（启动就绪、请求/任务成功等）。仅文案；异常请用 `warn` / `error` / `fatal`。
   */
  info(message: string): void {
    this.write('info', message);
  }

  /**
   * 可恢复异常或需关注的降级（重试、兜底、配置不当）。可带 `err`。
   */
  warn(message: string): void;
  warn(err: unknown): void;
  warn(err: unknown, message: string): void;
  warn(messageOrError: unknown, message?: string): void {
    this.write('warn', messageOrError, message);
  }

  /**
   * 请求/任务失败，进程通常仍可继续（未处理异常、下游失败）。可带 `err`。
   */
  error(message: string): void;
  error(err: unknown): void;
  error(err: unknown, message: string): void;
  error(messageOrError: unknown, message?: string): void {
    this.write('error', messageOrError, message);
  }

  /**
   * 进程级致命错误（启动失败、数据损坏等），打完后通常应退出。可带 `err`。
   */
  fatal(message: string): void;
  fatal(err: unknown): void;
  fatal(err: unknown, message: string): void;
  fatal(messageOrError: unknown, message?: string): void {
    this.write('fatal', messageOrError, message);
  }

  /**
   * 在异步上下文中挂上 `bindings`，回调内（含 `await`）写出的日志都会带上这些字段。
   * 嵌套 `withBindings` 时与外层合并，同名键由内层覆盖。始终返回 `Promise`。
   *
   * ```typescript
   * await logger.withBindings({ requestId: 'req-1' }, async () => {
   *   logger.info('ok');
   * });
   * ```
   */
  async withBindings<T>(
    bindings: LoggerBindings,
    callback: () => Promise<T>,
  ): Promise<T> {
    const parent = this.bindingsStorage.getStore();
    const merged = parent ? { ...parent, ...bindings } : { ...bindings };
    return this.bindingsStorage.run(merged, callback);
  }

  /** 当前异步上下文中的 bindings（浅拷贝）；无上下文时为空对象 */
  bindings(): LoggerBindings {
    return { ...(this.bindingsStorage.getStore() ?? {}) };
  }

  /**
   * 写入一条日志。子类自定义方法时可复用。
   *
   * - `write('info', 'hello')`
   * - `write('warn', err)` / `write('error', err)` — `err` 为 `unknown`（含 `catch` 值）
   * - `write('error', err, 'checkout failed')`
   */
  protected write(level: LoggerLevel, messageOrError: unknown, message?: string): void {
    const normalized = this.normalizeLogArgs(messageOrError, message);
    const store = this.bindingsStorage.getStore();
    const bindings =
      store != null && Object.keys(store).length > 0 ? { ...store } : undefined;
    this.logs.push({
      timestamp: new Date(),
      level,
      message: normalized.message,
      ...(normalized.exception ? { exception: normalized.exception } : {}),
      ...(bindings ? { bindings } : {}),
    });
    this.timer ||= setTimeout(() => {
      void this.consume()
        .catch((err) => {
          const detail = Error.isError(err) ? (err.stack ?? err.message) : String(err);
          console.error(`[aomex/logger] consume failed: ${detail}`);
        })
        .finally(() => {
          this.timer = undefined;
        });
    });
  }

  /**
   * 将任意抛出值序列化为 `exception` 字段（`Error` 走完整 stack/cause，其它值降级）。
   * 开启 `cleanStack` 时，会清洗自身与 `cause` 链上的 `stack`。
   */
  protected serializeUnknown(
    value: unknown,
    seen: WeakSet<object> = new WeakSet(),
  ): SerializedError {
    if (Error.isError(value)) {
      if (seen.has(value)) {
        return { type: value.name || 'Error', message: '[Circular]' };
      }
      seen.add(value);

      const out: SerializedError = {
        type: value.name || 'Error',
        message: value.message,
      };
      if (value.stack) {
        out.stack = this.cleanStackOptions
          ? this.cleanErrorStack(value.stack)
          : value.stack;
      }
      if (value.cause !== undefined) {
        out.cause = this.serializeUnknown(value.cause, seen);
      }
      return out;
    }

    if (typeof value === 'string') {
      return { type: 'string', message: value };
    }

    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) {
        return { type: 'Object', message: '[Circular]' };
      }
      seen.add(value);
      const type = value.constructor?.name || 'Object';
      let message: string;
      try {
        message = JSON.stringify(value) ?? String(value);
      } catch {
        message = Object.prototype.toString.call(value);
      }
      return { type, message };
    }

    if (value === undefined) {
      return { type: 'undefined', message: 'undefined' };
    }
    if (value === null) {
      return { type: 'null', message: 'null' };
    }
    return { type: typeof value, message: String(value) };
  }

  /**
   * - 仅传 `string` → 普通文案，不挂 `exception`
   * - 传 `unknown`（可再跟 message）→ 序列化到 `exception`
   */
  protected normalizeLogArgs(
    messageOrError: unknown,
    message?: string,
  ): { message: string; exception?: SerializedError } {
    if (typeof messageOrError === 'string' && message === undefined) {
      return { message: messageOrError };
    }
    const exception = this.serializeUnknown(messageOrError);
    return {
      message: message ?? exception.message,
      exception,
    };
  }

  /**
   * 清洗单段 stack：去掉 Node 内核帧；默认再去掉 `node_modules`；
   * 并按 `exclude` / `pretty` / `basePath` 处理。子类可 override 自定义规则。
   */
  protected cleanErrorStack(stack: string): string {
    const opts = this.cleanStackOptions || {};
    return (
      cleanStack(stack, {
        pretty: opts.pretty !== false,
        basePath: opts.basePath === false ? undefined : (opts.basePath ?? process.cwd()),
        pathFilter: this.resolveCleanStackPathFilter(opts),
      }) ?? stack
    );
  }

  /**
   * 组装 `pathFilter`：`nodeModules` 与 `exclude` 关键词任一命中则丢帧。
   * 两者都未启用时返回 `undefined`（仅走 clean-stack 默认内核过滤）。
   */
  protected resolveCleanStackPathFilter(
    opts: Logger.CleanStackOptions,
  ): ((filePath: string) => boolean) | undefined {
    const dropNodeModules = opts.nodeModules !== false;
    const keywords = (opts.exclude ?? []).filter((kw) => kw !== '');
    if (!dropNodeModules && keywords.length === 0) {
      return undefined;
    }
    return (filePath) => {
      if (dropNodeModules && filePath.includes('node_modules')) {
        return false;
      }
      for (const keyword of keywords) {
        if (filePath.includes(keyword)) {
          return false;
        }
      }
      return true;
    };
  }

  /** 将 gate 解析为闭区间下标 */
  protected resolveLevelGate(gate: LoggerLevelGate | undefined): {
    minIndex: number;
    maxIndex: number;
  } {
    if (gate == null) {
      return { minIndex: 0, maxIndex: LOGGER_LEVELS.length - 1 };
    }
    if (typeof gate === 'string') {
      return {
        minIndex: LOGGER_LEVELS.indexOf(gate),
        maxIndex: LOGGER_LEVELS.length - 1,
      };
    }
    return {
      minIndex: gate.min ? LOGGER_LEVELS.indexOf(gate.min) : 0,
      maxIndex: gate.max ? LOGGER_LEVELS.indexOf(gate.max) : LOGGER_LEVELS.length - 1,
    };
  }

  /** 判断某等级是否落在 gate 闭区间内 */
  protected isLevelEnabled(
    level: LoggerLevel,
    gate: LoggerLevelGate | undefined,
  ): boolean {
    const index = LOGGER_LEVELS.indexOf(level);
    const { minIndex, maxIndex } = this.resolveLevelGate(gate);
    return index >= minIndex && index <= maxIndex;
  }

  /** 懒连接并登记生命周期（对齐 abuse / rate-limit）；`onInit` 失败则清空门闩以便下次再试 */
  private ensureReady(): Promise<void> {
    this.ready ??= registerLifecycle({
      onInit: async () => {
        await Promise.all(
          this.transportGates
            .filter((gate) => !gate.disabled)
            .map(({ transport }) => transport.onInit()),
        );
      },
      onDestroy: async () => {
        try {
          await this.drainQueue();
          await Promise.all(
            this.transportGates
              .filter((gate) => !gate.disabled)
              .map(({ transport }) => transport.onDestroy()),
          );
        } finally {
          // 清空门闩：ConsoleApp 多次 run / 测试复用同一 Logger 时可再次懒连接
          this.ready = undefined;
        }
      },
    }).catch((err) => {
      this.ready = undefined;
      throw err;
    });
    return this.ready;
  }

  /** 等内存队列与各 transport 内部缓冲刷完（不再触发 ensureReady） */
  private async drainQueue(): Promise<void> {
    while (this.timer || this.logs.length) {
      if (this.timer) {
        await timers.setTimeout(50);
        continue;
      }
      // timer 已结束但队列仍有残留（如 ensureReady 曾失败）：主动再消费，避免空转
      await this.consume();
    }
    await Promise.all(
      this.transportGates
        .filter((gate) => !gate.disabled)
        .map(({ transport }) => transport.flush()),
    );
  }

  private async consume(): Promise<void> {
    await this.ensureReady();
    let log = this.logs.shift();
    while (log) {
      // 单 transport 失败不阻断同批其它出口，也不中断后续队列；失败用 console.error 上报，避免再走 logger 递归
      const results = await Promise.allSettled(
        this.transportGates.map(async ({ transport, level, disabled }) => {
          if (disabled) return;
          if (this.isLevelEnabled(log!.level, level)) {
            await transport.consume(log!);
          }
        }),
      );
      for (let i = 0; i < results.length; i++) {
        const result = results[i]!;
        if (result.status !== 'rejected') continue;
        const err = result.reason;
        const detail = Error.isError(err) ? (err.stack ?? err.message) : String(err);
        console.error(
          `[aomex/logger] transport ${this.transportGates[i]!.transport.constructor.name} consume failed: ${detail}`,
        );
      }
      log = this.logs.shift();
    }
  }
}
