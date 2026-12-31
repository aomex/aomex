import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-DE */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} muss vom Typ Decimal128 sein',
      not_in_range: '{{label}} überschreitet den zulässigen Wertebereich',
    },
    objectId: {
      must_be_objectId: '{{label}} muss vom Typ ObjectId sein',
    },
  },
  mongoose: {
    unsupported_field: 'Feld {{field}} wird nicht unterstützt',
    decimal_not_decimal128:
      '{{label}} kann nicht verlustfrei in Decimal128 umgewandelt werden',
  },
  invalid_model: 'Es muss ein mit defineMongooseModel erstelltes Modell übergeben werden',
  plain_object_requires_model: 'Einfache Objekte müssen ein Modell übergeben',
  record_already_exists: 'Der Datensatz ist bereits vorhanden',
  index: {
    help_summary: 'MongoDB-Indizes synchronisieren',
    load_models: 'Modell-Dateien laden',
    diff: 'Zu synchronisierende Indizes prüfen',
    no_pending: 'Keine Indizes zu synchronisieren',
    select_message: 'Zu synchronisierende Indizes auswählen',
    select_hint:
      '↑↓ bewegen · Leertaste einzelne/mehrere Auswahl · a alle · Enter senden',
    confirm: '{{count}} ausgewählte Indizes synchronisieren? y bestätigt, n bricht ab',
    cancelled: 'Synchronisierung abgebrochen',
    nothing_selected: 'Keine Indizes ausgewählt',
    add: 'Hinzufügen',
    drop: 'Löschen',
    not_connected: 'MongoDB ist nicht verbunden; zuerst verbinden',
    not_tty: 'Diesen Befehl in einem interaktiven Terminal ausführen',
    drop_task: 'Index {{name}} von {{model}} löschen',
    create_task: 'Index {{name}} von {{model}} hinzufügen',
  },
});
