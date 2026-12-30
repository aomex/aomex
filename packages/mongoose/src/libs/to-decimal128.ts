import { Decimal } from '@aomex/common';
import { mongo } from 'mongoose';
import { i18n } from '../i18n';

/**
 * 把 `decimal.js` 的值无损收成 `Decimal128`。
 * 超出范围或无法精确表示时抛错，避免静默丢精度。
 */
export const toDecimal128 = (value: Decimal, label = ''): mongo.Decimal128 => {
  try {
    const next = mongo.Decimal128.fromString(value.toString());
    if (!new Decimal(next.toString()).eq(value)) {
      throw new Error(i18n.t('mongoose.decimal_not_decimal128', { label }));
    }
    return next;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === i18n.t('mongoose.decimal_not_decimal128', { label })
    ) {
      throw error;
    }
    throw new Error(i18n.t('mongoose.decimal_not_decimal128', { label }));
  }
};
