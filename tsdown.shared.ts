import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  build,
  defineConfig as defineTsdownConfig,
  type BuildContext,
  type RolldownChunk,
  type UserConfig,
} from 'tsdown';

/**
 * 主构建完成后再单独编译语言包。
 * 不能并进主入口：否则 zh/en 会被抽成 dist/locales 依赖，主包结构也会变。
 */
async function emitI18nLocales(
  ctx: BuildContext & { chunks: RolldownChunk[] },
): Promise<void> {
  const { options } = ctx;
  if (!existsSync(join(options.cwd, 'src/i18n/locales'))) return;

  await build({
    // 禁止再读配置文件，避免 build:done 递归触发
    config: false,
    cwd: options.cwd,
    entry: { 'locales/*': 'src/i18n/locales/*.ts' },
    outDir: options.outDir,
    clean: false,
    dts: false,
    // 语言包只给运行时懒加载，不需要 sourcemap
    sourcemap: false,
    format: options.format,
    platform: options.platform,
    target: options.target,
    tsconfig: options.tsconfig,
    fixedExtension: options.fixedExtension,
    shims: options.shims,
    logLevel: options.logger.level,
  });
}

function withI18nLocales(config: UserConfig): UserConfig {
  const hooks = config.hooks;

  if (typeof hooks === 'function') {
    return {
      ...config,
      hooks: async (hookable) => {
        await hooks(hookable);
        hookable.hook('build:done', emitI18nLocales);
      },
    };
  }

  const previous = hooks?.['build:done'];
  return {
    ...config,
    hooks: {
      ...hooks,
      'build:done': async (ctx) => {
        await previous?.(ctx);
        await emitI18nLocales(ctx);
      },
    },
  };
}

/** 与 tsdown `defineConfig` 相同，并自动挂上语言包编译钩子。 */
export function defineConfig(config: UserConfig) {
  return defineTsdownConfig(withI18nLocales(config));
}
