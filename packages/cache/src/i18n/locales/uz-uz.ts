import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-UZ */
export default I18n.satisfies(zh).define({
  wrong_type: "Qiymat noto'g'ri turdagi",
  not_integer: 'qiymat butun son emas',
  single_flight_no_result: 'singleFlight umumiy natija olmadi',
  atomic_keys_mismatch:
    'Atom skript e’lon qilgan kalit soni berilgan songa mos kelmaydi, e’lon {{expected}}, haqiqiy {{actual}}',
  atomic_key_not_allowed:
    'Atom skript e’lon qilinmagan kalitga kirishni taqiqlaydi: {{key}}',
  atomic_num_keys_invalid:
    'Atom skriptning numKeys qiymati manfiy bo‘lmagan butun son bo‘lishi kerak, olindi: {{numKeys}}',
  atomic_result_invalid: 'Atom skript satr qaytarishi kerak',
  atomic_flow_empty_steps: 'Atom oqimining steps ro‘yxati bo‘sh bo‘lishi mumkin emas',
  atomic_flow_bad_key:
    'Atom oqimining KEYS indeksi yaroqsiz: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atom oqimining ARGV indeksi yaroqsiz: {{argv}}',
  atomic_flow_bad_ref: 'Atom oqimining ref nomi yaroqsiz: {{ref}}',
  atomic_flow_missing_ref: 'Atom oqimi qiymat berilmagan ref ishlatdi: {{ref}}',
  atomic_flow_no_return: 'Atom oqimi return bajarmadi',
  atomic_flow_bad_number:
    'Atom oqimi chekli son sifatida ishlatib bo‘lmaydigan qiymatga duch keldi: {{value}}',
  atomic_flow_bad_px:
    'Atom oqimining muddati musbat butun millisoniya bo‘lishi kerak, olindi: {{px}}',
  atomic_flow_bad_rank:
    'Atom oqimining tartibli to‘plam indeksi butun son bo‘lishi kerak, olindi: {{rank}}',
  atomic_flow_empty_cond: 'Atom oqimining and/or sharti bo‘sh bo‘lishi mumkin emas',
  atomic_flow_duplicate_key: 'Atom oqimining kalit nomi takrorlanadi: {{name}}',
  atomic_flow_unknown_key:
    'Atom oqimi e’lon qilinmagan kalit nomidan foydalandi: {{name}}',
  atomic_flow_empty_key_name: 'Atom oqimining kalit nomi bo‘sh bo‘lishi mumkin emas',
  atomic_key_missing: 'Atom oqimida kalit yo‘q: {{name}}',
  atomic_flow_duplicate_argv: 'Atom oqimining parametr nomi takrorlanadi: {{name}}',
  atomic_flow_unknown_argv:
    'Atom oqimi e’lon qilinmagan parametr nomidan foydalandi: {{name}}',
  atomic_flow_empty_argv_name: 'Atom oqimining parametr nomi bo‘sh bo‘lishi mumkin emas',
  atomic_argv_missing: 'Atom oqimida parametr yo‘q: {{name}}',
});
