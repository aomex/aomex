import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  missing_transaction: 'Client is missing a transaction method',
  invalid_transaction_client: 'Transaction callback received an invalid client',
  nested_transaction_unsupported:
    'The current transaction client does not support nested transactions',
  root_only_inside_transaction:
    'Cannot call {{method}} while a transaction is active; the call will not fall back to the client outside the transaction',
  invalid_transaction_input:
    'Inside an open transaction, the argument must be a callback',
  missing_member: 'Cannot find {{method}}',
  record_already_exists: 'The record already exists',
  invalid_table: 'Expected a Drizzle table object',
  invalid_output_entity: 'Expected a Drizzle table or view',
  invalid_enum: 'Expected a Drizzle enum',
  invalid_column_value: 'The column value is invalid',
});
