import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Taille en octets invalide : {{value}}',
  invalid_duration: 'Durée invalide : {{value}}',
  missing_env: "Variable d'environnement manquante : {{name}}",
  locale_missing_default_export: "Le pack de langue n'a pas de default export : {{file}}",
  locale_invalid_file: 'Nom de fichier de pack de langue invalide : {{file}}',
});
