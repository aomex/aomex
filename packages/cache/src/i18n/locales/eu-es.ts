import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-ES */
export default I18n.satisfies(zh).define({
  wrong_type: 'Balioa okerrekoa da',
  not_integer: 'balioa ez da zenbaki oso bat',
  single_flight_no_result: 'singleFlight-ek ez du partekatutako emaitzarik lortu',
  atomic_keys_mismatch:
    'Script atomikoak deklaratutako gako kopurua ez dator bat emandakoarekin, deklaratuta {{expected}}, benetan {{actual}}',
  atomic_key_not_allowed:
    'Script atomikoak debekatu egiten du deklaratu gabeko gako batera sartzea: {{key}}',
  atomic_num_keys_invalid:
    'Script atomikoaren numKeys zenbaki oso ez-negatiboa izan behar da, jasotakoa: {{numKeys}}',
  atomic_result_invalid: 'Script atomikoak kate bat itzuli behar du',
  atomic_flow_empty_steps: 'Fluxu atomikoaren steps ezin da hutsik egon',
  atomic_flow_bad_key:
    'Fluxu atomikoaren KEYS indizea baliogabea da: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Fluxu atomikoaren ARGV indizea baliogabea da: {{argv}}',
  atomic_flow_bad_ref: 'Fluxu atomikoaren ref izena baliogabea da: {{ref}}',
  atomic_flow_missing_ref: 'Fluxu atomikoak esleitu gabeko ref bat erabili du: {{ref}}',
  atomic_flow_no_return: 'Fluxu atomikoak ez du return exekutatu',
  atomic_flow_bad_number:
    'Fluxu atomikoak zenbaki finitu gisa erabili ezin den balio bat aurkitu du: {{value}}',
  atomic_flow_bad_px:
    'Fluxu atomikoaren iraungitzeak milisegundotan zenbaki oso positiboa izan behar du, jasotakoa: {{px}}',
  atomic_flow_bad_rank:
    'Fluxu atomikoaren multzo ordenatuaren indizeak zenbaki osoa izan behar du, jasotakoa: {{rank}}',
  atomic_flow_empty_cond: 'Fluxu atomikoaren and/or baldintza ezin da hutsik egon',
  atomic_flow_duplicate_key: 'Fluxu atomikoaren gako-izena errepikatuta dago: {{name}}',
  atomic_flow_unknown_key:
    'Fluxu atomikoak deklaratu gabeko gako-izen bat erabili du: {{name}}',
  atomic_flow_empty_key_name: 'Fluxu atomikoaren gako-izena ezin da hutsik egon',
  atomic_key_missing: 'Fluxu atomikoari gakoa falta zaio: {{name}}',
  atomic_flow_duplicate_argv:
    'Fluxu atomikoaren parametro-izena errepikatuta dago: {{name}}',
  atomic_flow_unknown_argv:
    'Fluxu atomikoak deklaratu gabeko parametro-izen bat erabili du: {{name}}',
  atomic_flow_empty_argv_name: 'Fluxu atomikoaren parametro-izena ezin da hutsik egon',
  atomic_argv_missing: 'Fluxu atomikoari parametroa falta zaio: {{name}}',
});
