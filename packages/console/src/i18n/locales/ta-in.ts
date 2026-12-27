import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ta-IN */
export default I18n.satisfies(zh).define({
  command_not_found: '"{{command}}" கட்டளை இல்லை',
  command_found_recommended:
    '"{{command}}" கட்டளை இல்லை. நீங்கள் "aomex {{recommended}}" என்று சொல்கிறீர்களா?',
  help: {
    command: '[கட்டளை]',
    option: '[விருப்பங்கள்]',
    version: '{{scriptName}} இன் பதிப்பு எண்ணைக் காண்பி',
    no_usage: '"{{command}}" கட்டளையின் பயன்பாட்டைக் கண்டறிய முடியவில்லை',
  },
  prompt: {
    not_tty: 'ஊடாடும் கேள்விகளுக்கு raw mode ஆதரவுள்ள TTY stdin தேவை',
    interrupted: 'குறுக்கிடப்பட்டது',
    min_selected: 'குறைந்தது {{min}} உருப்படிகளைத் தேர்ந்தெடுக்கவும்',
    max_selected: 'அதிகபட்சம் {{max}} உருப்படிகளைத் தேர்ந்தெடுக்கவும்',
  },
});
