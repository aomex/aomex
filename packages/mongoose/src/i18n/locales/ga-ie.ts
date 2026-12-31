import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ga-IE */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: 'Caithfidh {{label}} a bheith den chineál Deachúil128',
      not_in_range: 'Sáraíonn {{label}} an raon luach ceadaithe',
    },
    objectId: {
      must_be_objectId: 'Caithfidh {{label}} a bheith de chineál ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Ní thacaítear leis an réimse {{field}}',
    decimal_not_decimal128:
      'Ní féidir {{label}} a thiontú go Decimal128 gan chaillteanas',
  },
  invalid_model: 'Ní mór samhail a cruthaíodh le defineMongooseModel a chur ar aghaidh',
  plain_object_requires_model: 'Ní mór samhail a chur ar aghaidh le haghaidh gnáthruda',
  record_already_exists: 'Tá an taifead ann cheana',
  index: {
    help_summary: 'Sioncronaigh innéacsanna MongoDB',
    load_models: 'Luchtaigh comhaid mhúnla',
    diff: 'Seiceáil innéacsanna le sioncronú',
    no_pending: 'Níl aon innéacs le sioncronú',
    select_message: 'Roghnaigh innéacsanna le sioncronú',
    select_hint: '↑↓ bog · Spás roghnú aonair/iolrach · a roghnaigh uile · Enter seol',
    confirm:
      'Sioncronaigh na {{count}} innéacs roghnaithe? y chun deimhniú, n chun cealú',
    cancelled: 'Cealaíodh an sioncronú',
    nothing_selected: 'Níor roghnaíodh aon innéacs',
    add: 'Cuir leis',
    drop: 'Scrios',
    not_connected: 'Níl MongoDB nasctha; nasc ar dtús',
    not_tty: 'Rith an t-ordú seo i dteirminéal idirghníomhach',
    drop_task: 'Scrios innéacs {{name}} de {{model}}',
    create_task: 'Cuir innéacs {{name}} le {{model}}',
  },
});
