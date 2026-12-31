import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} trebuie să fie de tipul Decimal128',
      not_in_range: '{{label}} depășește intervalul de valori permis',
    },
    objectId: {
      must_be_objectId: '{{label}} trebuie să fie de tip ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Câmpul {{field}} nu este acceptat',
    decimal_not_decimal128: '{{label}} nu poate fi convertit în Decimal128 fără pierderi',
  },
  invalid_model: 'Trebuie transmis un model creat cu defineMongooseModel',
  plain_object_requires_model: 'Obiectele simple trebuie să primească un model',
  record_already_exists: 'Înregistrarea există deja',
  index: {
    help_summary: 'Sincronizează indecșii MongoDB',
    load_models: 'Încarcă fișierele de model',
    diff: 'Verifică indecșii de sincronizat',
    no_pending: 'Nu există indecși de sincronizat',
    select_message: 'Selectează indecșii de sincronizat',
    select_hint:
      '↑↓ mută · Spațiu selecție unică/multiplă · a selectează tot · Enter trimite',
    confirm: 'Sincronizezi cei {{count}} indecși selectați? y confirmă, n anulează',
    cancelled: 'Sincronizare anulată',
    nothing_selected: 'Niciun index selectat',
    add: 'Adaugă',
    drop: 'Șterge',
    not_connected: 'MongoDB nu este conectat; conectează-te mai întâi',
    not_tty: 'Rulează această comandă într-un terminal interactiv',
    drop_task: 'Șterge indexul {{name}} al {{model}}',
    create_task: 'Adaugă indexul {{name}} al {{model}}',
  },
});
