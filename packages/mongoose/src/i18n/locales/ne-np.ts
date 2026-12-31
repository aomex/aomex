import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ne-NP */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} दशमलव128 प्रकारको हुनुपर्छ',
      not_in_range: '{{label}} ले अनुमति दिइएको मान दायरा नाघ्यो',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId प्रकारको हुनुपर्छ',
    },
  },
  mongoose: {
    unsupported_field: 'फिल्ड {{field}} समर्थित छैन',
    decimal_not_decimal128: '{{label}} लाई नोक्सानी बिना Decimal128 मा रूपान्तरण गर्न सकिँदैन',
  },
  invalid_model: 'defineMongooseModel बाट बनाइएको मोडेल पठाउनुपर्छ',
  plain_object_requires_model: 'साधारण वस्तुका लागि मोडेल पठाउनुपर्छ',
  record_already_exists: 'रेकर्ड पहिले नै अवस्थित छ',
  index: {
    help_summary: 'MongoDB इन्डेक्स सिंक गर्नुहोस्',
    load_models: 'मोडेल फाइलहरू लोड गर्नुहोस्',
    diff: 'सिंक गर्नुपर्ने इन्डेक्स जाँच्नुहोस्',
    no_pending: 'सिंक गर्नुपर्ने इन्डेक्स छैन',
    select_message: 'सिंक गर्ने इन्डेक्स छान्नुहोस्',
    select_hint: '↑↓ सार्नुहोस् · Space एक/धेरै छनोट · a सबै छान्नुहोस् · Enter पेश गर्नुहोस्',
    confirm: 'छानिएका {{count}} इन्डेक्स सिंक गर्ने? पुष्टि गर्न y, रद्द गर्न n थिच्नुहोस्',
    cancelled: 'सिंक रद्द गरियो',
    nothing_selected: 'कुनै इन्डेक्स छानिएको छैन',
    add: 'थप्नुहोस्',
    drop: 'हटाउनुहोस्',
    not_connected: 'MongoDB जडान भएको छैन; पहिले जडान गर्नुहोस्',
    not_tty: 'यो आदेश अन्तरक्रियात्मक टर्मिनलमा चलाउनुहोस्',
    drop_task: '{{model}} को इन्डेक्स {{name}} हटाउनुहोस्',
    create_task: '{{model}} को इन्डेक्स {{name}} थप्नुहोस्',
  },
});
