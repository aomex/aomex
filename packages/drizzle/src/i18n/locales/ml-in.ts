import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ml-IN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ക്ലയന്റിൽ transaction മെത്തേഡ് ഇല്ല',
  invalid_transaction_client: 'ട്രാൻസാക്ഷൻ കോൾബാക്കിന് അസാധുവായ ക്ലയന്റ് ലഭിച്ചു',
  nested_transaction_unsupported:
    'നിലവിലെ ട്രാൻസാക്ഷൻ ക്ലയന്റ് നെസ്റ്റഡ് ട്രാൻസാക്ഷനുകളെ പിന്തുണയ്ക്കുന്നില്ല',
  root_only_inside_transaction:
    'ട്രാൻസാക്ഷൻ നടക്കുമ്പോൾ {{method}} വിളിക്കാൻ കഴിയില്ല; ഈ വിളി ട്രാൻസാക്ഷന് പുറത്തുള്ള ക്ലയന്റിലേക്ക് പോകില്ല',
  invalid_transaction_input:
    'ഇതിനകം തുറന്ന ട്രാൻസാക്ഷനിൽ ട്രാൻസാക്ഷൻ ആർഗ്യുമെന്റ് ഒരു കോൾബാക്ക് ഫംഗ്ഷനായിരിക്കണം',
  missing_member: '{{method}} കണ്ടെത്താനായില്ല',
  record_already_exists: 'റെക്കോർഡ് ഇതിനകം നിലവിലുണ്ട്',
  invalid_table: 'Drizzle പട്ടിക ഒബ്ജക്റ്റ് കൈമാറണം',
  invalid_output_entity: 'Drizzle പട്ടികയോ കാഴ്ചയോ കൈമാറണം',
  invalid_enum: 'Drizzle എണ്ണം കൈമാറണം',
  invalid_column_value: 'കോളം മൂല്യം അസാധുവാണ്',
});
