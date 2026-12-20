import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ga-IE */
export default I18n.satisfies(zh).define({
  eject: 'Easpórtáil liosta tascanna sceidealta',
  start: 'Tosaigh tasc sceidealta',
  stop: 'Stop tascanna sceidealta',
  stats: 'Seiceáil stádas forghníomhaithe na dtascanna sceidealta',
  not_started: 'Níl an tasc sceidealta tosaithe, port: {{port}}',
  invalid_cron_time:
    'Tá slonn cron neamhbhailí ag an tasc sceidealaithe {{command}}: {{time}}',
  invalid_port:
    'Tá na tascanna sceidealaithe ag úsáid port seirbhíse neamhbhailí: {{port}} (raon bailí: 1-65535)',
  invalid_stuck_timeout:
    'Tá teorainn ama neamhbhailí ag an tasc sceidealaithe {{command}}: {{timeout}} (caithfidh sé a bheith níos mó ná 0)',
  invalid_max_old_space_size:
    'Tá maxOldSpaceSize neamhbhailí ag an tasc sceidealaithe {{command}}: {{size}} (caithfidh sé a bheith ina shlánuimhir níos mó ná 0, in MiB)',
  invalid_max_old_space_size_percentage:
    'Tá maxOldSpaceSize neamhbhailí ag an tasc sceidealaithe {{command}}: {{size}} (caithfidh an céatadán a bheith níos mó ná 0 agus gan a bheith níos mó ná 100, mar shampla 20%)',
  invalid_uv_threadpool_size:
    "Tá uvThreadpoolSize neamhbhailí ag an tasc sceidealaithe {{command}}: {{size}} (caithfidh sé a bheith ina shlánuimhir ó 1 go 1024 nó 'system')",
  invalid_v8_pool_size:
    "Tá v8PoolSize neamhbhailí ag an tasc sceidealaithe {{command}}: {{size}} (caithfidh sé a bheith ina shlánuimhir ó 1 go 16 nó 'system')",
  invalid_malloc_arena_max:
    "Tá mallocArenaMax neamhbhailí ag an tasc sceidealaithe {{command}}: {{size}} (caithfidh sé a bheith ina shlánuimhir níos mó ná 0 nó 'system')",
  task_not_exited:
    'Níor scoir an tasc sceidealaithe {{command}} go gnáth agus cuireadh deireadh leis go héigeantach',
  task_stuck_timeout:
    'Bhí an tasc sceidealaithe {{command}} i bhfostú ar feadh níos mó ná {{timeout}} agus cuireadh deireadh leis go héigeantach',
  task_round_failed:
    'Theip ar an tasc sceidealaithe {{command}} sa bhabhta seo, agus leanann an sceidealú ar aghaidh',
  task_lease_failed:
    'Níorbh fhéidir leis an tasc sceidealaithe {{command}} an rás a choinneáil, agus déanfaidh sé iarracht eile go luath',
});
