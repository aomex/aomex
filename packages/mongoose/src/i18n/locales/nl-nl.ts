import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} moet van het type Decimal128 zijn',
      not_in_range: '{{label}} overschrijdt het toegestane waardebereik',
    },
    objectId: {
      must_be_objectId: '{{label}} moet van het type ObjectId zijn',
    },
  },
  mongoose: {
    unsupported_field: 'Veld {{field}} wordt niet ondersteund',
    decimal_not_decimal128:
      '{{label}} kan niet zonder verlies worden omgezet naar Decimal128',
  },
  invalid_model:
    'Er moet een model worden doorgegeven dat is gemaakt met defineMongooseModel',
  plain_object_requires_model: 'Voor een gewoon object moet een model worden doorgegeven',
  record_already_exists: 'Het record bestaat al',
  index: {
    help_summary: 'MongoDB-indexen synchroniseren',
    load_models: 'Modelbestanden laden',
    diff: 'Te synchroniseren indexen controleren',
    no_pending: 'Er zijn geen indexen om te synchroniseren',
    select_message: 'Selecteer indexen om te synchroniseren',
    select_hint:
      '↑↓ bewegen · Spatie enkele/meerdere selectie · a alles selecteren · Enter verzenden',
    confirm:
      'De {{count}} geselecteerde indexen synchroniseren? y om te bevestigen, n om te annuleren',
    cancelled: 'Synchronisatie geannuleerd',
    nothing_selected: 'Geen indexen geselecteerd',
    add: 'Toevoegen',
    drop: 'Verwijderen',
    not_connected: 'MongoDB is niet verbonden; maak eerst verbinding',
    not_tty: 'Voer deze opdracht uit in een interactieve terminal',
    drop_task: 'Index {{name}} van {{model}} verwijderen',
    create_task: 'Index {{name}} van {{model}} toevoegen',
  },
});
