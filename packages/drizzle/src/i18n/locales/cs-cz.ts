import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klientovi chybí metoda transaction',
  invalid_transaction_client: 'Zpětné volání transakce obdrželo neplatného klienta',
  nested_transaction_unsupported:
    'Aktuální transakční klient nepodporuje vnořené transakce',
  root_only_inside_transaction:
    'Během transakce nelze volat {{method}}; volání se nepřesměruje na klienta mimo transakci',
  invalid_transaction_input: 'V otevřené transakci musí být argument zpětné volání',
  missing_member: 'Nelze najít {{method}}',
  record_already_exists: 'Záznam již existuje',
  invalid_table: 'Je nutné předat objekt tabulky Drizzle',
  invalid_output_entity: 'Je nutné předat tabulku nebo pohled Drizzle',
  invalid_enum: 'Je nutné předat výčet Drizzle',
  invalid_column_value: 'Hodnota sloupce není platná',
});
