import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-LK */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} දශම 128 වර්ගයේ විය යුතුය',
      not_in_range: '{{label}} අවසර ලත් අගය පරාසය ඉක්මවයි',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId වර්ගයේ විය යුතුය',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} ක්ෂේත්‍රය සහාය නොදක්වයි',
    decimal_not_decimal128: '{{label}} අලාභයකින් තොරව Decimal128 බවට පරිවර්තනය කළ නොහැක',
  },
  invalid_model: 'defineMongooseModel මගින් සාදන ලද ආකෘතියක් ලබා දිය යුතුය',
  plain_object_requires_model: 'සාමාන්‍ය වස්තුව සඳහා ආකෘතියක් ලබා දිය යුතුය',
  record_already_exists: 'වාර්තාව දැනටමත් පවතී',
  index: {
    help_summary: 'MongoDB දර්ශක සමමුහුර්ත කරන්න',
    load_models: 'ආකෘති ගොනු පූරණය කරන්න',
    diff: 'සමමුහුර්ත කළ යුතු දර්ශක පරීක්ෂා කරන්න',
    no_pending: 'සමමුහුර්ත කළ යුතු දර්ශක නැත',
    select_message: 'සමමුහුර්ත කිරීමට දර්ශක තෝරන්න',
    select_hint: '↑↓ ගෙනයන්න · Space තනි/බහු තේරීම · a සියල්ල තෝරන්න · Enter යවන්න',
    confirm: 'තෝරාගත් දර්ශක {{count}} සමමුහුර්ත කරන්නද? තහවුරු කිරීමට y, අවලංගු කිරීමට n',
    cancelled: 'සමමුහුර්ත කිරීම අවලංගු කරන ලදී',
    nothing_selected: 'දර්ශක තෝරා නැත',
    add: 'එක් කරන්න',
    drop: 'මකන්න',
    not_connected: 'MongoDB සම්බන්ධ වී නැත; පළමුව සම්බන්ධ වන්න',
    not_tty: 'මෙම විධානය අන්තර්ක්‍රියාකාරී ටර්මිනලයක ධාවනය කරන්න',
    drop_task: '{{model}} හි දර්ශකය {{name}} මකන්න',
    create_task: '{{model}} හි දර්ශකය {{name}} එක් කරන්න',
  },
});
