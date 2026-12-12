import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-UZ */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    "credentials true bo'lganda ruxsat etilgan manba aniq sozlanishi kerak (origin: aniq origin / oq ro'yxat / funksiya, yoki allowLocalhost: true); standart aks ettirishga ruxsat berilmaydi",
  credentials_with_wildcard_origin:
    'credentials true bo‘lganda origin "*" bo‘lishi mumkin emas: brauzerlar bu kombinatsiyani qabul qilmaydi; aniq origin, oq ro‘yxat yoki aniq origin qaytaradigan funksiyadan foydalaning',
});
