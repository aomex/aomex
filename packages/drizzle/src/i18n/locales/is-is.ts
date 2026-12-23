import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Biðlarann vantar aðferðina transaction',
  invalid_transaction_client: 'Afturkall færslunnar fékk ógildan biðlara',
  nested_transaction_unsupported:
    'Núverandi færslubiðlari styður ekki hreiðraðar færslur',
  root_only_inside_transaction:
    'Ekki er hægt að kalla á {{method}} á meðan færsla er í gangi; kallið verður ekki sent á biðlarann utan færslunnar',
  invalid_transaction_input:
    'Inni í þegar opinni færslu verður færsluviðfang að vera afturkallsfall',
  missing_member: '{{method}} fannst ekki',
  record_already_exists: 'Færslan er þegar til',
  invalid_table: 'Það verður að senda inn Drizzle-töflu',
  invalid_output_entity: 'Það verður að senda inn Drizzle-töflu eða sýn',
  invalid_enum: 'Það verður að senda inn Drizzle-upptalningu',
  invalid_column_value: 'Gildi dálksins er ógilt',
});
