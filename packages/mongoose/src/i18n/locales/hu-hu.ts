import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-HU */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: 'A {{label}} típusnak Decimális128 típusúnak kell lennie',
      not_in_range: 'A {{label}} meghaladja a megengedett értéktartományt',
    },
    objectId: {
      must_be_objectId: 'A {{label}} objektumazonosító típusúnak kell lennie',
    },
  },
  mongoose: {
    unsupported_field: 'A(z) {{field}} mező nem támogatott',
    decimal_not_decimal128:
      'A {{label}} nem alakítható át veszteség nélkül Decimal128 típussá',
  },
  invalid_model: 'A defineMongooseModel által létrehozott modellt kell átadni',
  plain_object_requires_model: 'Az egyszerű objektumhoz át kell adni a modellt',
  record_already_exists: 'A rekord már létezik',
  index: {
    help_summary: 'MongoDB indexek szinkronizálása',
    load_models: 'Modellfájlok betöltése',
    diff: 'Szinkronizálandó indexek ellenőrzése',
    no_pending: 'Nincs szinkronizálandó index',
    select_message: 'Válassza ki a szinkronizálandó indexeket',
    select_hint:
      '↑↓ mozgatás · Szóköz egyszeres/többszörös választás · a összes kijelölése · Enter küldés',
    confirm: 'Szinkronizálja a kiválasztott {{count}} indexet? y megerősít, n megszakít',
    cancelled: 'A szinkronizálás megszakítva',
    nothing_selected: 'Nincs kiválasztott index',
    add: 'Hozzáadás',
    drop: 'Törlés',
    not_connected: 'A MongoDB nincs csatlakoztatva; előbb csatlakozzon',
    not_tty: 'Futtassa ezt a parancsot interaktív terminálban',
    drop_task: 'A(z) {{model}} {{name}} indexének törlése',
    create_task: 'A(z) {{model}} {{name}} indexének hozzáadása',
  },
});
