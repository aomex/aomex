export * from '@aomex/common-middleware';
export * from '@aomex/common-validator';
export * from '@aomex/common-service';
export {
  OpenAPI,
  type AsyncAPI,
  I18n,
  sleep,
  stringifyJSON,
  parseDuration,
  createEnvReader,
  type EnvReader,
  createI18n,
  loadI18nLocale,
  ensureI18nLanguage,
  resolveI18nLanguage,
  i18nLanguageAlias,
  I18N_LANGUAGES,
  type I18nLanguage,
  type DurationInput,
  type DurationRounding,
  type DurationString,
  type DurationUnit,
} from '@aomex/internal-tools';

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      /**
       * 运行时环境
       */
      AOMEX_RUNTIME?: 'cli';
    }
  }
}
