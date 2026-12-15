import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-TR */
export default I18n.satisfies(zh).define({
  wrong_type: 'Değerin türü yanlış',
  not_integer: 'değer bir tam sayı değil',
  single_flight_no_result: 'singleFlight paylaşılan bir sonuç alamadı',
  atomic_keys_mismatch:
    'Atomik betiğin bildirdiği anahtar sayısı verilen sayıyla uyuşmuyor, bildirilen {{expected}}, gerçek {{actual}}',
  atomic_key_not_allowed: 'Atomik betik bildirilmemiş anahtara erişimi yasaklar: {{key}}',
  atomic_num_keys_invalid:
    'Atomik betiğin numKeys değeri negatif olmayan bir tam sayı olmalıdır, alınan: {{numKeys}}',
  atomic_result_invalid: 'Atomik betik bir dize döndürmelidir',
  atomic_flow_empty_steps: 'Atomik akışın steps değeri boş olamaz',
  atomic_flow_bad_key:
    'Atomik akışın KEYS indeksi geçersiz: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atomik akışın ARGV indeksi geçersiz: {{argv}}',
  atomic_flow_bad_ref: 'Atomik akışın ref adı geçersiz: {{ref}}',
  atomic_flow_missing_ref: 'Atomik akış değeri atanmamış bir ref kullandı: {{ref}}',
  atomic_flow_no_return: 'Atomik akış return çalıştırmadı',
  atomic_flow_bad_number:
    'Atomik akış sonlu sayı olarak kullanılamayan bir değerle karşılaştı: {{value}}',
  atomic_flow_bad_px:
    'Atomik akışın süre sonu pozitif bir tam sayı milisaniye olmalıdır, alınan: {{px}}',
  atomic_flow_bad_rank:
    'Atomik akışın sıralı küme indisi bir tam sayı olmalıdır, alınan: {{rank}}',
  atomic_flow_empty_cond: 'Atomik akışın and/or koşulu boş olamaz',
  atomic_flow_duplicate_key: 'Atomik akışın anahtar adı yineleniyor: {{name}}',
  atomic_flow_unknown_key: 'Atomik akış bildirilmemiş bir anahtar adı kullandı: {{name}}',
  atomic_flow_empty_key_name: 'Atomik akışın anahtar adı boş olamaz',
  atomic_key_missing: 'Atomik akışta anahtar eksik: {{name}}',
  atomic_flow_duplicate_argv: 'Atomik akışın parametre adı yineleniyor: {{name}}',
  atomic_flow_unknown_argv:
    'Atomik akış bildirilmemiş bir parametre adı kullandı: {{name}}',
  atomic_flow_empty_argv_name: 'Atomik akışın parametre adı boş olamaz',
  atomic_argv_missing: 'Atomik akışta parametre eksik: {{name}}',
});
