import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-NO */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klienten mangler metoden $transaction',
  invalid_transaction_client: 'Transaksjonens tilbakekall mottok en ugyldig klient',
  nested_transaction_unsupported:
    'Den gjeldende transaksjonsklienten støtter ikke nestede transaksjoner',
  nested_transaction_array:
    'Array-formen kan ikke brukes i en allerede åpen transaksjon, bruk et tilbakekall',
  root_only_inside_transaction:
    '{{method}} kan ikke kalles mens en transaksjon pågår; kallet blir ikke sendt til klienten utenfor transaksjonen',
  invalid_transaction_input:
    'I en allerede åpen transaksjon må transaksjonsargumentet være en tilbakekallsfunksjon',
  invalid_extends_result: '$extends må returnere et klientobjekt',
  missing_member: 'Finner ikke {{method}}',
  record_already_exists: 'Posten finnes allerede',
});
