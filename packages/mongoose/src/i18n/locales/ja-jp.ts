import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ja-JP */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} は Decimal128 型でなければなりません',
      not_in_range: '{{label}} が許容値の範囲を超えています',
    },
    objectId: {
      must_be_objectId: '{{label}} は ObjectId タイプである必要があります',
    },
  },
  mongoose: {
    unsupported_field: 'フィールド {{field}} はサポートされていません',
    decimal_not_decimal128: '{{label}} を欠損なく Decimal128 に変換できません',
  },
  invalid_model: 'defineMongooseModel で作成したモデルを渡してください',
  plain_object_requires_model: 'プレーンオブジェクトにはモデルを渡してください',
  record_already_exists: 'レコードは既に存在します',
  index: {
    help_summary: 'MongoDB インデックスを同期',
    load_models: 'モデルファイルを読み込む',
    diff: '同期が必要なインデックスを確認',
    no_pending: '同期が必要なインデックスはありません',
    select_message: '同期するインデックスを選択',
    select_hint: '↑↓ 移動 · Space 単一/複数選択 · a 全選択 · Enter 送信',
    confirm:
      '選択した {{count}} 件のインデックスを同期しますか？ y で確認、n でキャンセル',
    cancelled: '同期をキャンセルしました',
    nothing_selected: 'インデックスが選択されていません',
    add: '追加',
    drop: '削除',
    not_connected: 'MongoDB に接続されていません。先に接続してください',
    not_tty: '対話型ターミナルでこのコマンドを実行してください',
    drop_task: '{{model}} のインデックス {{name}} を削除',
    create_task: '{{model}} のインデックス {{name}} を追加',
  },
});
