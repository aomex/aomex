import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  command_not_found: 'ბრძანება "{{command}}" არ არსებობს',
  command_found_recommended:
    'ბრძანება "{{command}}" არ არსებობს. "aomex {{recommended}}"-ს გულისხმობ?',
  help: {
    command: '[ბრძანება]',
    option: '[პარამეტრები]',
    version: 'აჩვენეთ {{scriptName}} ვერსიის ნომერი',
    no_usage: 'ბრძანების "{{command}}" გამოყენება ვერ მოიძებნა',
  },
  prompt: {
    not_tty: 'ინტერაქტიულ მოთხოვნებს სჭირდება TTY stdin, რომელსაც raw mode აქვს',
    interrupted: 'შეწყდა',
    min_selected: 'აირჩიეთ მინიმუმ {{min}} ელემენტი',
    max_selected: 'აირჩიეთ მაქსიმუმ {{max}} ელემენტი',
  },
});
