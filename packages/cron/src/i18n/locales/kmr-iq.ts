import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kmr-IQ */
export default I18n.satisfies(zh).define({
  eject: 'Lîsteya peywira plansazkirî derxînin',
  start: 'Karekî plansazkirî dest pê bikin',
  stop: 'Karên plansazkirî rawestînin',
  stats: 'Rewşa pêkanîna karên plansazkirî kontrol bikin',
  not_started: 'Karê plansazkirî dest pê nekiriye, port: {{port}}',
  invalid_cron_time: 'Gotina kronê ya karê plankirî {{command}} nederbasdar e: {{time}}',
  invalid_port:
    'Karên plankirî porta xizmetê ya nederbasdar bi kar tînin: {{port}} (rêza derbasdar: 1-65535)',
  invalid_stuck_timeout:
    'Sînorê dema asêbûnê yê karê plankirî {{command}} nederbasdar e: {{timeout}} (divê ji 0 mezintir be)',
  task_not_exited:
    'Karê plankirî {{command}} bi awayekî asayî derneket û bi zorê hat sekinandin',
  task_stuck_timeout:
    'Karê plankirî {{command}} zêdetirî {{timeout}} asê ma û bi zorê hat sekinandin',
  task_round_failed: 'Karê plankirî {{command}} di vê dorê de têk çû, û plansazî didome',
  task_lease_failed:
    'Karê plankirî {{command}} pêşbirkê neparast û piştî demeke kurt dîsa hewl dide',
});
