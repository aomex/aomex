import { createI18n, loadI18nLocale } from '@aomex/common';
import { en } from './locales/en-us';
import { zh } from './locales/zh-cn';

export const i18n = createI18n({
  zh,
  en,
  load: (file) => loadI18nLocale(import.meta.url, file),
});
