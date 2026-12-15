import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  wrong_type: "La valeur est d'un type incorrect",
  not_integer: "la valeur n'est pas un entier",
  single_flight_no_result: "singleFlight n'a pas obtenu de résultat partagé",
  atomic_keys_mismatch:
    'Le nombre de clés déclaré par le script atomique ne correspond pas à celui transmis, déclaré {{expected}}, réel {{actual}}',
  atomic_key_not_allowed:
    "Le script atomique interdit l'accès à une clé non déclarée : {{key}}",
  atomic_num_keys_invalid:
    'Le numKeys du script atomique doit être un entier positif ou nul, reçu : {{numKeys}}',
  atomic_result_invalid: 'Le script atomique doit renvoyer une chaîne',
  atomic_flow_empty_steps: 'Les steps du flux atomique ne peuvent pas être vides',
  atomic_flow_bad_key:
    "L'index KEYS du flux atomique est invalide : {{key}} (numKeys={{numKeys}})",
  atomic_flow_bad_argv: "L'index ARGV du flux atomique est invalide : {{argv}}",
  atomic_flow_bad_ref: 'Le nom ref du flux atomique est invalide : {{ref}}',
  atomic_flow_missing_ref: 'Le flux atomique a utilisé un ref non assigné : {{ref}}',
  atomic_flow_no_return: "Le flux atomique n'a pas exécuté return",
  atomic_flow_bad_number:
    'Le flux atomique a rencontré une valeur qui ne peut pas servir de nombre fini : {{value}}',
  atomic_flow_bad_px:
    "L'expiration du flux atomique doit être un entier positif en millisecondes, reçu : {{px}}",
  atomic_flow_bad_rank:
    "L'indice de l'ensemble trié du flux atomique doit être un entier, reçu : {{rank}}",
  atomic_flow_empty_cond: 'La condition and/or du flux atomique ne peut pas être vide',
  atomic_flow_duplicate_key: 'Le nom de clé du flux atomique est dupliqué : {{name}}',
  atomic_flow_unknown_key:
    'Le flux atomique a utilisé un nom de clé non déclaré : {{name}}',
  atomic_flow_empty_key_name: 'Le nom de clé du flux atomique ne peut pas être vide',
  atomic_key_missing: 'Il manque la clé au flux atomique : {{name}}',
  atomic_flow_duplicate_argv:
    'Le nom de paramètre du flux atomique est dupliqué : {{name}}',
  atomic_flow_unknown_argv:
    'Le flux atomique a utilisé un nom de paramètre non déclaré : {{name}}',
  atomic_flow_empty_argv_name:
    'Le nom de paramètre du flux atomique ne peut pas être vide',
  atomic_argv_missing: 'Il manque le paramètre au flux atomique : {{name}}',
});
