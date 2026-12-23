import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-NO */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klienten mangler metoden transaction',
  invalid_transaction_client: 'Transaksjonens tilbakekall mottok en ugyldig klient',
  nested_transaction_unsupported:
    'Den gjeldende transaksjonsklienten støtter ikke nestede transaksjoner',
  root_only_inside_transaction:
    'Kan ikke kalle {{method}} mens en transaksjon pågår; kallet sendes ikke til klienten utenfor transaksjonen',
  invalid_transaction_input: 'I en åpen transaksjon må argumentet være et tilbakekall',
  missing_member: 'Finner ikke {{method}}',
  record_already_exists: 'Posten finnes allerede',
  invalid_table: 'Må oppgi et Drizzle-tabellobjekt',
  invalid_output_entity: 'Må oppgi en Drizzle-tabell eller visning',
  invalid_enum: 'Må oppgi en Drizzle-enum',
  invalid_column_value: 'Kolonneverdien er ugyldig',
});
