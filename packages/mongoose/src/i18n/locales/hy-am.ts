import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}}-ը պետք է լինի տասնորդական128 տեսակի',
      not_in_range: '{{label}}-ը գերազանցում է թույլատրելի արժեքների միջակայքը',
    },
    objectId: {
      must_be_objectId: '{{label}}-ը պետք է լինի ObjectId տեսակի',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} դաշտը չի աջակցվում',
    decimal_not_decimal128: '{{label}}-ը հնարավոր չէ առանց կորստի փոխարկել Decimal128-ի',
  },
  invalid_model: 'Պետք է փոխանցել defineMongooseModel-ով ստեղծված մոդել',
  plain_object_requires_model: 'Սովորական օբյեկտի համար պետք է փոխանցել մոդել',
  record_already_exists: 'Գրառումն արդեն գոյություն ունի',
  index: {
    help_summary: 'Համաժամեցնել MongoDB ինդեքսները',
    load_models: 'Բեռնել մոդելի ֆայլերը',
    diff: 'Ստուգել համաժամեցման ենթակա ինդեքսները',
    no_pending: 'Համաժամեցման ենթակա ինդեքսներ չկան',
    select_message: 'Ընտրեք համաժամեցվելիք ինդեքսները',
    select_hint:
      '↑↓ տեղաշարժ · Բացատ մեկ/մի քանի ընտրություն · a ընտրել բոլորը · Enter ուղարկել',
    confirm: 'Համաժամեցնե՞լ ընտրված {{count}} ինդեքսները։ y՝ հաստատել, n՝ չեղարկել',
    cancelled: 'Համաժամեցումը չեղարկվեց',
    nothing_selected: 'Ինդեքս չի ընտրվել',
    add: 'Ավելացնել',
    drop: 'Ջնջել',
    not_connected: 'MongoDB-ն միացված չէ․ նախ միացեք',
    not_tty: 'Այս հրամանը գործարկեք ինտերակտիվ տերմինալում',
    drop_task: 'Ջնջել {{model}}-ի {{name}} ինդեքսը',
    create_task: 'Ավելացնել {{model}}-ի {{name}} ինդեքսը',
  },
});
