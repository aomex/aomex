import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  eject: 'Eksport senarai tugas yang dijadualkan',
  start: 'Mulakan tugas yang dijadualkan',
  stop: 'Hentikan tugas yang dijadualkan',
  stats: 'Semak status pelaksanaan tugas yang dijadualkan',
  not_started: 'Tugas yang dijadualkan tidak dimulakan, port: {{port}}',
  invalid_cron_time: 'Ungkapan cron tugas terjadual {{command}} tidak sah: {{time}}',
  invalid_port:
    'Tugas terjadual menggunakan port perkhidmatan yang tidak sah: {{port}} (julat sah: 1-65535)',
  invalid_stuck_timeout:
    'Had masa tersekat tugas terjadual {{command}} tidak sah: {{timeout}} (mesti lebih besar daripada 0)',
  invalid_max_old_space_size:
    'maxOldSpaceSize tugas terjadual {{command}} tidak sah: {{size}} (mesti integer lebih besar daripada 0, unit MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize tugas terjadual {{command}} tidak sah: {{size}} (peratusan mesti lebih besar daripada 0 dan tidak melebihi 100, contohnya 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize tugas terjadual {{command}} tidak sah: {{size}} (mesti integer dari 1 hingga 1024 atau 'system')",
  invalid_v8_pool_size:
    "v8PoolSize tugas terjadual {{command}} tidak sah: {{size}} (mesti integer dari 1 hingga 16 atau 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax tugas terjadual {{command}} tidak sah: {{size}} (mesti integer lebih besar daripada 0 atau 'system')",
  task_not_exited:
    'Tugas terjadual {{command}} tidak keluar secara normal dan dipaksa dihentikan',
  task_stuck_timeout:
    'Tugas terjadual {{command}} tersekat lebih daripada {{timeout}} dan dipaksa dihentikan',
  task_round_failed:
    'Tugas terjadual {{command}} gagal pada pusingan ini, dan penjadualan diteruskan',
  task_lease_failed:
    'Tugas terjadual {{command}} gagal mengekalkan perlumbaan dan akan cuba semula sebentar lagi',
});
