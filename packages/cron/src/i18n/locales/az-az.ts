import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** az-AZ */
export default I18n.satisfies(zh).define({
  eject: 'Planlaşdırılmış tapşırıq siyahısını ixrac edin',
  start: 'Planlaşdırılmış tapşırığa başlayın',
  stop: 'Planlaşdırılmış tapşırıqları dayandırın',
  stats: 'Planlaşdırılmış tapşırıqların icra vəziyyətini yoxlayın',
  not_started: 'Planlaşdırılmış tapşırıq başlamadı, port: {{port}}',
  invalid_cron_time:
    'Planlaşdırılmış tapşırıq {{command}} üçün yanlış cron ifadəsi: {{time}}',
  invalid_port:
    'Planlaşdırılmış tapşırıqlar yanlış xidmət portundan istifadə edir: {{port}} (etibarlı diapazon: 1-65535)',
  invalid_stuck_timeout:
    'Planlaşdırılmış tapşırıq {{command}} üçün ilişib qalma müddəti yanlışdır: {{timeout}} (0-dan böyük olmalıdır)',
  task_not_exited:
    'Planlaşdırılmış tapşırıq {{command}} normal çıxmadı və məcburi dayandırıldı',
  task_stuck_timeout:
    'Planlaşdırılmış tapşırıq {{command}} {{timeout}} müddətində ilişib qaldığı üçün məcburi dayandırıldı',
  task_round_failed:
    'Planlaşdırılmış tapşırıq {{command}} bu turda alınmadı, planlaşdırma davam edir',
  task_lease_failed:
    'Planlaşdırılmış tapşırıq {{command}} rəqabəti saxlaya bilmədi, bir az sonra yenidən cəhd ediləcək',
});
