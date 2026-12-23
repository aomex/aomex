import { afterEach, expect, test } from 'vitest';
import {
  I18N_LANGUAGES,
  I18n,
  createI18n,
  ensureI18nLanguage,
  i18nLanguageAlias,
  loadI18nLocale,
  resetI18nRegistry,
  resolveI18nLanguage,
} from '../src';
import { i18n as toolsI18n } from '../src/i18n';

afterEach(() => {
  resetI18nRegistry();
});

function missingLocale(file: string): NodeJS.ErrnoException {
  const error = new Error(`missing ${file}`) as NodeJS.ErrnoException;
  error.code = 'ERR_MODULE_NOT_FOUND';
  return error;
}

test('I18N_LANGUAGES 为 BCP 47 闭集', () => {
  expect(I18N_LANGUAGES).toContain('zh-CN');
  expect(I18N_LANGUAGES).toContain('zh-TW');
  expect(I18N_LANGUAGES).toContain('zh-HK');
  expect(I18N_LANGUAGES).toContain('en-US');
  expect(I18N_LANGUAGES).toContain('en-GB');
  expect(I18N_LANGUAGES).toContain('be-BY');
  expect(I18N_LANGUAGES).toContain('tk-TM');
  expect(I18N_LANGUAGES).not.toContain('by-BY');
  expect(I18N_LANGUAGES).not.toContain('tk-TK');
  expect(I18N_LANGUAGES.length).toBeGreaterThanOrEqual(60);
});

test('resolveI18nLanguage：大小写 / 下划线 / 截断 / primary 默认', () => {
  expect(resolveI18nLanguage('zh-CN')).toBe('zh-CN');
  expect(resolveI18nLanguage('zh_CN')).toBe('zh-CN');
  expect(resolveI18nLanguage('zh-cn')).toBe('zh-CN');
  expect(resolveI18nLanguage('zh-Hans-CN')).toBe('zh-CN');
  expect(resolveI18nLanguage('zh-Hant')).toBe('zh-TW');
  expect(resolveI18nLanguage('zh')).toBe('zh-CN');
  expect(resolveI18nLanguage('en')).toBe('en-US');
  expect(resolveI18nLanguage('ja')).toBe('ja-JP');
  expect(resolveI18nLanguage('be')).toBe('be-BY');
  expect(resolveI18nLanguage('pt')).toBe('pt-PT');
  expect(resolveI18nLanguage('*')).toBeUndefined();
  expect(resolveI18nLanguage('xx-YY')).toBeUndefined();
});

test('别名表覆盖规范码与 primary 默认', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  const i18n = createI18n({ zh, en });

  expect(i18nLanguageAlias['zh']).toBe('zh-CN');
  expect(i18nLanguageAlias['zh_CN']).toBe('zh-CN');
  expect(i18nLanguageAlias['zh-cn']).toBe('zh-CN');
  expect(i18nLanguageAlias['en']).toBe('en-US');
  expect(i18nLanguageAlias['en_US']).toBe('en-US');
  expect(i18nLanguageAlias['en-us']).toBe('en-US');

  await i18n.changeLanguage('zh');
  expect(i18n.language).toBe('zh-CN');
  expect(i18n.t('hello')).toBe('你好');

  await i18n.changeLanguage('en-us');
  expect(i18n.language).toBe('en-US');
  expect(i18n.t('hello')).toBe('Hello');
});

test('ensureI18nLanguage 会加载异步资源', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  const i18n = createI18n({
    zh,
    en,
    load: async (file) => {
      if (file === 'ja-jp') {
        return { default: I18n.satisfies(zh).define({ hello: 'こんにちは' }) };
      }
      throw missingLocale(file);
    },
  });

  await ensureI18nLanguage('ja-JP');
  expect(i18n.t('hello')).toBe('こんにちは');
});

test('defaultLanguage 固定为 zh-CN', () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  const i18n = createI18n({ zh, en });
  expect(i18n.language).toBe('zh-CN');
});

test('zh-HK / zh-TW 不互相吞并', () => {
  expect(i18nLanguageAlias['zh-HK']).toBe('zh-HK');
  expect(i18nLanguageAlias['zh-hk']).toBe('zh-HK');
  expect(i18nLanguageAlias['zh_TW']).toBe('zh-TW');
  expect(i18nLanguageAlias['zh-tw']).toBe('zh-TW');
  expect(i18nLanguageAlias['zh']).toBe('zh-CN');
  expect(resolveI18nLanguage('zh-HK')).toBe('zh-HK');
  expect(resolveI18nLanguage('zh-TW')).toBe('zh-TW');
});

test('zh-CN / en-US 同步，其余按 load 异步加载，文件不存在时回退 en', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  const zhTW = I18n.satisfies(zh).define({ hello: '你好（台灣）' });
  const zhHK = I18n.satisfies(zh).define({ hello: '你好（香港）' });
  const ja = I18n.satisfies(zh).define({ hello: 'こんにちは' });
  const fr = I18n.satisfies(zh).define({ hello: 'Bonjour' });

  const packs: Record<string, { hello: string }> = {
    'zh-tw': zhTW,
    'zh-hk': zhHK,
    'ja-jp': ja,
    'fr-fr': fr,
  };

  const i18n = createI18n({
    zh,
    en,
    load: async (file) => {
      const pack = packs[file];
      if (!pack) throw missingLocale(file);
      return { default: pack };
    },
  });

  expect(i18n.t('hello')).toBe('你好');

  await ensureI18nLanguage('en-US');
  expect(i18n.t('hello')).toBe('Hello');

  await ensureI18nLanguage('ja-JP');
  expect(i18n.t('hello')).toBe('こんにちは');

  await ensureI18nLanguage('zh-TW');
  expect(i18n.t('hello')).toBe('你好（台灣）');

  await ensureI18nLanguage('zh-HK');
  expect(i18n.t('hello')).toBe('你好（香港）');

  await ensureI18nLanguage('fr-BE');
  expect(i18n.t('hello')).toBe('Bonjour');

  await ensureI18nLanguage('fr-CA');
  expect(i18n.t('hello')).toBe('Bonjour');

  await ensureI18nLanguage('en-GB');
  expect(i18n.t('hello')).toBe('Hello');

  await ensureI18nLanguage('de-DE');
  expect(i18n.t('hello')).toBe('Hello');
});

test('en-GB 直接复用已导入的 en，fr-BE 等共用译文文件别名', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  const fr = I18n.satisfies(zh).define({ hello: 'Bonjour' });
  const loaded: string[] = [];
  const i18n = createI18n({
    zh,
    en,
    load: async (file) => {
      loaded.push(file);
      if (file === 'fr-fr') return { default: fr };
      throw missingLocale(file);
    },
  });

  await ensureI18nLanguage('en-GB');
  expect(i18n.t('hello')).toBe('Hello');
  expect(loaded).toEqual([]);

  await ensureI18nLanguage('fr-BE');
  expect(i18n.t('hello')).toBe('Bonjour');
  expect(loaded).toContain('fr-fr');
});

test('未传 load 时异步语言直接复用 en', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  const i18n = createI18n({ zh, en });

  await ensureI18nLanguage('ja-JP');
  expect(i18n.t('hello')).toBe('Hello');

  await ensureI18nLanguage('en-GB');
  expect(i18n.t('hello')).toBe('Hello');
});

test('MODULE_NOT_FOUND 也回退 en', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  const i18n = createI18n({
    zh,
    en,
    load: async () => {
      const error = new Error('missing') as NodeJS.ErrnoException;
      error.code = 'MODULE_NOT_FOUND';
      throw error;
    },
  });

  await ensureI18nLanguage('ja-JP');
  expect(i18n.t('hello')).toBe('Hello');
});

test('语言包加载出现非缺文件错误时向上抛出', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  createI18n({
    zh,
    en,
    load: async () => {
      throw new Error('locale boom');
    },
  });

  await expect(ensureI18nLanguage('ja-JP')).rejects.toThrow('locale boom');
});

test('语言包缺少 default export 时向上抛出', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  createI18n({
    zh,
    en,
    load: async () => ({}) as { default: { hello: string } },
  });

  await expect(ensureI18nLanguage('ja-JP')).rejects.toThrow(
    toolsI18n.t('locale_missing_default_export', { file: 'ja-jp' }),
  );
});

test('非对象错误也会向上抛出', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  createI18n({
    zh,
    en,
    load: async () => {
      throw 'locale boom';
    },
  });

  await expect(ensureI18nLanguage('ja-JP')).rejects.toBe('locale boom');
});

test('错误对象没有 code 时向上抛出', async () => {
  const zh = I18n.define({ hello: '你好' });
  const en = I18n.satisfies(zh).define({ hello: 'Hello' });
  createI18n({
    zh,
    en,
    load: async () => {
      throw { message: 'no code' };
    },
  });

  await expect(ensureI18nLanguage('ja-JP')).rejects.toEqual({ message: 'no code' });
});

test('loadI18nLocale 可从同级与上一级 locales 加载', async () => {
  const sameDir = new URL('../src/i18n/index.ts', import.meta.url);
  const nested = new URL('../src/i18n/nested/entry.ts', import.meta.url);

  const fromSame = await loadI18nLocale<{ invalid_duration: string }>(sameDir, 'ja-jp');
  expect(fromSame.default.invalid_duration).toBe('無効な期間：{{value}}');

  const fromNested = await loadI18nLocale<{ invalid_duration: string }>(nested, 'ja-jp');
  expect(fromNested.default.invalid_duration).toBe('無効な期間：{{value}}');
});

test('loadI18nLocale 拒绝非法文件名', async () => {
  await expect(loadI18nLocale(import.meta.url, '../zh-cn')).rejects.toThrow(
    toolsI18n.t('locale_invalid_file', { file: '../zh-cn' }),
  );
  await expect(loadI18nLocale(import.meta.url, 'JA-JP')).rejects.toThrow(
    toolsI18n.t('locale_invalid_file', { file: 'JA-JP' }),
  );
});

test('loadI18nLocale 在两级都不存在时抛出缺模块错误', async () => {
  await expect(loadI18nLocale(import.meta.url, 'xx-yy')).rejects.toMatchObject({
    code: 'ERR_MODULE_NOT_FOUND',
  });
});

test('真实语言包可按 default export 异步加载', async () => {
  const { zh } = await import('../src/i18n/locales/zh-cn');
  const { en } = await import('../src/i18n/locales/en-us');
  const i18n = createI18n({
    zh,
    en,
    load: (file) =>
      loadI18nLocale(new URL('../src/i18n/index.ts', import.meta.url), file),
  });

  await ensureI18nLanguage('ja-JP');
  expect(i18n.t('invalid_duration', { value: 'bad' })).toBe('無効な期間：bad');

  await ensureI18nLanguage('en-GB');
  expect(i18n.t('invalid_duration', { value: 'bad' })).toBe('Invalid duration: bad');

  await ensureI18nLanguage('zh-TW');
  expect(i18n.t('invalid_duration', { value: 'bad' })).toBe('無效的時長：bad');
});
