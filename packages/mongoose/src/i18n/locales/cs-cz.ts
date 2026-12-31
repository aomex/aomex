import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} musí být typu Decimal128',
      not_in_range: '{{label}} překračuje povolený rozsah hodnot',
    },
    objectId: {
      must_be_objectId: '{{label}} musí být typu ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Pole {{field}} není podporováno',
    decimal_not_decimal128: '{{label}} nelze beze ztráty převést na Decimal128',
  },
  invalid_model: 'Je třeba předat model vytvořený pomocí defineMongooseModel',
  plain_object_requires_model: 'Pro běžný objekt je třeba předat model',
  record_already_exists: 'Záznam již existuje',
  index: {
    help_summary: 'Synchronizovat indexy MongoDB',
    load_models: 'Načíst soubory modelů',
    diff: 'Zkontrolovat indexy k synchronizaci',
    no_pending: 'Žádné indexy k synchronizaci',
    select_message: 'Vyberte indexy k synchronizaci',
    select_hint:
      '↑↓ pohyb · Mezerník jednoduchý/vícenásobný výběr · a vybrat vše · Enter odeslat',
    confirm: 'Synchronizovat {{count}} vybraných indexů? y potvrdí, n zruší',
    cancelled: 'Synchronizace zrušena',
    nothing_selected: 'Nebyly vybrány žádné indexy',
    add: 'Přidat',
    drop: 'Smazat',
    not_connected: 'MongoDB není připojeno; nejdřív se připojte',
    not_tty: 'Spusťte tento příkaz v interaktivním terminálu',
    drop_task: 'Smazat index {{name}} modelu {{model}}',
    create_task: 'Přidat index {{name}} modelu {{model}}',
  },
});
