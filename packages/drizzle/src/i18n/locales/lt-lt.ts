import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Kliente nėra metodo transaction',
  invalid_transaction_client: 'Operacijos atgalinis iškvietimas gavo netinkamą klientą',
  nested_transaction_unsupported:
    'Dabartinis operacijos klientas nepalaiko įdėtųjų operacijų',
  root_only_inside_transaction:
    'Vykstant operacijai negalima kviesti {{method}}; kvietimas nebus nukreiptas į klientą už operacijos ribų',
  invalid_transaction_input:
    'Atidarytoje operacijoje argumentas turi būti atgalinio iškvietimo funkcija',
  missing_member: 'Nepavyko rasti {{method}}',
  record_already_exists: 'Įrašas jau yra',
  invalid_table: 'Reikia perduoti Drizzle lentelės objektą',
  invalid_output_entity: 'Reikia perduoti Drizzle lentelę arba rodinį',
  invalid_enum: 'Reikia perduoti Drizzle išvardijimą',
  invalid_column_value: 'Stulpelio reikšmė netinkama',
});
