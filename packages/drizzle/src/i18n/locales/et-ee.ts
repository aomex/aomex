import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-EE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Kliendil puudub meetod transaction',
  invalid_transaction_client: 'Tehingu tagasihelistus sai vigase kliendi',
  nested_transaction_unsupported: 'Praegune tehinguklient ei toeta pesastatud tehinguid',
  root_only_inside_transaction:
    'Tehingu ajal ei saa kutsuda {{method}}; kutset ei suunata tehinguvälisele kliendile',
  invalid_transaction_input:
    'Avatud tehingus peab argument olema tagasihelistusfunktsioon',
  missing_member: '{{method}} ei leitud',
  record_already_exists: 'Kirje on juba olemas',
  invalid_table: 'Tuleb anda Drizzle’i tabeliobjekt',
  invalid_output_entity: 'Tuleb anda Drizzle’i tabel või vaade',
  invalid_enum: 'Tuleb anda Drizzle’i enum',
  invalid_column_value: 'Veeru väärtus on vigane',
});
