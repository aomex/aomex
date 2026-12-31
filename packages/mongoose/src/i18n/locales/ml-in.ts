import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ml-IN */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} ഡെസിമൽ128 തരം ആയിരിക്കണം',
      not_in_range: '{{label}} അനുവദനീയമായ മൂല്യ പരിധി കവിയുന്നു',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId തരത്തിലായിരിക്കണം',
    },
  },
  mongoose: {
    unsupported_field: 'ഫീൽഡ് {{field}} പിന്തുണയ്ക്കുന്നില്ല',
    decimal_not_decimal128: '{{label}} നഷ്ടമില്ലാതെ Decimal128 ആയി പരിവർത്തനം ചെയ്യാനാവില്ല',
  },
  invalid_model: 'defineMongooseModel ഉപയോഗിച്ച് സൃഷ്ടിച്ച മോഡൽ നൽകണം',
  plain_object_requires_model: 'സാധാരണ ഒബ്ജക്റ്റിന് മോഡൽ നൽകണം',
  record_already_exists: 'റെക്കോർഡ് ഇതിനകം നിലവിലുണ്ട്',
  index: {
    help_summary: 'MongoDB സൂചികകൾ സമന്വയിപ്പിക്കുക',
    load_models: 'മോഡൽ ഫയലുകൾ ലോഡ് ചെയ്യുക',
    diff: 'സമന്വയിപ്പിക്കേണ്ട സൂചികകൾ പരിശോധിക്കുക',
    no_pending: 'സമന്വയിപ്പിക്കേണ്ട സൂചികകളില്ല',
    select_message: 'സമന്വയിപ്പിക്കേണ്ട സൂചികകൾ തിരഞ്ഞെടുക്കുക',
    select_hint:
      '↑↓ നീങ്ങുക · Space ഒന്ന്/പലത് തിരഞ്ഞെടുക്കുക · a എല്ലാം തിരഞ്ഞെടുക്കുക · Enter സമർപ്പിക്കുക',
    confirm: 'തിരഞ്ഞെടുത്ത {{count}} സൂചികകൾ സമന്വയിപ്പിക്കണോ? സ്ഥിരീകരിക്കാൻ y, റദ്ദാക്കാൻ n',
    cancelled: 'സമന്വയം റദ്ദാക്കി',
    nothing_selected: 'സൂചികകളൊന്നും തിരഞ്ഞെടുത്തിട്ടില്ല',
    add: 'ചേർക്കുക',
    drop: 'ഇല്ലാതാക്കുക',
    not_connected: 'MongoDB ബന്ധിപ്പിച്ചിട്ടില്ല; ആദ്യം ബന്ധിപ്പിക്കുക',
    not_tty: 'ഈ കമാൻഡ് ഇന്ററാക്ടീവ് ടെർമിനലിൽ പ്രവർത്തിപ്പിക്കുക',
    drop_task: '{{model}}-ന്റെ സൂചിക {{name}} ഇല്ലാതാക്കുക',
    create_task: '{{model}}-ന്റെ സൂചിക {{name}} ചേർക്കുക',
  },
});
