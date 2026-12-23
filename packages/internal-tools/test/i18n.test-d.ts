import { expectType, type TypeEqual } from 'ts-expect';
import { createI18n, loadI18nLocale, type I18nLanguage } from '../src';
import { I18n } from '../src';

const zh = I18n.define({ hello: '你好' });
const en = I18n.satisfies(zh).define({ hello: 'Hello' });

const i18n = createI18n({ zh, en });
i18n.t('hello');
// @ts-expect-error 未知文案键
i18n.t('missing');

createI18n({
  zh,
  en,
  load: async (file) => {
    expectType<TypeEqual<string, typeof file>>(true);
    return { default: en };
  },
});

// @ts-expect-error en 必须覆盖 zh 的键
createI18n({ zh, en: { hello: 'Hello', extra: 'x' } });
// @ts-expect-error 缺少 en
createI18n({ zh });
// @ts-expect-error load 必须返回 default
createI18n({ zh, en, load: async () => en });
// @ts-expect-error 不能把语言码当成 load 文件名以外的资源对象传入
createI18n({ zh, en, load: 'ja-jp' });

const language: I18nLanguage = 'ja-JP';
expectType<TypeEqual<'ja-JP', typeof language>>(true);
// @ts-expect-error 非闭集语言
const invalid: I18nLanguage = 'xx-YY';
void invalid;

const loaded = loadI18nLocale<{ hello: string }>(import.meta.url, 'ja-jp');
loaded.then((mod) => {
  expectType<TypeEqual<string, typeof mod.default.hello>>(true);
});
// @ts-expect-error file 必须是 string
loadI18nLocale(import.meta.url, 1);
// @ts-expect-error from 必须是 string 或 URL
loadI18nLocale(1, 'ja-jp');
