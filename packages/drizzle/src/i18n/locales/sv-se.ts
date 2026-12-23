import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-SE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klienten saknar metoden transaction',
  invalid_transaction_client: 'Transaktionens återanrop fick en ogiltig klient',
  nested_transaction_unsupported:
    'Den aktuella transaktionsklienten stöder inte nästlade transaktioner',
  root_only_inside_transaction:
    'Kan inte anropa {{method}} medan en transaktion pågår; anropet går inte till klienten utanför transaktionen',
  invalid_transaction_input: 'I en öppen transaktion måste argumentet vara ett återanrop',
  missing_member: 'Kan inte hitta {{method}}',
  record_already_exists: 'Posten finns redan',
  invalid_table: 'Ett Drizzle-tabellobjekt måste anges',
  invalid_output_entity: 'En Drizzle-tabell eller vy måste anges',
  invalid_enum: 'En Drizzle-enum måste anges',
  invalid_column_value: 'Kolumnvärdet är ogiltigt',
});
