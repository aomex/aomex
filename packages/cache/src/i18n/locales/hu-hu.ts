import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-HU */
export default I18n.satisfies(zh).define({
  wrong_type: 'Az érték nem megfelelő típusú',
  not_integer: 'az érték nem egész szám',
  single_flight_no_result: 'A singleFlight nem kapott megosztott eredményt',
  atomic_keys_mismatch:
    'Az atomi szkript által megadott kulcsok száma nem egyezik az átadottal, megadott {{expected}}, tényleges {{actual}}',
  atomic_key_not_allowed:
    'Az atomi szkript tiltja a hozzáférést a nem deklarált kulcshoz: {{key}}',
  atomic_num_keys_invalid:
    'Az atomi szkript numKeys értéke nemnegatív egész kell legyen, kapott: {{numKeys}}',
  atomic_result_invalid: 'Az atomi szkriptnek karakterláncot kell visszaadnia',
  atomic_flow_empty_steps: 'Az atomi folyamat steps értéke nem lehet üres',
  atomic_flow_bad_key:
    'Az atomi folyamat KEYS indexe érvénytelen: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Az atomi folyamat ARGV indexe érvénytelen: {{argv}}',
  atomic_flow_bad_ref: 'Az atomi folyamat ref neve érvénytelen: {{ref}}',
  atomic_flow_missing_ref:
    'Az atomi folyamat értéket nem kapott ref-et használt: {{ref}}',
  atomic_flow_no_return: 'Az atomi folyamat nem hajtotta végre a return-t',
  atomic_flow_bad_number:
    'Az atomi folyamat olyan értéket kapott, amely nem használható véges számként: {{value}}',
  atomic_flow_bad_px:
    'Az atomi folyamat lejárati ideje pozitív egész milliszekundum kell legyen, kapott: {{px}}',
  atomic_flow_bad_rank:
    'Az atomi folyamat rendezett halmazának indexe egész szám kell legyen, kapott: {{rank}}',
  atomic_flow_empty_cond: 'Az atomi folyamat and/or feltétele nem lehet üres',
  atomic_flow_duplicate_key: 'Az atomi folyamat kulcsneve ismétlődik: {{name}}',
  atomic_flow_unknown_key:
    'Az atomi folyamat nem deklarált kulcsnevet használt: {{name}}',
  atomic_flow_empty_key_name: 'Az atomi folyamat kulcsneve nem lehet üres',
  atomic_key_missing: 'Az atomi folyamatból hiányzik a kulcs: {{name}}',
  atomic_flow_duplicate_argv: 'Az atomi folyamat paraméterneve ismétlődik: {{name}}',
  atomic_flow_unknown_argv:
    'Az atomi folyamat nem deklarált paraméternevet használt: {{name}}',
  atomic_flow_empty_argv_name: 'Az atomi folyamat paraméterneve nem lehet üres',
  atomic_argv_missing: 'Az atomi folyamatból hiányzik a paraméter: {{name}}',
});
