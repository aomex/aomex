import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ja-JP */
export default I18n.satisfies(zh).define({
  missing_transaction: 'クライアントに $transaction メソッドがありません',
  invalid_transaction_client:
    'トランザクションのコールバックが受け取ったクライアントが無効です',
  nested_transaction_unsupported:
    '現在のトランザクションクライアントはネストしたトランザクションに対応していません',
  nested_transaction_array:
    'すでに開いているトランザクションでは配列形式を使えません。コールバックを使ってください',
  root_only_inside_transaction:
    'トランザクションの実行中は {{method}} を呼び出せません。この呼び出しはトランザクション外のクライアントには回りません',
  invalid_transaction_input:
    'すでに開いているトランザクションでは、引数はコールバック関数でなければなりません',
  invalid_extends_result: '$extends はクライアントオブジェクトを返さなければなりません',
  missing_member: '{{method}} が見つかりません',
  record_already_exists: 'レコードは既に存在します',
});
