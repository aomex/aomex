import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Bezeroari transaction metodoa falta zaio',
  invalid_transaction_client: 'Transakzioaren atzeradeiak bezero baliogabea jaso du',
  nested_transaction_unsupported:
    'Uneko transakzio-bezeroak ez ditu habiaratutako transakzioak onartzen',
  root_only_inside_transaction:
    'Ezin da {{method}} deitu transakzioa martxan dagoen bitartean; deia ez da transakziotik kanpoko bezeroarengana joango',
  invalid_transaction_input:
    'Irekitako transakzio batean, argumentuak atzeradei-funtzioa izan behar du',
  missing_member: 'Ezin izan da {{method}} aurkitu',
  record_already_exists: 'Erregistroa dagoeneko existitzen da',
  invalid_table: 'Drizzle taula-objektu bat eman behar da',
  invalid_output_entity: 'Drizzle taula edo ikuspegi bat eman behar da',
  invalid_enum: 'Drizzle enum bat eman behar da',
  invalid_column_value: 'Zutabearen balioa ez da baliozkoa',
});
