import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-PL */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} musi być typu Decimal128',
      not_in_range: '{{label}} przekracza dopuszczalny zakres wartości',
    },
    objectId: {
      must_be_objectId: '{{label}} musi być typu ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Pole {{field}} nie jest obsługiwane',
    decimal_not_decimal128:
      '{{label}} nie można bezstratnie przekonwertować na Decimal128',
  },
  invalid_model: 'Należy przekazać model utworzony przez defineMongooseModel',
  plain_object_requires_model: 'Zwykły obiekt wymaga przekazania modelu',
  record_already_exists: 'Rekord już istnieje',
  index: {
    help_summary: 'Synchronizuj indeksy MongoDB',
    load_models: 'Wczytaj pliki modeli',
    diff: 'Sprawdź indeksy do synchronizacji',
    no_pending: 'Brak indeksów do synchronizacji',
    select_message: 'Wybierz indeksy do synchronizacji',
    select_hint:
      '↑↓ przesuń · Spacja wybór pojedynczy/wielokrotny · a zaznacz wszystko · Enter zatwierdź',
    confirm: 'Zsynchronizować {{count}} wybranych indeksów? y potwierdza, n anuluje',
    cancelled: 'Synchronizacja anulowana',
    nothing_selected: 'Nie wybrano żadnych indeksów',
    add: 'Dodaj',
    drop: 'Usuń',
    not_connected: 'MongoDB nie jest połączone; najpierw się połącz',
    not_tty: 'Uruchom to polecenie w interaktywnym terminalu',
    drop_task: 'Usuń indeks {{name}} modelu {{model}}',
    create_task: 'Dodaj indeks {{name}} modelu {{model}}',
  },
});
