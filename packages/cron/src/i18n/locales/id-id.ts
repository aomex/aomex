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
  invalid_max_old_space_size:
    'maxOldSpaceSize tugas terjadwal {{command}} tidak valid: {{size}} (harus bilangan bulat lebih besar dari 0, satuan MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize tugas terjadwal {{command}} tidak valid: {{size}} (persentase harus lebih besar dari 0 dan tidak lebih dari 100, misalnya 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize tugas terjadwal {{command}} tidak valid: {{size}} (harus bilangan bulat dari 1 hingga 1024 atau 'system')",
  invalid_v8_pool_size:
    "v8PoolSize tugas terjadwal {{command}} tidak valid: {{size}} (harus bilangan bulat dari 1 hingga 16 atau 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax tugas terjadwal {{command}} tidak valid: {{size}} (harus bilangan bulat lebih besar dari 0 atau 'system')",
  task_not_exited:
    'Tugas terjadwal {{command}} tidak keluar secara normal dan dipaksa dihentikan',
  task_stuck_timeout:
    'Tugas terjadwal {{command}} macet lebih dari {{timeout}} dan dipaksa dihentikan',
  task_round_failed:
    'Tugas terjadwal {{command}} gagal pada putaran ini, dan penjadwalan berlanjut',
  task_lease_failed:
    'Tugas terjadwal {{command}} gagal mempertahankan persaingan dan akan mencoba lagi sebentar lagi',
});
