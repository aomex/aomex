import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-NO */
export default I18n.satisfies(zh).define({
  wrong_type: 'Verdien er av feil type',
  not_integer: 'verdi er ikke et heltall',
  single_flight_no_result: 'singleFlight fikk ikke et delt resultat',
  atomic_keys_mismatch:
    'Antall nøkler som atomskriptet oppga, stemmer ikke med det som ble sendt inn, oppgitt {{expected}}, faktisk {{actual}}',
  atomic_key_not_allowed:
    'Atomskriptet forbyr tilgang til en nøkkel som ikke er oppgitt: {{key}}',
  atomic_num_keys_invalid:
    'numKeys for atomskriptet må være et ikke-negativt heltall, mottatt: {{numKeys}}',
  atomic_result_invalid: 'Atomskriptet må returnere en streng',
  atomic_flow_empty_steps: 'steps i atomflyten kan ikke være tom',
  atomic_flow_bad_key:
    'KEYS-indeksen i atomflyten er ugyldig: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ARGV-indeksen i atomflyten er ugyldig: {{argv}}',
  atomic_flow_bad_ref: 'ref-navnet i atomflyten er ugyldig: {{ref}}',
  atomic_flow_missing_ref: 'Atomflyten brukte en ref som ikke har fått verdi: {{ref}}',
  atomic_flow_no_return: 'Atomflyten utførte ikke return',
  atomic_flow_bad_number:
    'Atomflyten støtte på en verdi som ikke kan brukes som et endelig tall: {{value}}',
  atomic_flow_bad_px:
    'Utløpstiden for atomflyten må være et positivt heltall i millisekunder, mottatt: {{px}}',
  atomic_flow_bad_rank:
    'Indeksen til den sorterte mengden i atomflyten må være et heltall, mottatt: {{rank}}',
  atomic_flow_empty_cond: 'and/or-vilkåret i atomflyten kan ikke være tomt',
  atomic_flow_duplicate_key: 'Nøkkelnavnet i atomflyten er duplisert: {{name}}',
  atomic_flow_unknown_key:
    'Atomflyten brukte et nøkkelnavn som ikke er oppgitt: {{name}}',
  atomic_flow_empty_key_name: 'Nøkkelnavnet i atomflyten kan ikke være tomt',
  atomic_key_missing: 'Atomflyten mangler nøkkelen: {{name}}',
  atomic_flow_duplicate_argv: 'Parameternavnet i atomflyten er duplisert: {{name}}',
  atomic_flow_unknown_argv:
    'Atomflyten brukte et parameternavn som ikke er oppgitt: {{name}}',
  atomic_flow_empty_argv_name: 'Parameternavnet i atomflyten kan ikke være tomt',
  atomic_argv_missing: 'Atomflyten mangler parameteren: {{name}}',
});
