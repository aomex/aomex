import { createI18n } from '../create-i18n';
import { loadI18nLocale } from '../load-i18n-locale';
import { zh } from './locales/zh-cn';
import { en } from './locales/en-us';

export const i18n = createI18n({
  zh,
  en,
  load: (file) => loadI18nLocale(import.meta.url, file),
});
