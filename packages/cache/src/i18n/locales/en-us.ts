import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  wrong_type: 'The value has an incorrect type',
  not_integer: 'The value is not an integer',
  single_flight_no_result: 'singleFlight did not obtain a shared result',
  atomic_keys_mismatch:
    'Atomic script key count mismatch: declared {{expected}}, got {{actual}}',
  atomic_key_not_allowed: 'Atomic script cannot access undeclared key: {{key}}',
  atomic_num_keys_invalid:
    'Atomic script numKeys must be a non-negative integer, got: {{numKeys}}',
  atomic_result_invalid: 'Atomic script must return a string',
  atomic_flow_empty_steps: 'Atomic flow steps must not be empty',
  atomic_flow_bad_key: 'Atomic flow KEYS index invalid: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atomic flow ARGV index invalid: {{argv}}',
  atomic_flow_bad_ref: 'Atomic flow ref name invalid: {{ref}}',
  atomic_flow_missing_ref: 'Atomic flow used an unset ref: {{ref}}',
  atomic_flow_no_return: 'Atomic flow did not execute return',
  atomic_flow_bad_number: 'Atomic flow value is not a finite number: {{value}}',
  atomic_flow_bad_px:
    'Atomic flow expiry must be a positive integer in milliseconds, got: {{px}}',
  atomic_flow_bad_rank: 'Atomic flow sorted-set rank must be an integer, got: {{rank}}',
  atomic_flow_empty_cond: 'Atomic flow and/or condition must not be empty',
  atomic_flow_duplicate_key: 'Atomic flow key name is duplicated: {{name}}',
  atomic_flow_unknown_key: 'Atomic flow used an undeclared key name: {{name}}',
  atomic_flow_empty_key_name: 'Atomic flow key name must not be empty',
  atomic_key_missing: 'Atomic flow is missing key: {{name}}',
  atomic_flow_duplicate_argv: 'Atomic flow argument name is duplicated: {{name}}',
  atomic_flow_unknown_argv: 'Atomic flow used an undeclared argument name: {{name}}',
  atomic_flow_empty_argv_name: 'Atomic flow argument name must not be empty',
  atomic_argv_missing: 'Atomic flow is missing argument: {{name}}',
});
