import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mn-MN */
export default I18n.satisfies(zh).define({
  eject: 'Төлөвлөсөн ажлын жагсаалтыг экспортлох',
  start: 'Төлөвлөсөн ажлыг эхлүүл',
  stop: 'Төлөвлөсөн ажлуудаа зогсоо',
  stats: 'Төлөвлөсөн ажлуудын гүйцэтгэлийн байдлыг шалгана уу',
  not_started: 'Төлөвлөсөн ажил эхлээгүй байна, порт: {{port}}',
  invalid_cron_time: 'Товлосон ажил {{command}} крон илэрхийлэл буруу: {{time}}',
  invalid_port:
    'Товлосон ажлууд буруу үйлчилгээний порт ашигласан: {{port}} (хүчинтэй хүрээ: 1-65535)',
  invalid_stuck_timeout:
    'Товлосон ажил {{command}} гацалтын хугацаа хүчингүй: {{timeout}} (0-ээс их байх ёстой)',
  invalid_max_old_space_size:
    'Товлосон ажил {{command}} maxOldSpaceSize хүчингүй: {{size}} (0-ээс их бүхэл тоо байх ёстой, нэгж MiB)',
  invalid_max_old_space_size_percentage:
    'Товлосон ажил {{command}} maxOldSpaceSize хүчингүй: {{size}} (хувь 0-ээс их, 100-аас ихгүй байх ёстой, жишээ нь 20%)',
  invalid_uv_threadpool_size:
    "Товлосон ажил {{command}} uvThreadpoolSize хүчингүй: {{size}} (1-ээс 1024 хүртэлх бүхэл тоо байх ёстой, эсвэл 'system')",
  invalid_v8_pool_size:
    "Товлосон ажил {{command}} v8PoolSize хүчингүй: {{size}} (1-ээс 16 хүртэлх бүхэл тоо байх ёстой, эсвэл 'system')",
  invalid_malloc_arena_max:
    "Товлосон ажил {{command}} mallocArenaMax хүчингүй: {{size}} (0-ээс их бүхэл тоо байх ёстой, эсвэл 'system')",
  task_not_exited: 'Товлосон ажил {{command}} хэвийн дуусаагүй тул хүчээр зогсоолоо',
  task_stuck_timeout:
    'Товлосон ажил {{command}} {{timeout}}-с илүү гацаж хүчээр зогсоолоо',
  task_round_failed:
    'Товлосон ажил {{command}} энэ шатанд бүтэлгүйтлээ, хуваарь үргэлжилнэ',
  task_lease_failed:
    'Товлосон ажил {{command}} уралдаанаа хадгалж чадсангүй, удахгүй дахин оролдоно',
});
