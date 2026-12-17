import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Biðlarann vantar aðferðina $transaction',
  invalid_transaction_client: 'Afturkall færslunnar fékk ógildan biðlara',
  nested_transaction_unsupported:
    'Núverandi færslubiðlari styður ekki hreiðraðar færslur',
  nested_transaction_array:
    'Ekki er hægt að nota fylkisform inni í þegar opinni færslu, notaðu afturkall',
  root_only_inside_transaction:
    'Ekki er hægt að kalla á {{method}} á meðan færsla er í gangi; kallið verður ekki sent á biðlarann utan færslunnar',
  invalid_transaction_input:
    'Inni í þegar opinni færslu verður færsluviðfang að vera afturkallsfall',
  invalid_extends_result: '$extends verður að skila biðlaraobjekti',
  missing_member: '{{method}} fannst ekki',
  record_already_exists: 'Færslan er þegar til',
});
