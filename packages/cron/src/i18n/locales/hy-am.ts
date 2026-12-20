import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-AM */
export default I18n.satisfies(zh).define({
  eject: 'Արտահանել պլանավորված առաջադրանքների ցանկը',
  start: 'Սկսեք պլանավորված առաջադրանք',
  stop: 'Դադարեցրեք պլանավորված առաջադրանքները',
  stats: 'Ստուգեք պլանավորված առաջադրանքների կատարման կարգավիճակը',
  not_started: 'Պլանավորված առաջադրանքը չի սկսվել, նավահանգիստը՝ {{port}}',
  invalid_cron_time:
    'Ժամանակացույցով առաջադրանքի {{command}} cron արտահայտությունն անվավեր է՝ {{time}}',
  invalid_port:
    'Ժամանակացույցով առաջադրանքներն օգտագործում են անվավեր ծառայության նավահանգիստ՝ {{port}} (վավեր միջակայք՝ 1-65535)',
  invalid_stuck_timeout:
    'Ժամանակացույցով առաջադրանքի {{command}} կանգառի ժամկետն անվավեր է՝ {{timeout}} (պետք է լինի 0-ից մեծ)',
  invalid_max_old_space_size:
    'Ժամանակացույցով առաջադրանքի {{command}} maxOldSpaceSize-ն անվավեր է՝ {{size}} (պետք է լինի 0-ից մեծ ամբողջ թիվ, միավոր՝ MiB)',
  invalid_max_old_space_size_percentage:
    'Ժամանակացույցով առաջադրանքի {{command}} maxOldSpaceSize-ն անվավեր է՝ {{size}} (տոկոսը պետք է լինի 0-ից մեծ և 100-ից ոչ մեծ, օրինակ՝ 20%)',
  invalid_uv_threadpool_size:
    "Ժամանակացույցով առաջադրանքի {{command}} uvThreadpoolSize-ն անվավեր է՝ {{size}} (պետք է լինի 1-ից 1024 ամբողջ թիվ, կամ 'system')",
  invalid_v8_pool_size:
    "Ժամանակացույցով առաջադրանքի {{command}} v8PoolSize-ն անվավեր է՝ {{size}} (պետք է լինի 1-ից 16 ամբողջ թիվ, կամ 'system')",
  invalid_malloc_arena_max:
    "Ժամանակացույցով առաջադրանքի {{command}} mallocArenaMax-ն անվավեր է՝ {{size}} (պետք է լինի 0-ից մեծ ամբողջ թիվ, կամ 'system')",
  task_not_exited:
    'Ժամանակացույցով առաջադրանքը {{command}} նորմալ չի ավարտվել և հարկադիր դադարեցվել է',
  task_stuck_timeout:
    'Ժամանակացույցով առաջադրանքը {{command}} կանգ է առել ավելի քան {{timeout}} և հարկադիր դադարեցվել է',
  task_round_failed:
    'Ժամանակացույցով առաջադրանքը {{command}} այս փուլում ձախողվեց, ժամանակացույցը շարունակվում է',
  task_lease_failed:
    'Ժամանակացույցով առաջադրանքը {{command}} չպահպանեց մրցավազքը և շուտով նորից կփորձի',
});
