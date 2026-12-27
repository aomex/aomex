import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-UA */
export default I18n.satisfies(zh).define({
  command_not_found: 'Команди "{{command}}" не існує',
  command_found_recommended:
    'Команди "{{command}}" не існує. Ви маєте на увазі "aomex {{recommended}}"?',
  help: {
    command: '[команда]',
    option: '[опції]',
    version: 'Відобразити номер версії {{scriptName}}',
    no_usage: 'Використання команди "{{command}}" не знайдено',
  },
  prompt: {
    not_tty: 'Інтерактивні підказки потребують TTY stdin із підтримкою raw mode',
    interrupted: 'Перервано',
    min_selected: 'Виберіть щонайменше {{min}} пунктів',
    max_selected: 'Можна вибрати не більше {{max}} пунктів',
  },
});
