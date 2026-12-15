import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-LK */
export default I18n.satisfies(zh).define({
  wrong_type: 'අගය වැරදි වර්ගයකි',
  not_integer: 'අගය පූර්ණ සංඛ්‍යාවක් නොවේ',
  single_flight_no_result: 'singleFlight හවුල් ප්‍රතිඵලයක් ලබා ගත්තේ නැත',
  atomic_keys_mismatch:
    'පරමාණුක ස්ක්‍රිප්ටය ප්‍රකාශ කළ යතුරු ගණන ලබා දුන් ගණනට නොගැලපේ, ප්‍රකාශිත {{expected}}, සැබෑ {{actual}}',
  atomic_key_not_allowed: 'පරමාණුක ස්ක්‍රිප්ටය ප්‍රකාශ නොකළ යතුරකට ප්‍රවේශය තහනම් කරයි: {{key}}',
  atomic_num_keys_invalid:
    'පරමාණුක ස්ක්‍රිප්ටයේ numKeys ඍණ නොවන පූර්ණ සංඛ්‍යාවක් විය යුතුය, ලැබුණේ: {{numKeys}}',
  atomic_result_invalid: 'පරමාණුක ස්ක්‍රිප්ටය තන්තුවක් ආපසු දිය යුතුය',
  atomic_flow_empty_steps: 'පරමාණුක ප්‍රවාහයේ steps හිස් විය නොහැක',
  atomic_flow_bad_key:
    'පරමාණුක ප්‍රවාහයේ KEYS දර්ශකය වලංගු නොවේ: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'පරමාණුක ප්‍රවාහයේ ARGV දර්ශකය වලංගු නොවේ: {{argv}}',
  atomic_flow_bad_ref: 'පරමාණුක ප්‍රවාහයේ ref නම වලංගු නොවේ: {{ref}}',
  atomic_flow_missing_ref: 'පරමාණුක ප්‍රවාහය අගය නියම නොකළ ref භාවිත කළේය: {{ref}}',
  atomic_flow_no_return: 'පරමාණුක ප්‍රවාහය return ක්‍රියාත්මක කළේ නැත',
  atomic_flow_bad_number:
    'පරමාණුක ප්‍රවාහය පරිමිත සංඛ්‍යාවක් ලෙස භාවිත කළ නොහැකි අගයක් හමු විය: {{value}}',
  atomic_flow_bad_px:
    'පරමාණුක ප්‍රවාහයේ කල් ඉකුත් වීම ධන පූර්ණ මිලිතත්පර ගණනක් විය යුතුය, ලැබුණේ: {{px}}',
  atomic_flow_bad_rank:
    'පරමාණුක ප්‍රවාහයේ අනුපිළිවෙල සමූහ දර්ශකය පූර්ණ සංඛ්‍යාවක් විය යුතුය, ලැබුණේ: {{rank}}',
  atomic_flow_empty_cond: 'පරමාණුක ප්‍රවාහයේ and/or කොන්දේසිය හිස් විය නොහැක',
  atomic_flow_duplicate_key: 'පරමාණුක ප්‍රවාහයේ යතුරු නම නැවත ඇත: {{name}}',
  atomic_flow_unknown_key: 'පරමාණුක ප්‍රවාහය ප්‍රකාශ නොකළ යතුරු නමක් භාවිත කළේය: {{name}}',
  atomic_flow_empty_key_name: 'පරමාණුක ප්‍රවාහයේ යතුරු නම හිස් විය නොහැක',
  atomic_key_missing: 'පරමාණුක ප්‍රවාහයේ යතුර නැත: {{name}}',
  atomic_flow_duplicate_argv: 'පරමාණුක ප්‍රවාහයේ පරාමිති නම නැවත ඇත: {{name}}',
  atomic_flow_unknown_argv: 'පරමාණුක ප්‍රවාහය ප්‍රකාශ නොකළ පරාමිති නමක් භාවිත කළේය: {{name}}',
  atomic_flow_empty_argv_name: 'පරමාණුක ප්‍රවාහයේ පරාමිති නම හිස් විය නොහැක',
  atomic_argv_missing: 'පරමාණුක ප්‍රවාහයේ පරාමිතිය නැත: {{name}}',
});
