import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** az-AZ */
export default I18n.satisfies(zh).define({
  wrong_type: 'Dəyər yanlış tipdir',
  not_integer: 'dəyər tam deyil',
  single_flight_no_result: 'singleFlight paylaşılan nəticə almadı',
  atomic_keys_mismatch:
    'Atom skriptinin elan etdiyi açar sayı ötürülənlə uyğun gəlmir, elan {{expected}}, faktiki {{actual}}',
  atomic_key_not_allowed: 'Atom skripti elan edilməmiş açara giriş edə bilməz: {{key}}',
  atomic_num_keys_invalid:
    'Atom skriptinin numKeys dəyəri mənfi olmayan tam ədəd olmalıdır, alındı: {{numKeys}}',
  atomic_result_invalid: 'Atom skripti sətir qaytarmalıdır',
  atomic_flow_empty_steps: 'Atom axınının steps siyahısı boş ola bilməz',
  atomic_flow_bad_key:
    'Atom axınının KEYS indeksi yanlışdır: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atom axınının ARGV indeksi yanlışdır: {{argv}}',
  atomic_flow_bad_ref: 'Atom axınının ref adı yanlışdır: {{ref}}',
  atomic_flow_missing_ref: 'Atom axını qiymət verilməmiş ref istifadə etdi: {{ref}}',
  atomic_flow_no_return: 'Atom axını return icra etmədi',
  atomic_flow_bad_number:
    'Atom axını sonlu ədəd kimi istifadə edilə bilməyən dəyərlə qarşılaşdı: {{value}}',
  atomic_flow_bad_px:
    'Atom axınının bitmə müddəti müsbət tam millisaniyə olmalıdır, alındı: {{px}}',
  atomic_flow_bad_rank:
    'Atom axınının çeşidlənmiş çoxluq indeksi tam ədəd olmalıdır, alındı: {{rank}}',
  atomic_flow_empty_cond: 'Atom axınının and/or şərti boş ola bilməz',
  atomic_flow_duplicate_key: 'Atom axınının açar adı təkrarlanır: {{name}}',
  atomic_flow_unknown_key:
    'Atom axını elan edilməmiş açar adından istifadə etdi: {{name}}',
  atomic_flow_empty_key_name: 'Atom axınının açar adı boş ola bilməz',
  atomic_key_missing: 'Atom axınında açar çatışmır: {{name}}',
  atomic_flow_duplicate_argv: 'Atom axınının parametr adı təkrarlanır: {{name}}',
  atomic_flow_unknown_argv:
    'Atom axını elan edilməmiş parametr adından istifadə etdi: {{name}}',
  atomic_flow_empty_argv_name: 'Atom axınının parametr adı boş ola bilməz',
  atomic_argv_missing: 'Atom axınında parametr çatışmır: {{name}}',
});
