import { createI18n, loadI18nLocale } from '@aomex/internal-tools';
import { zh } from './locales/zh-cn';
import { en } from './locales/en-us';

export const i18n = createI18n({
  zh,
  en,
  load: (file) => loadI18nLocale(import.meta.url, file),
});
