import { i18n } from './i18n';

type EnvValue<V> = Exclude<V, undefined>;

/**
 * 绑定 Env 表后的读取函数（键名可补全）。
 * - `env(name)`：必填，缺失抛错
 * - `env(name, defaultValue)`：缺失时返回默认值
 * - `env.optional(name)`：缺失返回 `undefined`
 */
export type EnvReader<Env> = {
  <K extends keyof Env & string>(name: K): EnvValue<Env[K]>;
  <K extends keyof Env & string>(
    name: K,
    defaultValue: EnvValue<Env[K]>,
  ): EnvValue<Env[K]>;
  optional: <K extends keyof Env & string>(name: K) => EnvValue<Env[K]> | undefined;
};

/**
 * 创建环境变量读取器；取值原样返回，类型随 `Env` / `source` 推断。
 *
 * ```ts
 * const env = createEnvReader(process.env);
 * env('DATABASE_URL'); // string
 * env('PORT', '3000'); // string，缺失时用默认值
 * env.optional('API_TOKEN'); // string | undefined
 *
 * type Env = { DATABASE_URL: string; PORT: number; FLAG?: boolean };
 * const typed = createEnvReader<Env>(process.env);
 * typed('PORT'); // number
 * typed('PORT', 3000); // number
 * typed.optional('FLAG'); // boolean | undefined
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
  const read = function (name: string, defaultValue?: unknown) {
    const value = Object.hasOwn(source, name) ? source[name] : undefined;
    if (value === undefined) {
      if (arguments.length >= 2) return defaultValue;
      throw new Error(i18n.t('missing_env', { name }));
    }
    return value;
  } as EnvReader<Record<string, unknown>>;

  read.optional = (name) => {
    const value = Object.hasOwn(source, name) ? source[name] : undefined;
    return value === undefined ? undefined : value;
  };

  return read;
}
