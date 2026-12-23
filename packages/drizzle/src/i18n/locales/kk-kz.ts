import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kk-KZ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Клиентте transaction әдісі жоқ',
  invalid_transaction_client: 'Транзакция кері шақыруы жарамсыз клиент алды',
  nested_transaction_unsupported:
    'Ағымдағы транзакция клиенті кірістірілген транзакцияларды қолдамайды',
  root_only_inside_transaction:
    'Транзакция жүріп жатқанда {{method}} шақыруға болмайды; бұл шақыру транзакциядан тыс клиентке бағытталмайды',
  invalid_transaction_input:
    'Ашылып қойған транзакцияда транзакция аргументі кері шақыру функциясы болуы керек',
  missing_member: '{{method}} табылмады',
  record_already_exists: 'Жазба бұрыннан бар',
  invalid_table: 'Drizzle кесте нысанын беру керек',
  invalid_output_entity: 'Drizzle кестесін немесе көрінісін беру керек',
  invalid_enum: 'Drizzle санамасын беру керек',
  invalid_column_value: 'Баған мәні жарамсыз',
});
