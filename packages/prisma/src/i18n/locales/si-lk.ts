import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-LK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ක්ලයන්ට්වල $transaction ක්‍රමය නොමැත',
  invalid_transaction_client: 'ගනුදෙනු ආපසු ඇමතුමට වලංගු නොවන ක්ලයන්ට් එකක් ලැබුණි',
  nested_transaction_unsupported: 'වත්මන් ගනුදෙනු ක්ලයන්ට් එක කැදලි ගනුදෙනු සඳහා සහය නොදක්වයි',
  nested_transaction_array:
    'දැනටමත් විවෘත ගනුදෙනුවක් තුළ අරා ආකාරය භාවිත කළ නොහැක, ආපසු ඇමතුමක් භාවිත කරන්න',
  root_only_inside_transaction:
    'ගනුදෙනුවක් සිදු වන අතරතුර {{method}} ඇමතිය නොහැක; මෙම ඇමතුම ගනුදෙනුවෙන් පිටත ක්ලයන්ට් එක වෙත නොයයි',
  invalid_transaction_input: 'දැනටමත් විවෘත ගනුදෙනුවක් තුළ ගනුදෙනු තර්කය ආපසු ඇමතුම් ශ්‍රිතයක් විය යුතුය',
  invalid_extends_result: '$extends ක්ලයන්ට් වස්තුවක් ආපසු දිය යුතුය',
  missing_member: '{{method}} සොයාගත නොහැක',
  record_already_exists: 'වාර්තාව දැනටමත් පවතී',
});
