import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ja-JP */
export default I18n.satisfies(zh).define({
  wrong_type: '値の型が正しくありません',
  not_integer: '値は整数ではありません',
  single_flight_no_result: 'singleFlight は共有結果を取得できませんでした',
  atomic_keys_mismatch:
    '原子スクリプトが宣言したキー数と渡された数が一致しません。宣言 {{expected}}、実際 {{actual}}',
  atomic_key_not_allowed: '原子スクリプトは未宣言のキーへのアクセスを禁止します：{{key}}',
  atomic_num_keys_invalid:
    '原子スクリプトの numKeys は非負整数である必要があります。受け取った値：{{numKeys}}',
  atomic_result_invalid: '原子スクリプトは文字列を返さなければなりません',
  atomic_flow_empty_steps: '原子フローの steps を空にすることはできません',
  atomic_flow_bad_key: '原子フローの KEYS 添字が無効です：{{key}}（numKeys={{numKeys}}）',
  atomic_flow_bad_argv: '原子フローの ARGV 添字が無効です：{{argv}}',
  atomic_flow_bad_ref: '原子フローの ref 名が不正です：{{ref}}',
  atomic_flow_missing_ref: '原子フローが未代入の ref を使用しました：{{ref}}',
  atomic_flow_no_return: '原子フローは return を実行していません',
  atomic_flow_bad_number:
    '原子フローが有限の数値として使えない値に遭遇しました：{{value}}',
  atomic_flow_bad_px:
    '原子フローの有効期限は正の整数ミリ秒である必要があります。受け取った値：{{px}}',
  atomic_flow_bad_rank:
    '原子フローのソート済み集合の添字は整数である必要があります。受け取った値：{{rank}}',
  atomic_flow_empty_cond: '原子フローの and/or 条件を空にすることはできません',
  atomic_flow_duplicate_key: '原子フローのキー名が重複しています：{{name}}',
  atomic_flow_unknown_key: '原子フローが未宣言のキー名を使用しました：{{name}}',
  atomic_flow_empty_key_name: '原子フローのキー名を空にすることはできません',
  atomic_key_missing: '原子フローにキーがありません：{{name}}',
  atomic_flow_duplicate_argv: '原子フローの引数名が重複しています：{{name}}',
  atomic_flow_unknown_argv: '原子フローが未宣言の引数名を使用しました：{{name}}',
  atomic_flow_empty_argv_name: '原子フローの引数名を空にすることはできません',
  atomic_argv_missing: '原子フローに引数がありません：{{name}}',
});
