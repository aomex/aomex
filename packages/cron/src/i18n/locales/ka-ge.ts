import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  eject: 'დაგეგმილი ამოცანების სიის ექსპორტი',
  start: 'დაიწყეთ დაგეგმილი დავალება',
  stop: 'შეაჩერე დაგეგმილი ამოცანები',
  stats: 'შეამოწმეთ დაგეგმილი ამოცანების შესრულების სტატუსი',
  not_started: 'დაგეგმილი დავალება არ არის დაწყებული, პორტი: {{port}}',
  invalid_cron_time:
    'დაგეგმილი ამოცანის {{command}} cron გამოხატულება არასწორია: {{time}}',
  invalid_port:
    'დაგეგმილი ამოცანები იყენებს არასწორ სერვისის პორტს: {{port}} (მოქმედი დიაპაზონი: 1-65535)',
  invalid_stuck_timeout:
    'დაგეგმილი ამოცანის {{command}} გაჭედვის ვადა არასწორია: {{timeout}} (უნდა იყოს 0-ზე მეტი)',
  invalid_max_old_space_size:
    'დაგეგმილი ამოცანის {{command}} maxOldSpaceSize არასწორია: {{size}} (უნდა იყოს 0-ზე მეტი მთელი რიცხვი, ერთეული MiB)',
  invalid_max_old_space_size_percentage:
    'დაგეგმილი ამოცანის {{command}} maxOldSpaceSize არასწორია: {{size}} (პროცენტი უნდა იყოს 0-ზე მეტი და 100-ზე არაუმეტესი, მაგალითად 20%)',
  invalid_uv_threadpool_size:
    "დაგეგმილი ამოცანის {{command}} uvThreadpoolSize არასწორია: {{size}} (უნდა იყოს მთელი რიცხვი 1-დან 1024-მდე, ან 'system')",
  invalid_v8_pool_size:
    "დაგეგმილი ამოცანის {{command}} v8PoolSize არასწორია: {{size}} (უნდა იყოს მთელი რიცხვი 1-დან 16-მდე, ან 'system')",
  invalid_malloc_arena_max:
    "დაგეგმილი ამოცანის {{command}} mallocArenaMax არასწორია: {{size}} (უნდა იყოს 0-ზე მეტი მთელი რიცხვი, ან 'system')",
  task_not_exited:
    'დაგეგმილი ამოცანა {{command}} ნორმალურად არ დასრულებულა და იძულებით შეწყდა',
  task_stuck_timeout:
    'დაგეგმილი ამოცანა {{command}} {{timeout}}-ზე მეტხანს გაიჭედა და იძულებით შეწყდა',
  task_round_failed:
    'დაგეგმილი ამოცანა {{command}} ამ რაუნდში ჩავარდა, დაგეგმვა გრძელდება',
  task_lease_failed:
    'დაგეგმილმა ამოცანამ {{command}} ვერ შეინარჩუნა რბოლა და მალე თავიდან სცდის',
});
