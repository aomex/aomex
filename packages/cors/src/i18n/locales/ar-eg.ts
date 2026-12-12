import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'عند كون credentials بقيمة true يجب تكوين مصدر مسموح به صراحةً (origin: مصدر محدد / قائمة بيضاء / دالة، أو allowLocalhost: true)؛ الانعكاس الافتراضي غير مسموح',
  credentials_with_wildcard_origin:
    'لا يمكن أن يكون origin هو "*" عندما تكون credentials هي true: المتصفحات ترفض هذا الجمع؛ استخدم أصلاً محدداً أو قائمة سماح أو دالة تُرجع أصلاً محدداً',
});
