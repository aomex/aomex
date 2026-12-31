import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-ES */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} Hamartar128 motakoa izan behar du',
      not_in_range: '{{label}} baimendutako balio-tartea gainditzen du',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId motakoa izan behar du',
    },
  },
  mongoose: {
    unsupported_field: '{{field}} eremua ez da onartzen',
    decimal_not_decimal128: '{{label}} ezin da galerarik gabe Decimal128 bihurtu',
  },
  invalid_model: 'defineMongooseModel bidez sortutako modelo bat pasa behar da',
  plain_object_requires_model: 'Objektu arruntek modeloa pasa behar dute',
  record_already_exists: 'Erregistroa dagoeneko existitzen da',
  index: {
    help_summary: 'Sinkronizatu MongoDB indizeak',
    load_models: 'Kargatu modelo-fitxategiak',
    diff: 'Egiaztatu sinkronizatu beharreko indizeak',
    no_pending: 'Ez dago sinkronizatu beharreko indizerik',
    select_message: 'Hautatu sinkronizatu beharreko indizeak',
    select_hint:
      '↑↓ mugitu · Zuriunea hautapen bakarra/anitza · a hautatu dena · Sartu bidali',
    confirm: 'Sinkronizatu hautatutako {{count}} indizeak? y baieztatzeko, n uzteko',
    cancelled: 'Sinkronizazioa bertan behera utzi da',
    nothing_selected: 'Ez da indizerik hautatu',
    add: 'Gehitu',
    drop: 'Ezabatu',
    not_connected: 'MongoDB ez dago konektatuta; konektatu aurretik',
    not_tty: 'Exekutatu komando hau terminal interaktibo batean',
    drop_task: 'Ezabatu {{model}} modeloaren {{name}} indizea',
    create_task: 'Gehitu {{model}} modeloaren {{name}} indizea',
  },
});
