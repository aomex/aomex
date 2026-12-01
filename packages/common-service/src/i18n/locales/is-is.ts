import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  services_destroying: 'Þjónustur eru að stöðvast; ekki er hægt að hlaða „{{key}}“',
  invalid_service_export:
    'combineServices["{{key}}"]: þarf Service-klasann, default útflutning eða einingu með nákvæmlega einum Service-klasa',
});
