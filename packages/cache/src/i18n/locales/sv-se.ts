import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-SE */
export default I18n.satisfies(zh).define({
  wrong_type: 'Värdet är av felaktig typ',
  not_integer: 'värde är inte ett heltal',
  single_flight_no_result: 'singleFlight fick inget delat resultat',
  atomic_keys_mismatch:
    'Antalet nycklar som atomskriptet deklarerade stämmer inte med det som skickades, deklarerat {{expected}}, faktiskt {{actual}}',
  atomic_key_not_allowed:
    'Atomskriptet förbjuder åtkomst till en odeklarerad nyckel: {{key}}',
  atomic_num_keys_invalid:
    'numKeys för atomskriptet måste vara ett icke-negativt heltal, mottaget: {{numKeys}}',
  atomic_result_invalid: 'Atomskriptet måste returnera en sträng',
  atomic_flow_empty_steps: 'steps i atomflödet får inte vara tomt',
  atomic_flow_bad_key:
    'KEYS-indexet i atomflödet är ogiltigt: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ARGV-indexet i atomflödet är ogiltigt: {{argv}}',
  atomic_flow_bad_ref: 'ref-namnet i atomflödet är ogiltigt: {{ref}}',
  atomic_flow_missing_ref: 'Atomflödet använde ett ref som inte har tilldelats: {{ref}}',
  atomic_flow_no_return: 'Atomflödet körde inte return',
  atomic_flow_bad_number:
    'Atomflödet stötte på ett värde som inte kan användas som ett ändligt tal: {{value}}',
  atomic_flow_bad_px:
    'Atomflödets giltighetstid måste vara ett positivt heltal i millisekunder, mottaget: {{px}}',
  atomic_flow_bad_rank:
    'Atomflödets sorterade mängdindex måste vara ett heltal, mottaget: {{rank}}',
  atomic_flow_empty_cond: 'and/or-villkoret i atomflödet får inte vara tomt',
  atomic_flow_duplicate_key: 'Nyckelnamnet i atomflödet är duplicerat: {{name}}',
  atomic_flow_unknown_key: 'Atomflödet använde ett odeklarerat nyckelnamn: {{name}}',
  atomic_flow_empty_key_name: 'Nyckelnamnet i atomflödet får inte vara tomt',
  atomic_key_missing: 'Atomflödet saknar nyckeln: {{name}}',
  atomic_flow_duplicate_argv: 'Parameternamnet i atomflödet är duplicerat: {{name}}',
  atomic_flow_unknown_argv: 'Atomflödet använde ett odeklarerat parameternamn: {{name}}',
  atomic_flow_empty_argv_name: 'Parameternamnet i atomflödet får inte vara tomt',
  atomic_argv_missing: 'Atomflödet saknar parametern: {{name}}',
});
