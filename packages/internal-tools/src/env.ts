import { i18n } from './i18n';

/** 读取模式：默认必填，`optional` 允许缺失 */
export type EnvMode = 'required' | 'optional';

type EnvResult<V, M extends EnvMode> = M extends 'optional'
  ? Exclude<V, undefined> | undefined
  : Exclude<V, undefined>;

/**
 * 绑定 Env 表后的读取函数（键名可补全）。
 * 返回值类型取自 `Env[K]`；`required` 会排除 `undefined`。
 */
export type EnvReader<Env> = <
  K extends keyof Env & string,
  M extends EnvMode = 'required',
>(
  name: K,
  mode?: M,
) => EnvResult<Env[K], M>;

/**
 * 创建环境变量读取器；取值原样返回，类型随 `Env` / `source` 推断。
 *
 * ```ts
 * const env = createEnvReader(process.env);
 * env('DATABASE_URL'); // string
 * env('API_TOKEN', 'optional'); // string | undefined
 *
 * type Env = { DATABASE_URL: string; PORT: number; FLAG?: boolean };
 * const typed = createEnvReader<Env>(process.env);
 * typed('PORT'); // number
 * typed('FLAG', 'optional'); // boolean | undefined
 *
 * const local = createEnvReader({ PORT: 3000, NAME: 'aomex' });
 * local('PORT'); // number
 * ```
 */
export function createEnvReader<Env extends Record<string, unknown>>(
  source: Env,
): EnvReader<Env>;
export function createEnvReader<Env extends Record<string, unknown>>(
  source: Record<string, unknown>,
): EnvReader<Env>;
export function createEnvReader(
  source: Record<string, unknown>,
): EnvReader<Record<string, unknown>> {
  return ((name: string, mode: EnvMode = 'required') => {
    const value = Object.hasOwn(source, name) ? source[name] : undefined;
    if (value === undefined) {
      if (mode === 'optional') return undefined;
      throw new Error(i18n.t('missing_env', { name }));
    }
    return value;
  }) as EnvReader<Record<string, unknown>>;
}
