import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} must be Decimal128',
      not_in_range: '{{label}} is outside the allowed numeric range',
    },
    objectId: {
      must_be_objectId: '{{label}} must be ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Field {{field}} is not supported',
    decimal_not_decimal128: '{{label}} cannot be converted to Decimal128 without loss',
  },
  invalid_model: 'Expected a model created by defineMongooseModel',
  plain_object_requires_model: 'Plain objects require a model',
  record_already_exists: 'The record already exists',
  index: {
    help_summary: 'Sync MongoDB indexes',
    load_models: 'Load model files',
    diff: 'Check indexes to sync',
    no_pending: 'No indexes need to be synced',
    select_message: 'Select indexes to sync',
    select_hint: '↑↓ move · Space select one/many · a select all · Enter submit',
    confirm: 'Sync the {{count}} selected indexes? Press y to confirm, n to cancel',
    cancelled: 'Index sync cancelled',
    nothing_selected: 'No indexes selected',
    add: 'Add',
    drop: 'Drop',
    not_connected: 'MongoDB is not connected; connect first',
    not_tty: 'Run this command in an interactive terminal',
    drop_task: 'Drop {{model}} index {{name}}',
    create_task: 'Add {{model}} index {{name}}',
  },
});
