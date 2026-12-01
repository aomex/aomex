import { I18n } from '@aomex/internal-tools';

export const zh = I18n.define({
  services_destroying: '服务正在关停，无法加载「{{key}}」',
  invalid_service_export:
    'combineServices["{{key}}"]：需要 Service 类、default 导出，或模块中恰好只有一个 Service 类',
});
