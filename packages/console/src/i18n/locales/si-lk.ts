import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-LK */
export default I18n.satisfies(zh).define({
  command_not_found: '"{{command}}" විධානය නොපවතී',
  command_found_recommended:
    '"{{command}}" විධානය නොපවතී. ඔබ අදහස් කරන්නේ "aomex {{recommended}}" ද?',
  help: {
    command: '[විධාන]',
    option: '[විකල්ප]',
    version: '{{scriptName}} හි අනුවාද අංකය පෙන්වන්න',
    no_usage: '"{{command}}" විධානයේ භාවිතය සොයාගත නොහැක',
  },
  prompt: {
    not_tty: 'අන්තර්ක්‍රියාකාරී විමසුම් සඳහා raw mode සහාය ඇති TTY stdin අවශ්‍යයි',
    interrupted: 'බාධා විය',
    min_selected: 'අවම වශයෙන් {{min}} අයිතම තෝරන්න',
    max_selected: 'උපරිම {{max}} අයිතම තෝරන්න',
  },
});
