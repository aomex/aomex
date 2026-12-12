import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-IN */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'credentials true असताना परवानगी असलेला स्रोत स्पष्टपणे कॉन्फिगर करणे आवश्यक आहे (origin: ठोस origin / श्वेतसूची / फंक्शन, किंवा allowLocalhost: true); डीफॉल्ट परावर्तनाला परवानगी नाही',
  credentials_with_wildcard_origin:
    'credentials true असताना origin "*" असू शकत नाही: ब्राउझर हे संयोजन स्वीकारत नाहीत; ठोस origin, श्वेतसूची किंवा ठोस origin परत करणारे फंक्शन वापरा',
});
