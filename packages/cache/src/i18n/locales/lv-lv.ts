import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  wrong_type: 'Vērtības veids ir nepareizs',
  not_integer: 'vērtība nav vesels skaitlis',
  single_flight_no_result: 'singleFlight nesaņēma kopīgu rezultātu',
  atomic_keys_mismatch:
    'Atomu skripta deklarētais atslēgu skaits nesakrīt ar nodoto, deklarēts {{expected}}, faktiskais {{actual}}',
  atomic_key_not_allowed:
    'Atomu skripts aizliedz piekļuvi nedeklarētai atslēgai: {{key}}',
  atomic_num_keys_invalid:
    'Atomu skripta numKeys jābūt nenegatīvam veselam skaitlim, saņemts: {{numKeys}}',
  atomic_result_invalid: 'Atomu skriptam jāatgriež virkne',
  atomic_flow_empty_steps: 'Atomu plūsmas steps nevar būt tukšs',
  atomic_flow_bad_key:
    'Atomu plūsmas KEYS indekss nav derīgs: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atomu plūsmas ARGV indekss nav derīgs: {{argv}}',
  atomic_flow_bad_ref: 'Atomu plūsmas ref nosaukums nav derīgs: {{ref}}',
  atomic_flow_missing_ref:
    'Atomu plūsma izmantoja ref, kam nav piešķirta vērtība: {{ref}}',
  atomic_flow_no_return: 'Atomu plūsma neizpildīja return',
  atomic_flow_bad_number:
    'Atomu plūsma saskārās ar vērtību, ko nevar izmantot kā galīgu skaitli: {{value}}',
  atomic_flow_bad_px:
    'Atomu plūsmas derīguma termiņam jābūt pozitīvam veselam milisekunžu skaitlim, saņemts: {{px}}',
  atomic_flow_bad_rank:
    'Atomu plūsmas sakārtotās kopas indeksam jābūt veselam skaitlim, saņemts: {{rank}}',
  atomic_flow_empty_cond: 'Atomu plūsmas and/or nosacījums nevar būt tukšs',
  atomic_flow_duplicate_key: 'Atomu plūsmas atslēgas nosaukums atkārtojas: {{name}}',
  atomic_flow_unknown_key:
    'Atomu plūsma izmantoja nedeklarētu atslēgas nosaukumu: {{name}}',
  atomic_flow_empty_key_name: 'Atomu plūsmas atslēgas nosaukums nevar būt tukšs',
  atomic_key_missing: 'Atomu plūsmā trūkst atslēgas: {{name}}',
  atomic_flow_duplicate_argv: 'Atomu plūsmas parametra nosaukums atkārtojas: {{name}}',
  atomic_flow_unknown_argv:
    'Atomu plūsma izmantoja nedeklarētu parametra nosaukumu: {{name}}',
  atomic_flow_empty_argv_name: 'Atomu plūsmas parametra nosaukums nevar būt tukšs',
  atomic_argv_missing: 'Atomu plūsmā trūkst parametra: {{name}}',
});
