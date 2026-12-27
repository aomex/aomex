import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  command_not_found: 'Команда "ЗЗ0ЗЗ" не постоји',
  command_found_recommended: 'Команда "ЗЗ0ЗЗ" не постоји. Да ли мислите "аомек ЗЗ1ЗЗ"?',
  help: {
    command: '[команда]',
    option: '[опције]',
    version: 'Прикажите број верзије ЗЗ0ЗЗ',
    no_usage: 'Употреба команде "ЗЗ0ЗЗ" није пронађена',
  },
  prompt: {
    not_tty: 'Interaktivni upiti zahtevaju TTY stdin sa podrškom za raw mode',
    interrupted: 'Prekinuto',
    min_selected: 'Izaberite najmanje {{min}} stavki',
    max_selected: 'Izaberite najviše {{max}} stavki',
  },
});
