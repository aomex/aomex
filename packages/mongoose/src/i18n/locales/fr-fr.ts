import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} doit être de type Decimal128',
      not_in_range: '{{label}} dépasse la plage de valeurs autorisée',
    },
    objectId: {
      must_be_objectId: '{{label}} doit être de type ObjectId',
    },
  },
  mongoose: {
    unsupported_field: "Le champ {{field}} n'est pas pris en charge",
    decimal_not_decimal128:
      '{{label}} ne peut pas être converti en Decimal128 sans perte',
  },
  invalid_model: 'Il faut passer un modèle créé par defineMongooseModel',
  plain_object_requires_model: 'Les objets simples doivent recevoir un modèle',
  record_already_exists: 'L’enregistrement existe déjà',
  index: {
    help_summary: 'Synchroniser les index MongoDB',
    load_models: 'Charger les fichiers de modèle',
    diff: 'Vérifier les index à synchroniser',
    no_pending: 'Aucun index à synchroniser',
    select_message: 'Sélectionner les index à synchroniser',
    select_hint:
      '↑↓ déplacer · Espace sélection unique/multiple · a tout sélectionner · Entrée valider',
    confirm:
      'Synchroniser les {{count}} index sélectionnés ? y pour confirmer, n pour annuler',
    cancelled: 'Synchronisation annulée',
    nothing_selected: 'Aucun index sélectionné',
    add: 'Ajouter',
    drop: 'Supprimer',
    not_connected: 'MongoDB n’est pas connecté ; connectez-vous d’abord',
    not_tty: 'Exécutez cette commande dans un terminal interactif',
    drop_task: 'Supprimer l’index {{name}} de {{model}}',
    create_task: 'Ajouter l’index {{name}} de {{model}}',
  },
});
