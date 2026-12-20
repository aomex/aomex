import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-IN */
export default I18n.satisfies(zh).define({
  eject: 'नियोजित कार्य सूची निर्यात करा',
  start: 'नियोजित कार्य सुरू करा',
  stop: 'नियोजित कामे थांबवा',
  stats: 'नियोजित कार्यांची अंमलबजावणी स्थिती तपासा',
  not_started: 'शेड्यूल केलेले कार्य सुरू झाले नाही, पोर्ट: {{port}}',
  invalid_cron_time: 'नियोजित कार्य {{command}} ची क्रॉन अभिव्यक्ती अवैध आहे: {{time}}',
  invalid_port: 'नियोजित कार्ये अवैध सेवा पोर्ट वापरत आहेत: {{port}} (वैध श्रेणी: 1-65535)',
  invalid_stuck_timeout:
    'नियोजित कार्य {{command}} ची अडकण्याची कालमर्यादा अवैध आहे: {{timeout}} (0 पेक्षा मोठी असावी)',
  invalid_max_old_space_size:
    'नियोजित कार्य {{command}} चा maxOldSpaceSize अवैध आहे: {{size}} (0 पेक्षा मोठा पूर्णांक असावा, एकक MiB)',
  invalid_max_old_space_size_percentage:
    'नियोजित कार्य {{command}} चा maxOldSpaceSize अवैध आहे: {{size}} (टक्केवारी 0 पेक्षा मोठी आणि 100 पेक्षा जास्त नसावी, उदाहरण 20%)',
  invalid_uv_threadpool_size:
    "नियोजित कार्य {{command}} चा uvThreadpoolSize अवैध आहे: {{size}} (1 ते 1024 मधील पूर्णांक असावा, किंवा 'system')",
  invalid_v8_pool_size:
    "नियोजित कार्य {{command}} चा v8PoolSize अवैध आहे: {{size}} (1 ते 16 मधील पूर्णांक असावा, किंवा 'system')",
  invalid_malloc_arena_max:
    "नियोजित कार्य {{command}} चा mallocArenaMax अवैध आहे: {{size}} (0 पेक्षा मोठा पूर्णांक असावा, किंवा 'system')",
  task_not_exited: 'नियोजित कार्य {{command}} सामान्यपणे बाहेर पडले नाही आणि जबरदस्तीने थांबवले',
  task_stuck_timeout:
    'नियोजित कार्य {{command}} {{timeout}} पेक्षा जास्त वेळ अडकले आणि जबरदस्तीने थांबवले',
  task_round_failed: 'नियोजित कार्य {{command}} या फेरीत अयशस्वी झाले, वेळापत्रक सुरू राहते',
  task_lease_failed:
    'नियोजित कार्य {{command}} शर्यत टिकवून ठेवू शकले नाही, थोड्या वेळाने पुन्हा प्रयत्न होईल',
});
