import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Odjemalcu manjka metoda transaction',
  invalid_transaction_client:
    'Povratni klic transakcije je prejel neveljavnega odjemalca',
  nested_transaction_unsupported:
    'Trenutni odjemalec transakcije ne podpira ugnezdenih transakcij',
  root_only_inside_transaction:
    'Med transakcijo ni mogoče klicati {{method}}; klic ne bo preusmerjen na odjemalca zunaj transakcije',
  invalid_transaction_input: 'V odprti transakciji mora biti argument povratni klic',
  missing_member: 'Ni mogoče najti {{method}}',
  record_already_exists: 'Zapis že obstaja',
  invalid_table: 'Podati je treba objekt tabele Drizzle',
  invalid_output_entity: 'Podati je treba tabelo ali pogled Drizzle',
  invalid_enum: 'Podati je treba enum Drizzle',
  invalid_column_value: 'Vrednost stolpca ni veljavna',
});
