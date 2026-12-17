import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klient nemá metodu $transaction',
  invalid_transaction_client: 'Zpětné volání transakce obdrželo neplatného klienta',
  nested_transaction_unsupported:
    'Aktuální transakční klient nepodporuje vnořené transakce',
  nested_transaction_array:
    'V již otevřené transakci nelze použít formu pole, použijte zpětné volání',
  root_only_inside_transaction:
    'Během probíhající transakce nelze volat {{method}}; toto volání nebude přesměrováno na klienta mimo transakci',
  invalid_transaction_input:
    'V již otevřené transakci musí být argument transakce funkce zpětného volání',
  invalid_extends_result: '$extends musí vrátit objekt klienta',
  missing_member: '{{method}} nebyl nalezen',
  record_already_exists: 'Záznam již existuje',
});
