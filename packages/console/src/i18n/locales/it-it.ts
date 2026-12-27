import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  command_not_found: 'Il comando "{{command}}" non esiste',
  command_found_recommended:
    'Il comando "{{command}}" non esiste. Intendi "aomex {{recommended}}"?',
  help: {
    command: '[comando]',
    option: '[opzioni]',
    version: 'Visualizza il numero di versione di {{scriptName}}',
    no_usage: 'Impossibile trovare l\'utilizzo del comando "{{command}}".',
  },
  prompt: {
    not_tty: 'I prompt interattivi richiedono uno stdin TTY che supporti la modalità raw',
    interrupted: 'Interrotto',
    min_selected: 'Seleziona almeno {{min}} elementi',
    max_selected: 'Seleziona al massimo {{max}} elementi',
  },
});
