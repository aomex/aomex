import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-ID */
export default I18n.satisfies(zh).define({
  eject: 'Ekspor daftar tugas terjadwal',
  start: 'Mulai tugas terjadwal',
  stop: 'Hentikan tugas yang dijadwalkan',
  stats: 'Periksa status pelaksanaan tugas yang dijadwalkan',
  not_started: 'Tugas yang dijadwalkan belum dimulai, port: {{port}}',
  invalid_cron_time: 'Ekspresi cron tugas terjadwal {{command}} tidak valid: {{time}}',
  invalid_port:
    'Tugas terjadwal menggunakan port layanan yang tidak valid: {{port}} (rentang valid: 1-65535)',
  invalid_stuck_timeout:
    'Batas waktu macet tugas terjadwal {{command}} tidak valid: {{timeout}} (harus lebih besar dari 0)',
  task_not_exited:
    'Tugas terjadwal {{command}} tidak keluar secara normal dan dipaksa dihentikan',
  task_stuck_timeout:
    'Tugas terjadwal {{command}} macet lebih dari {{timeout}} dan dipaksa dihentikan',
  task_round_failed:
    'Tugas terjadwal {{command}} gagal pada putaran ini, dan penjadwalan berlanjut',
  task_lease_failed:
    'Tugas terjadwal {{command}} gagal mempertahankan persaingan dan akan mencoba lagi sebentar lagi',
});
