import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} verður að vera af gerðinni Decimal128',
      not_in_range: '{{label}} fer yfir leyfilegt gildissvið',
    },
    objectId: {
      must_be_objectId: '{{label}} verður að vera af gerðinni ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Reiturinn {{field}} er ekki studdur',
    decimal_not_decimal128: '{{label}} er ekki hægt að umbreyta í Decimal128 án taps',
  },
  invalid_model: 'Senda þarf líkan sem búið er til með defineMongooseModel',
  plain_object_requires_model: 'Venjulegir hlutir þurfa að senda líkan',
  record_already_exists: 'Færslan er þegar til',
  index: {
    help_summary: 'Samstilla MongoDB-vísa',
    load_models: 'Hlaða líkanaskrám',
    diff: 'Athuga vísa sem þarf að samstilla',
    no_pending: 'Enga vísa þarf að samstilla',
    select_message: 'Veldu vísa til að samstilla',
    select_hint: '↑↓ færa · Bil stakt/margval · a velja allt · Enter senda',
    confirm: 'Samstilla {{count}} valda vísa? y staðfestir, n hættir við',
    cancelled: 'Samstillingu hætt við',
    nothing_selected: 'Engir vísar valdir',
    add: 'Bæta við',
    drop: 'Eyða',
    not_connected: 'MongoDB er ekki tengt; tengstu fyrst',
    not_tty: 'Keyrðu þessa skipun í gagnvirkri skjáhermi',
    drop_task: 'Eyða vísi {{name}} fyrir {{model}}',
    create_task: 'Bæta við vísi {{name}} fyrir {{model}}',
  },
});
