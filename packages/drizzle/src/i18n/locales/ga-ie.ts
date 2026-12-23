import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ga-IE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Tá an modh transaction ar iarraidh ón gcliant',
  invalid_transaction_client: 'Fuair aisghlao na hidirbhirt cliant neamhbhailí',
  nested_transaction_unsupported:
    'Ní thacaíonn cliant na hidirbhirt reatha le hidirbhearta neadaithe',
  root_only_inside_transaction:
    'Ní féidir {{method}} a ghlaoch agus idirbheart ar siúl; ní atreorófar an glao seo chuig an gcliant lasmuigh den idirbheart',
  invalid_transaction_input:
    'In idirbheart atá oscailte cheana, caithfidh argóint na hidirbhirt a bheith ina feidhm aisghlao',
  missing_member: 'Ní féidir {{method}} a aimsiú',
  record_already_exists: 'Tá an taifead ann cheana',
  invalid_table: 'Caithfear réad tábla Drizzle a chur isteach',
  invalid_output_entity: 'Caithfear tábla nó amharc Drizzle a chur isteach',
  invalid_enum: 'Caithfear áireamh Drizzle a chur isteach',
  invalid_column_value: 'Tá luach an cholúin neamhbhailí',
});
