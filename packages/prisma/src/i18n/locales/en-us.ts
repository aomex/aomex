import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  missing_transaction: 'Client is missing a $transaction method',
  invalid_transaction_client: 'Transaction callback received an invalid client',
  nested_transaction_unsupported:
    'The current transaction client does not support nested transactions',
  nested_transaction_array:
    'Array form cannot be used inside an open transaction; use a callback instead',
  root_only_inside_transaction:
    'Cannot call {{method}} while a transaction is active; the call will not fall back to the client outside the transaction',
  invalid_transaction_input:
    'Inside an open transaction, the argument must be a callback',
  invalid_extends_result: '$extends must return a client object',
  missing_member: 'Cannot find {{method}}',
  record_already_exists: 'The record already exists',
});
