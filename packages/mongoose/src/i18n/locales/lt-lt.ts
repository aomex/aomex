import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} turi būti dešimtainio 128 tipo',
      not_in_range: '{{label}} viršija leistiną verčių diapazoną',
    },
    objectId: {
      must_be_objectId: '{{label}} turi būti ObjectId tipo',
    },
  },
  mongoose: {
    unsupported_field: 'Laukas {{field}} nepalaikomas',
    decimal_not_decimal128: '{{label}} negalima be nuostolių konvertuoti į Decimal128',
  },
  invalid_model: 'Reikia perduoti modelį, sukurtą naudojant defineMongooseModel',
  plain_object_requires_model: 'Paprastam objektui reikia perduoti modelį',
  record_already_exists: 'Įrašas jau yra',
  index: {
    help_summary: 'Sinchronizuoti MongoDB indeksus',
    load_models: 'Įkelti modelių failus',
    diff: 'Tikrinti sinchronizuotinus indeksus',
    no_pending: 'Nėra sinchronizuotinų indeksų',
    select_message: 'Pasirinkite sinchronizuotinus indeksus',
    select_hint:
      '↑↓ judėti · Tarpas vienas/keli pasirinkimai · a pasirinkti visus · Enter pateikti',
    confirm: 'Sinchronizuoti {{count}} pasirinktus indeksus? y patvirtina, n atšaukia',
    cancelled: 'Sinchronizavimas atšauktas',
    nothing_selected: 'Nepasirinktas joks indeksas',
    add: 'Pridėti',
    drop: 'Šalinti',
    not_connected: 'MongoDB neprijungta; pirmiausia prisijunkite',
    not_tty: 'Vykdykite šią komandą interaktyviame terminale',
    drop_task: 'Šalinti {{model}} indeksą {{name}}',
    create_task: 'Pridėti {{model}} indeksą {{name}}',
  },
});
