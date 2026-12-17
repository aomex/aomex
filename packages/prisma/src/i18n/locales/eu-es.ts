import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Bezeroari $transaction metodoa falta zaio',
  invalid_transaction_client: 'Transakzioaren atzeradeiak bezero baliogabea jaso du',
  nested_transaction_unsupported:
    'Uneko transakzio-bezeroak ez ditu habiaratutako transakzioak onartzen',
  nested_transaction_array:
    'Dagoeneko irekitako transakzio batean ezin da array forma erabili; erabili atzeradei bat',
  root_only_inside_transaction:
    'Ezin da {{method}} deitu transakzioa abian den bitartean; dei hori ez da transakziotik kanpoko bezerora bideratuko',
  invalid_transaction_input:
    'Dagoeneko irekitako transakzio batean, transakzioaren argumentuak atzeradei-funtzio bat izan behar du',
  invalid_extends_result: '$extends-ek bezero-objektu bat itzuli behar du',
  missing_member: 'Ezin da {{method}} aurkitu',
  record_already_exists: 'Erregistroa lehendik dago',
});
