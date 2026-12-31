import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-KH */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} ត្រូវតែជាប្រភេទ Decimal128',
      not_in_range: '{{label}} លើសពីជួរតម្លៃដែលអនុញ្ញាត',
    },
    objectId: {
      must_be_objectId: '{{label}} ត្រូវតែជាប្រភេទ ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'វាល {{field}} មិនត្រូវបានគាំទ្រ',
    decimal_not_decimal128: '{{label}} មិនអាចបម្លែងទៅ Decimal128 ដោយគ្មានការបាត់បង់បានទេ',
  },
  invalid_model: 'ត្រូវបញ្ជូនម៉ូដែលដែលបង្កើតដោយ defineMongooseModel',
  plain_object_requires_model: 'វត្ថុធម្មតាត្រូវបញ្ជូនម៉ូដែល',
  record_already_exists: 'កំណត់ត្រាមានរួចហើយ',
  index: {
    help_summary: 'ធ្វើសមកាលកម្មសន្ទស្សន៍ MongoDB',
    load_models: 'ផ្ទុកឯកសារម៉ូដែល',
    diff: 'ពិនិត្យសន្ទស្សន៍ដែលត្រូវធ្វើសមកាលកម្ម',
    no_pending: 'គ្មានសន្ទស្សន៍ដែលត្រូវធ្វើសមកាលកម្ម',
    select_message: 'ជ្រើសសន្ទស្សន៍ដែលត្រូវធ្វើសមកាលកម្ម',
    select_hint: '↑↓ ផ្លាស់ទី · Space ជ្រើសមួយ/ច្រើន · a ជ្រើសទាំងអស់ · Enter ដាក់ស្នើ',
    confirm: 'ធ្វើសមកាលកម្មសន្ទស្សន៍ដែលបានជ្រើស {{count}} ឬ? ចុច y ដើម្បីបញ្ជាក់ n ដើម្បីបោះបង់',
    cancelled: 'បានបោះបង់ការធ្វើសមកាលកម្ម',
    nothing_selected: 'មិនបានជ្រើសសន្ទស្សន៍',
    add: 'បន្ថែម',
    drop: 'លុប',
    not_connected: 'MongoDB មិនទាន់ភ្ជាប់; សូមភ្ជាប់ជាមុន',
    not_tty: 'សូមដំណើរការពាក្យបញ្ជានេះក្នុងស្ថានីយអន្តរកម្ម',
    drop_task: 'លុបសន្ទស្សន៍ {{name}} របស់ {{model}}',
    create_task: 'បន្ថែមសន្ទស្សន៍ {{name}} របស់ {{model}}',
  },
});
