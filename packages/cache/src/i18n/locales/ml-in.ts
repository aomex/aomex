import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ml-IN */
export default I18n.satisfies(zh).define({
  wrong_type: 'മൂല്യം തെറ്റായ തരത്തിലുള്ളതാണ്',
  not_integer: 'മൂല്യം ഒരു പൂർണ്ണസംഖ്യയല്ല',
  single_flight_no_result: 'singleFlight പങ്കിട്ട ഫലം ലഭിച്ചില്ല',
  atomic_keys_mismatch:
    'ആറ്റോമിക് സ്ക്രിപ്റ്റ് പ്രഖ്യാപിച്ച കീകളുടെ എണ്ണം നൽകിയ എണ്ണവുമായി പൊരുത്തപ്പെടുന്നില്ല, പ്രഖ്യാപിച്ചത് {{expected}}, യഥാർത്ഥം {{actual}}',
  atomic_key_not_allowed:
    'ആറ്റോമിക് സ്ക്രിപ്റ്റ് പ്രഖ്യാപിക്കാത്ത കീയിലേക്കുള്ള പ്രവേശനം നിരോധിക്കുന്നു: {{key}}',
  atomic_num_keys_invalid:
    'ആറ്റോമിക് സ്ക്രിപ്റ്റിന്റെ numKeys ഋണമല്ലാത്ത പൂർണസംഖ്യയായിരിക്കണം, ലഭിച്ചത്: {{numKeys}}',
  atomic_result_invalid: 'ആറ്റോമിക് സ്ക്രിപ്റ്റ് ഒരു സ്ട്രിങ്ങ് തിരികെ നൽകണം',
  atomic_flow_empty_steps: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ steps ശൂന്യമാകാൻ പാടില്ല',
  atomic_flow_bad_key:
    'ആറ്റോമിക് പ്രവാഹത്തിന്റെ KEYS സൂചിക അസാധുവാണ്: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ ARGV സൂചിക അസാധുവാണ്: {{argv}}',
  atomic_flow_bad_ref: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ ref പേര് അസാധുവാണ്: {{ref}}',
  atomic_flow_missing_ref: 'ആറ്റോമിക് പ്രവാഹം മൂല്യം നൽകാത്ത ref ഉപയോഗിച്ചു: {{ref}}',
  atomic_flow_no_return: 'ആറ്റോമിക് പ്രവാഹം return നടപ്പിലാക്കിയില്ല',
  atomic_flow_bad_number:
    'ആറ്റോമിക് പ്രവാഹം പരിമിത സംഖ്യയായി ഉപയോഗിക്കാൻ കഴിയാത്ത മൂല്യം കണ്ടു: {{value}}',
  atomic_flow_bad_px:
    'ആറ്റോമിക് പ്രവാഹത്തിന്റെ കാലാവധി ധനാത്മക പൂർണസംഖ്യ മില്ലിസെക്കൻഡ് ആയിരിക്കണം, ലഭിച്ചത്: {{px}}',
  atomic_flow_bad_rank:
    'ആറ്റോമിക് പ്രവാഹത്തിന്റെ ക്രമീകരിച്ച ഗണ സൂചിക ഒരു പൂർണസംഖ്യ ആയിരിക്കണം, ലഭിച്ചത്: {{rank}}',
  atomic_flow_empty_cond: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ and/or നിബന്ധന ശൂന്യമാകാൻ പാടില്ല',
  atomic_flow_duplicate_key: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ കീ പേര് ആവർത്തിക്കുന്നു: {{name}}',
  atomic_flow_unknown_key: 'ആറ്റോമിക് പ്രവാഹം പ്രഖ്യാപിക്കാത്ത കീ പേര് ഉപയോഗിച്ചു: {{name}}',
  atomic_flow_empty_key_name: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ കീ പേര് ശൂന്യമാകാൻ പാടില്ല',
  atomic_key_missing: 'ആറ്റോമിക് പ്രവാഹത്തിൽ കീ ഇല്ല: {{name}}',
  atomic_flow_duplicate_argv: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ പാരാമീറ്റർ പേര് ആവർത്തിക്കുന്നു: {{name}}',
  atomic_flow_unknown_argv:
    'ആറ്റോമിക് പ്രവാഹം പ്രഖ്യാപിക്കാത്ത പാരാമീറ്റർ പേര് ഉപയോഗിച്ചു: {{name}}',
  atomic_flow_empty_argv_name: 'ആറ്റോമിക് പ്രവാഹത്തിന്റെ പാരാമീറ്റർ പേര് ശൂന്യമാകാൻ പാടില്ല',
  atomic_argv_missing: 'ആറ്റോമിക് പ്രവാഹത്തിൽ പാരാമീറ്റർ ഇല്ല: {{name}}',
});
