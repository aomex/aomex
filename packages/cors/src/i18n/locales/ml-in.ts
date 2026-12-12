import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ml-IN */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'credentials true ആയിരിക്കുമ്പോൾ അനുവദനീയമായ ഉറവിടം വ്യക്തമായി ക്രമീകരിക്കണം (origin: നിർദ്ദിഷ്ട origin / വൈറ്റ്‌ലിസ്റ്റ് / ഫംഗ്ഷൻ, അല്ലെങ്കിൽ allowLocalhost: true); ഡിഫോൾട്ട് പ്രതിഫലനം അനുവദനീയമല്ല',
  credentials_with_wildcard_origin:
    'credentials true ആയിരിക്കുമ്പോൾ origin "*" ആകരുത്: ബ്രൗസറുകൾ ഈ കോമ്പിനേഷൻ സ്വീകരിക്കില്ല; നിർദ്ദിഷ്ട origin, അനുമതി പട്ടിക, അല്ലെങ്കിൽ നിർദ്ദിഷ്ട origin തിരികെ നൽകുന്ന ഫംഗ്ഷൻ ഉപയോഗിക്കുക',
});
