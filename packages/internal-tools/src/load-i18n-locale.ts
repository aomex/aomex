/** 语言包文件名：小写、数字、连字符，禁止路径片段 */
const LOCALE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Node / Vitest 动态 import 找不到模块时的错误码 */
export function isMissingLocaleModule(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return false;
  }
  return error.code === 'ERR_MODULE_NOT_FOUND' || error.code === 'MODULE_NOT_FOUND';
}

/**
 * 按调用方 `import.meta.url` 加载 `locales/${file}.js`。
 * 先找同级 `locales/`（`dist/index.js`、源码 `src/i18n/index.ts`），
 * 再找上一级（`dist/strategies/*.js` 这类嵌套入口）。
 */
export async function loadI18nLocale<T>(
  from: string | URL,
  file: string,
): Promise<{ default: T }> {
  if (!LOCALE_FILE.test(file)) {
    const { i18n } = await import('./i18n');
    throw new TypeError(i18n.t('locale_invalid_file', { file }));
  }

  const fromUrl = from instanceof URL ? from.href : from;
  const candidates = [
    new URL(`./locales/${file}.js`, fromUrl),
    new URL(`../locales/${file}.js`, fromUrl),
  ];

  let missing: unknown;
  for (const candidate of candidates) {
    try {
      return (await import(candidate.href)) as { default: T };
    } catch (error) {
      if (!isMissingLocaleModule(error)) throw error;
      missing = error;
    }
  }
  throw missing;
}
