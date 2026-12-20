import { i18n } from '../i18n';
import type { CronChildOptions } from './type';

/**
 * 任务子进程 Node 启动参数与环境变量的校验与拼装。
 * `cron()` / `crons()` 在构造中间件时校验；`Cron` 在合并后的最终配置上再校验一次。
 */
export class ChildOptions {
  /** 本库给子进程的默认 `UV_THREADPOOL_SIZE`。libuv 自身默认是 `4`。 */
  protected static readonly defaultUvThreadpoolSize = 2;
  /** 本库给子进程的默认 `--v8-pool-size`。Node 未设置时通常为 `4`。 */
  protected static readonly defaultV8PoolSize = 1;
  /** 本库给子进程的默认 `MALLOC_ARENA_MAX`。glibc 默认不设硬上限。 */
  protected static readonly defaultMallocArenaMax = 2;
  /** libuv 线程池下限。`0` 会被运行时抬成 `1`，这里直接拒绝。 */
  protected static readonly minUvThreadpoolSize = 1;
  /** libuv 线程池上限。 */
  protected static readonly maxUvThreadpoolSize = 1024;
  /** `--v8-pool-size` 下限。`0` 在 Node 里表示按并行度自动选择，这里直接拒绝。 */
  protected static readonly minV8PoolSize = 1;
  /** `--v8-pool-size` 上限。对齐 V8 默认平台的后台线程池上限。 */
  protected static readonly maxV8PoolSize = 16;

  /**
   * `maxOldSpaceSize` 若为数字，必须是大于 0 的整数。
   * 若为字符串，必须是大于 0 且不超过 100 的百分比，例如 `'20%'`。
   * `uvThreadpoolSize` 若设置，必须是 `1` 到 `1024` 的整数，或 `'system'`。
   * `v8PoolSize` 若设置，必须是 `1` 到 `16` 的整数，或 `'system'`。
   * `mallocArenaMax` 若设置，必须是大于 `0` 的整数，或 `'system'`。
   */
  static assert(child: CronChildOptions | undefined, command: string): void {
    if (!child) return;

    const size = child.maxOldSpaceSize;
    if (size !== undefined) {
      if (typeof size === 'number') {
        if (!Number.isInteger(size) || size <= 0) {
          throw new Error(
            i18n.t('invalid_max_old_space_size', {
              command,
              size: String(size),
            }),
          );
        }
      } else if (ChildOptions.readMaxOldSpaceSizePercentage(size) === undefined) {
        throw new Error(
          i18n.t('invalid_max_old_space_size_percentage', {
            command,
            size: String(size),
          }),
        );
      }
    }

    const poolSize = child.uvThreadpoolSize;
    if (poolSize !== undefined && !ChildOptions.isSystem(poolSize)) {
      if (
        !Number.isInteger(poolSize) ||
        poolSize < ChildOptions.minUvThreadpoolSize ||
        poolSize > ChildOptions.maxUvThreadpoolSize
      ) {
        throw new Error(
          i18n.t('invalid_uv_threadpool_size', {
            command,
            size: String(poolSize),
          }),
        );
      }
    }

    const v8PoolSize = child.v8PoolSize;
    if (v8PoolSize !== undefined && !ChildOptions.isSystem(v8PoolSize)) {
      if (
        !Number.isInteger(v8PoolSize) ||
        v8PoolSize < ChildOptions.minV8PoolSize ||
        v8PoolSize > ChildOptions.maxV8PoolSize
      ) {
        throw new Error(
          i18n.t('invalid_v8_pool_size', {
            command,
            size: String(v8PoolSize),
          }),
        );
      }
    }
    ChildOptions.assertIntegerAtLeast(
      child.mallocArenaMax,
      1,
      command,
      'invalid_malloc_arena_max',
    );
  }

  /**
   * 子进程要追加的 Node 启动参数。放在继承来的 `process.execArgv` 之后，后者覆盖前者。
   *
   * `optimizeForSize` 默认 `true`；`maxOldSpaceSize` 不设置则不注入；
   * `v8PoolSize` 默认 `1`。
   * 上述有默认值的参数设为 `'system'` 时不注入对应开关。
   */
  static toExecArgv(child: CronChildOptions | undefined): string[] {
    const argv: string[] = [];

    if (!ChildOptions.isSystem(child?.optimizeForSize)) {
      if (child?.optimizeForSize === false) {
        argv.push('--no-optimize-for-size');
      } else {
        argv.push('--optimize-for-size');
      }
    }

    const size = child?.maxOldSpaceSize;
    if (typeof size === 'number') {
      argv.push(`--max-old-space-size=${size}`);
    } else if (typeof size === 'string') {
      argv.push(`--max-old-space-size-percentage=${size.slice(0, -1)}`);
    }

    const v8PoolSize = child?.v8PoolSize;
    if (!ChildOptions.isSystem(v8PoolSize)) {
      argv.push(`--v8-pool-size=${v8PoolSize ?? ChildOptions.defaultV8PoolSize}`);
    }

    return argv;
  }

  /**
   * 子进程要覆盖的环境变量。写在继承来的 `process.env` 之后，后者覆盖前者。
   *
   * `uvThreadpoolSize` 默认 `2`，对应 `UV_THREADPOOL_SIZE`。
   * `mallocArenaMax` 默认 `2`，对应 `MALLOC_ARENA_MAX`。
   * 设为 `'system'` 时不写入对应环境变量。
   */
  static toEnv(child: CronChildOptions | undefined): {
    UV_THREADPOOL_SIZE?: string;
    MALLOC_ARENA_MAX?: string;
  } {
    const env: {
      UV_THREADPOOL_SIZE?: string;
      MALLOC_ARENA_MAX?: string;
    } = {};

    const uvSize = child?.uvThreadpoolSize;
    if (!ChildOptions.isSystem(uvSize)) {
      env.UV_THREADPOOL_SIZE = String(uvSize ?? ChildOptions.defaultUvThreadpoolSize);
    }

    const arenaMax = child?.mallocArenaMax;
    if (!ChildOptions.isSystem(arenaMax)) {
      env.MALLOC_ARENA_MAX = String(arenaMax ?? ChildOptions.defaultMallocArenaMax);
    }

    return env;
  }

  /**
   * 解析 `'20%'`。合法则返回百分数，否则 `undefined`。
   * 只接受末尾一个 `%`，中间不能有空白。
   */
  protected static readMaxOldSpaceSizePercentage(value: string): number | undefined {
    if (!value.endsWith('%') || value.endsWith('%%')) {
      return undefined;
    }

    const raw = value.slice(0, -1);
    if (raw === '' || raw.trim() !== raw) {
      return undefined;
    }

    const percentage = Number(raw);
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      return undefined;
    }

    return percentage;
  }

  /**
   * 可选整数配置。未设置或 `'system'` 则跳过；已设置则必须是大于等于 `min` 的整数。
   */
  protected static assertIntegerAtLeast(
    value: number | 'system' | undefined,
    min: number,
    command: string,
    key: 'invalid_malloc_arena_max',
  ): void {
    if (value === undefined || ChildOptions.isSystem(value)) return;
    if (!Number.isInteger(value) || value < min) {
      throw new Error(
        i18n.t(key, {
          command,
          size: String(value),
        }),
      );
    }
  }

  /** `'system'` 表示不使用本库默认值。 */
  protected static isSystem(value: unknown): value is 'system' {
    return value === 'system';
  }
}
