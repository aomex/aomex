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
  task_not_exited:
    'Tugas terjadual {{command}} tidak keluar secara normal dan dipaksa dihentikan',
  task_stuck_timeout:
    'Tugas terjadual {{command}} tersekat lebih daripada {{timeout}} dan dipaksa dihentikan',
  task_round_failed:
    'Tugas terjadual {{command}} gagal pada pusingan ini, dan penjadualan diteruskan',
  task_lease_failed:
    'Tugas terjadual {{command}} gagal mengekalkan perlumbaan dan akan cuba semula sebentar lagi',
});
