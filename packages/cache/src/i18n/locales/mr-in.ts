import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-IN */
export default I18n.satisfies(zh).define({
  wrong_type: 'मूल्य चुकीचे आहे',
  not_integer: 'मूल्य पूर्णांक नाही',
  single_flight_no_result: 'singleFlight ला सामायिक निकाल मिळाला नाही',
  atomic_keys_mismatch:
    'अणु स्क्रिप्टने घोषित केलेली की संख्या दिलेल्या संख्येशी जुळत नाही, घोषित {{expected}}, प्रत्यक्ष {{actual}}',
  atomic_key_not_allowed: 'अणु स्क्रिप्ट अघोषित कीवर प्रवेश प्रतिबंधित करते: {{key}}',
  atomic_num_keys_invalid:
    'अणु स्क्रिप्टचे numKeys ऋण नसलेला पूर्णांक असणे आवश्यक आहे, मिळाले: {{numKeys}}',
  atomic_result_invalid: 'अणु स्क्रिप्टने स्ट्रिंग परत करणे आवश्यक आहे',
  atomic_flow_empty_steps: 'अणु प्रवाहाचे steps रिकामे असू शकत नाही',
  atomic_flow_bad_key: 'अणु प्रवाहाचा KEYS निर्देशांक अवैध आहे: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'अणु प्रवाहाचा ARGV निर्देशांक अवैध आहे: {{argv}}',
  atomic_flow_bad_ref: 'अणु प्रवाहाचे ref नाव अवैध आहे: {{ref}}',
  atomic_flow_missing_ref: 'अणु प्रवाहाने मूल्य न दिलेला ref वापरला: {{ref}}',
  atomic_flow_no_return: 'अणु प्रवाहाने return चालवले नाही',
  atomic_flow_bad_number:
    'अणु प्रवाहाला सीमित संख्या म्हणून वापरता येणार नाही असे मूल्य मिळाले: {{value}}',
  atomic_flow_bad_px:
    'अणु प्रवाहाची कालबाह्यता धन पूर्णांक मिलिसेकंद असणे आवश्यक आहे, मिळाले: {{px}}',
  atomic_flow_bad_rank:
    'अणु प्रवाहाचा क्रमबद्ध संच निर्देशांक पूर्णांक असणे आवश्यक आहे, मिळाले: {{rank}}',
  atomic_flow_empty_cond: 'अणु प्रवाहाची and/or अट रिकामी असू शकत नाही',
  atomic_flow_duplicate_key: 'अणु प्रवाहाचे की नाव पुनरावृत्तीचे आहे: {{name}}',
  atomic_flow_unknown_key: 'अणु प्रवाहाने अघोषित की नाव वापरले: {{name}}',
  atomic_flow_empty_key_name: 'अणु प्रवाहाचे की नाव रिकामे असू शकत नाही',
  atomic_key_missing: 'अणु प्रवाहात की नाही: {{name}}',
  atomic_flow_duplicate_argv: 'अणु प्रवाहाचे पॅरामीटर नाव पुनरावृत्तीचे आहे: {{name}}',
  atomic_flow_unknown_argv: 'अणु प्रवाहाने अघोषित पॅरामीटर नाव वापरले: {{name}}',
  atomic_flow_empty_argv_name: 'अणु प्रवाहाचे पॅरामीटर नाव रिकामे असू शकत नाही',
  atomic_argv_missing: 'अणु प्रवाहात पॅरामीटर नाही: {{name}}',
});
