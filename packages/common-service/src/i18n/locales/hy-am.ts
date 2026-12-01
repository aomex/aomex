import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  services_destroying: 'Ծառայությունները կանգնեցվում են. հնարավոր չէ բեռնել «{{key}}»-ը',
  invalid_service_export:
    'combineServices["{{key}}"]: պահանջվում է Service դաս, default արտահանում կամ մոդուլ՝ ճիշտ մեկ Service դասով',
});
