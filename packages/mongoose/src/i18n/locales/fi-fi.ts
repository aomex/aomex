import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-FI */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}}:n on oltava tyyppiä Decimal128',
      not_in_range: '{{label}} ylittää sallitun arvoalueen',
    },
    objectId: {
      must_be_objectId: '{{label}}:n on oltava tyyppiä ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Kenttää {{field}} ei tueta',
    decimal_not_decimal128: '{{label}} ei voida muuntaa Decimal128-muotoon häviöttä',
  },
  invalid_model: 'On välitettävä defineMongooseModel-funktiolla luotu malli',
  plain_object_requires_model: 'Tavalliselle oliolle on välitettävä malli',
  record_already_exists: 'Tietue on jo olemassa',
  index: {
    help_summary: 'Synkronoi MongoDB-indeksit',
    load_models: 'Lataa mallitiedostot',
    diff: 'Tarkista synkronoitavat indeksit',
    no_pending: 'Ei synkronoitavia indeksejä',
    select_message: 'Valitse synkronoitavat indeksit',
    select_hint:
      '↑↓ siirry · Välilyönti yksi/monivalinta · a valitse kaikki · Enter lähetä',
    confirm: 'Synkronoidaanko {{count}} valittua indeksiä? y vahvistaa, n peruuttaa',
    cancelled: 'Synkronointi peruutettu',
    nothing_selected: 'Indeksejä ei valittu',
    add: 'Lisää',
    drop: 'Poista',
    not_connected: 'MongoDB ei ole yhteydessä; yhdistä ensin',
    not_tty: 'Suorita tämä komento vuorovaikutteisessa päätteessä',
    drop_task: 'Poista mallin {{model}} indeksi {{name}}',
    create_task: 'Lisää mallin {{model}} indeksi {{name}}',
  },
});
