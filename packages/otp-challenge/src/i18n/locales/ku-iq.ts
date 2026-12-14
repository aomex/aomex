import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ku-iq */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper نابێت بەتاڵ بێت',
  empty_destination: 'destination نابێت بەتاڵ بێت',
  invalid_ttl: 'ttl دەبێت ماوەیەکی ئەرێنی بێت، وەرگیرا: {{ttl}}',
  invalid_cooldown: 'cooldown دەبێت ماوەیەکی ئەرێنی بێت، وەرگیرا: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts دەبێت ژمارەیەکی تەواوی ئەرێنی بێت، وەرگیرا: {{maxAttempts}}',
  invalid_code_length:
    'codeLength دەبێت ژمارەیەکی تەواو لە نێوان 4–12 بێت، وەرگیرا: {{codeLength}}',
});
