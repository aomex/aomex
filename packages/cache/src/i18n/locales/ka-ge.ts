import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  wrong_type: 'მნიშვნელობა არასწორი ტიპისაა',
  not_integer: 'მნიშვნელობა არ არის მთელი რიცხვი',
  single_flight_no_result: 'singleFlight-მა საერთო შედეგი ვერ მიიღო',
  atomic_keys_mismatch:
    'ატომური სკრიპტის მიერ გამოცხადებული გასაღებების რაოდენობა არ ემთხვევა გადაცემულს, გამოცხადებული {{expected}}, ფაქტობრივი {{actual}}',
  atomic_key_not_allowed:
    'ატომური სკრიპტი კრძალავს გამოუცხადებელ გასაღებზე წვდომას: {{key}}',
  atomic_num_keys_invalid:
    'ატომური სკრიპტის numKeys უნდა იყოს არაუარყოფითი მთელი რიცხვი, მიღებულია: {{numKeys}}',
  atomic_result_invalid: 'ატომურმა სკრიპტმა უნდა დააბრუნოს სტრიქონი',
  atomic_flow_empty_steps: 'ატომური ნაკადის steps არ შეიძლება იყოს ცარიელი',
  atomic_flow_bad_key:
    'ატომური ნაკადის KEYS ინდექსი არასწორია: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ატომური ნაკადის ARGV ინდექსი არასწორია: {{argv}}',
  atomic_flow_bad_ref: 'ატომური ნაკადის ref სახელი არასწორია: {{ref}}',
  atomic_flow_missing_ref: 'ატომურმა ნაკადმა გამოიყენა მიუნიჭებელი ref: {{ref}}',
  atomic_flow_no_return: 'ატომურმა ნაკადმა არ შეასრულა return',
  atomic_flow_bad_number:
    'ატომური ნაკადი წააწყდა მნიშვნელობას, რომლის სასრულ რიცხვად გამოყენება შეუძლებელია: {{value}}',
  atomic_flow_bad_px:
    'ატომური ნაკადის ვადა უნდა იყოს დადებითი მთელი რიცხვი მილიწამებში, მიღებულია: {{px}}',
  atomic_flow_bad_rank:
    'ატომური ნაკადის დალაგებული სიმრავლის ინდექსი უნდა იყოს მთელი რიცხვი, მიღებულია: {{rank}}',
  atomic_flow_empty_cond: 'ატომური ნაკადის and/or პირობა არ შეიძლება იყოს ცარიელი',
  atomic_flow_duplicate_key: 'ატომური ნაკადის გასაღების სახელი მეორდება: {{name}}',
  atomic_flow_unknown_key:
    'ატომურმა ნაკადმა გამოიყენა გამოუცხადებელი გასაღების სახელი: {{name}}',
  atomic_flow_empty_key_name: 'ატომური ნაკადის გასაღების სახელი არ შეიძლება იყოს ცარიელი',
  atomic_key_missing: 'ატომურ ნაკადს აკლია გასაღები: {{name}}',
  atomic_flow_duplicate_argv: 'ატომური ნაკადის პარამეტრის სახელი მეორდება: {{name}}',
  atomic_flow_unknown_argv:
    'ატომურმა ნაკადმა გამოიყენა გამოუცხადებელი პარამეტრის სახელი: {{name}}',
  atomic_flow_empty_argv_name:
    'ატომური ნაკადის პარამეტრის სახელი არ შეიძლება იყოს ცარიელი',
  atomic_argv_missing: 'ატომურ ნაკადს აკლია პარამეტრი: {{name}}',
});
