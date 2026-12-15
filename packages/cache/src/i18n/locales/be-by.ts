import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-BY */
export default I18n.satisfies(zh).define({
  wrong_type: 'Значэнне мае няправільны тып',
  not_integer: "значэнне не з'яўляецца цэлым лікам",
  single_flight_no_result: 'singleFlight не атрымаў агульны вынік',
  atomic_keys_mismatch:
    'Колькасць ключоў, абвешчаная атамным скрыптам, не супадае з перададзенай, абвешчана {{expected}}, фактычна {{actual}}',
  atomic_key_not_allowed:
    'Атамны скрыпт забараняе доступ да неабвешчанага ключа: {{key}}',
  atomic_num_keys_invalid:
    'numKeys атамнага скрыпта павінен быць неадмоўным цэлым, атрымана: {{numKeys}}',
  atomic_result_invalid: 'Атамны скрыпт павінен вярнуць радок',
  atomic_flow_empty_steps: 'steps атамнага працэсу не могуць быць пустымі',
  atomic_flow_bad_key:
    'Індэкс KEYS атамнага працэсу няправільны: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Індэкс ARGV атамнага працэсу няправільны: {{argv}}',
  atomic_flow_bad_ref: 'Імя ref атамнага працэсу недапушчальнае: {{ref}}',
  atomic_flow_missing_ref: 'Атамны працэс выкарыстаў ref без прысвойвання: {{ref}}',
  atomic_flow_no_return: 'Атамны працэс не выканаў return',
  atomic_flow_bad_number:
    'Атамны працэс сутыкнуўся са значэннем, якое нельга выкарыстаць як канечны лік: {{value}}',
  atomic_flow_bad_px:
    'Тэрмін дзеяння атамнага працэсу павінен быць дадатным цэлым у мілісекундах, атрымана: {{px}}',
  atomic_flow_bad_rank:
    'Індэкс упарадкаванага мноства атамнага працэсу павінен быць цэлым лікам, атрымана: {{rank}}',
  atomic_flow_empty_cond: 'Умова and/or атамнага працэсу не можа быць пустой',
  atomic_flow_duplicate_key: 'Імя ключа атамнага працэсу паўтараецца: {{name}}',
  atomic_flow_unknown_key: 'Атамны працэс выкарыстаў неабвешчанае імя ключа: {{name}}',
  atomic_flow_empty_key_name: 'Імя ключа атамнага працэсу не можа быць пустым',
  atomic_key_missing: 'У атамным працэсе няма ключа: {{name}}',
  atomic_flow_duplicate_argv: 'Імя параметра атамнага працэсу паўтараецца: {{name}}',
  atomic_flow_unknown_argv:
    'Атамны працэс выкарыстаў неабвешчанае імя параметра: {{name}}',
  atomic_flow_empty_argv_name: 'Імя параметра атамнага працэсу не можа быць пустым',
  atomic_argv_missing: 'У атамным працэсе няма параметра: {{name}}',
});
