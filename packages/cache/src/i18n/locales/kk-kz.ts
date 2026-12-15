import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kk-KZ */
export default I18n.satisfies(zh).define({
  wrong_type: 'Мән қате түрі',
  not_integer: 'мән бүтін сан емес',
  single_flight_no_result: 'singleFlight ортақ нәтиже алмады',
  atomic_keys_mismatch:
    'Атомдық скрипт жариялаған кілт саны берілген санмен сәйкес емес, жарияланғаны {{expected}}, нақтысы {{actual}}',
  atomic_key_not_allowed:
    'Атомдық скрипт жарияланбаған кілтке қатынауға тыйым салады: {{key}}',
  atomic_num_keys_invalid:
    'Атомдық скрипттің numKeys мәні теріс емес бүтін сан болуы керек, алынды: {{numKeys}}',
  atomic_result_invalid: 'Атомдық скрипт жолды қайтаруы керек',
  atomic_flow_empty_steps: 'Атомдық ағынның steps тізімі бос болмауы керек',
  atomic_flow_bad_key:
    'Атомдық ағынның KEYS индексі жарамсыз: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Атомдық ағынның ARGV индексі жарамсыз: {{argv}}',
  atomic_flow_bad_ref: 'Атомдық ағынның ref атауы жарамсыз: {{ref}}',
  atomic_flow_missing_ref: 'Атомдық ағын мән берілмеген ref пайдаланды: {{ref}}',
  atomic_flow_no_return: 'Атомдық ағын return орындамады',
  atomic_flow_bad_number:
    'Атомдық ағын шекті сан ретінде қолдануға болмайтын мәнге тап болды: {{value}}',
  atomic_flow_bad_px:
    'Атомдық ағынның мерзімі оң бүтін миллисекунд болуы керек, алынды: {{px}}',
  atomic_flow_bad_rank:
    'Атомдық ағынның реттелген жиын индексі бүтін сан болуы керек, алынды: {{rank}}',
  atomic_flow_empty_cond: 'Атомдық ағынның and/or шарты бос болмауы керек',
  atomic_flow_duplicate_key: 'Атомдық ағынның кілт атауы қайталанады: {{name}}',
  atomic_flow_unknown_key: 'Атомдық ағын жарияланбаған кілт атауын пайдаланды: {{name}}',
  atomic_flow_empty_key_name: 'Атомдық ағынның кілт атауы бос болмауы керек',
  atomic_key_missing: 'Атомдық ағында кілт жоқ: {{name}}',
  atomic_flow_duplicate_argv: 'Атомдық ағынның параметр атауы қайталанады: {{name}}',
  atomic_flow_unknown_argv:
    'Атомдық ағын жарияланбаған параметр атауын пайдаланды: {{name}}',
  atomic_flow_empty_argv_name: 'Атомдық ағынның параметр атауы бос болмауы керек',
  atomic_argv_missing: 'Атомдық ағында параметр жоқ: {{name}}',
});
