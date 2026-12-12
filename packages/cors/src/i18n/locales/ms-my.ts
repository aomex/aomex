import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  credentials_without_origin:
    'apabila credentials ialah true, sumber yang dibenarkan mesti dikonfigurasikan secara eksplisit (origin: origin konkrit / senarai putih / fungsi, atau allowLocalhost: true); pantulan lalai tidak dibenarkan',
  credentials_with_wildcard_origin:
    'apabila credentials ialah true, origin tidak boleh "*": pelayar menolak gabungan ini; gunakan origin konkrit, senarai putih, atau fungsi yang mengembalikan origin konkrit',
});
