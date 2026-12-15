import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-DK */
export default I18n.satisfies(zh).define({
  wrong_type: 'Værdien er af forkert type',
  not_integer: 'værdi er ikke et heltal',
  single_flight_no_result: 'singleFlight fik ikke et delt resultat',
  atomic_keys_mismatch:
    'Antallet af nøgler, som det atomare script har erklæret, stemmer ikke med det angivne, erklæret {{expected}}, faktisk {{actual}}',
  atomic_key_not_allowed:
    'Det atomare script må ikke tilgå en ikke-erklæret nøgle: {{key}}',
  atomic_num_keys_invalid:
    'numKeys for det atomare script skal være et ikke-negativt heltal, modtaget: {{numKeys}}',
  atomic_result_invalid: 'Det atomare script skal returnere en streng',
  atomic_flow_empty_steps: 'steps i det atomare flow må ikke være tomme',
  atomic_flow_bad_key:
    'KEYS-indekset i det atomare flow er ugyldigt: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ARGV-indekset i det atomare flow er ugyldigt: {{argv}}',
  atomic_flow_bad_ref: 'ref-navnet i det atomare flow er ugyldigt: {{ref}}',
  atomic_flow_missing_ref: 'Det atomare flow brugte en ref uden værdi: {{ref}}',
  atomic_flow_no_return: 'Det atomare flow udførte ikke return',
  atomic_flow_bad_number:
    'Det atomare flow mødte en værdi, der ikke kan bruges som et endeligt tal: {{value}}',
  atomic_flow_bad_px:
    'Udløbstiden for det atomare flow skal være et positivt heltal i millisekunder, modtaget: {{px}}',
  atomic_flow_bad_rank:
    'Indekset for den sorterede mængde i det atomare flow skal være et heltal, modtaget: {{rank}}',
  atomic_flow_empty_cond: 'and/or-betingelsen i det atomare flow må ikke være tom',
  atomic_flow_duplicate_key: 'Nøglenavnet i det atomare flow er gentaget: {{name}}',
  atomic_flow_unknown_key: 'Det atomare flow brugte et ikke-erklæret nøglenavn: {{name}}',
  atomic_flow_empty_key_name: 'Nøglenavnet i det atomare flow må ikke være tomt',
  atomic_key_missing: 'Det atomare flow mangler nøglen: {{name}}',
  atomic_flow_duplicate_argv: 'Parameternavnet i det atomare flow er gentaget: {{name}}',
  atomic_flow_unknown_argv:
    'Det atomare flow brugte et ikke-erklæret parameternavn: {{name}}',
  atomic_flow_empty_argv_name: 'Parameternavnet i det atomare flow må ikke være tomt',
  atomic_argv_missing: 'Det atomare flow mangler parameteren: {{name}}',
});
