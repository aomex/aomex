import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ta-IN */
export default I18n.satisfies(zh).define({
  wrong_type: 'மதிப்பு தவறான வகையைச் சேர்ந்தது',
  not_integer: 'மதிப்பு ஒரு முழு எண் அல்ல',
  single_flight_no_result: 'singleFlight பகிரப்பட்ட முடிவைப் பெறவில்லை',
  atomic_keys_mismatch:
    'அணு ஸ்கிரிப்ட் அறிவித்த விசை எண்ணிக்கை கொடுக்கப்பட்ட எண்ணிக்கையுடன் பொருந்தவில்லை, அறிவித்தது {{expected}}, உண்மை {{actual}}',
  atomic_key_not_allowed:
    'அணு ஸ்கிரிப்ட் அறிவிக்கப்படாத விசையை அணுகுவதைத் தடைசெய்கிறது: {{key}}',
  atomic_num_keys_invalid:
    'அணு ஸ்கிரிப்ட்டின் numKeys எதிர்மறை அல்லாத முழு எண்ணாக இருக்க வேண்டும், பெற்றது: {{numKeys}}',
  atomic_result_invalid: 'அணு ஸ்கிரிப்ட் ஒரு சரத்தைத் திருப்ப வேண்டும்',
  atomic_flow_empty_steps: 'அணு ஓட்டத்தின் steps காலியாக இருக்கக்கூடாது',
  atomic_flow_bad_key: 'அணு ஓட்டத்தின் KEYS குறியீடு தவறானது: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'அணு ஓட்டத்தின் ARGV குறியீடு தவறானது: {{argv}}',
  atomic_flow_bad_ref: 'அணு ஓட்டத்தின் ref பெயர் தவறானது: {{ref}}',
  atomic_flow_missing_ref: 'அணு ஓட்டம் மதிப்பு அளிக்கப்படாத ref ஐப் பயன்படுத்தியது: {{ref}}',
  atomic_flow_no_return: 'அணு ஓட்டம் return ஐ இயக்கவில்லை',
  atomic_flow_bad_number:
    'அணு ஓட்டம் முடிவுள்ள எண்ணாகப் பயன்படுத்த முடியாத மதிப்பைச் சந்தித்தது: {{value}}',
  atomic_flow_bad_px:
    'அணு ஓட்டத்தின் காலாவதி நேர்மறை முழு எண் மில்லிவினாடிகளாக இருக்க வேண்டும், பெற்றது: {{px}}',
  atomic_flow_bad_rank:
    'அணு ஓட்டத்தின் வரிசைப்படுத்தப்பட்ட தொகுப்பு குறியீடு முழு எண்ணாக இருக்க வேண்டும், பெற்றது: {{rank}}',
  atomic_flow_empty_cond: 'அணு ஓட்டத்தின் and/or நிபந்தனை காலியாக இருக்கக்கூடாது',
  atomic_flow_duplicate_key: 'அணு ஓட்டத்தின் விசைப் பெயர் மீண்டும் உள்ளது: {{name}}',
  atomic_flow_unknown_key: 'அணு ஓட்டம் அறிவிக்கப்படாத விசைப் பெயரைப் பயன்படுத்தியது: {{name}}',
  atomic_flow_empty_key_name: 'அணு ஓட்டத்தின் விசைப் பெயர் காலியாக இருக்கக்கூடாது',
  atomic_key_missing: 'அணு ஓட்டத்தில் விசை இல்லை: {{name}}',
  atomic_flow_duplicate_argv: 'அணு ஓட்டத்தின் அளவுருப் பெயர் மீண்டும் உள்ளது: {{name}}',
  atomic_flow_unknown_argv: 'அணு ஓட்டம் அறிவிக்கப்படாத அளவுருப் பெயரைப் பயன்படுத்தியது: {{name}}',
  atomic_flow_empty_argv_name: 'அணு ஓட்டத்தின் அளவுருப் பெயர் காலியாக இருக்கக்கூடாது',
  atomic_argv_missing: 'அணு ஓட்டத்தில் அளவுரு இல்லை: {{name}}',
});
