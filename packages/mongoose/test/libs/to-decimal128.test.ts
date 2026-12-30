import { Decimal } from '@aomex/common';
import { mongo } from 'mongoose';
import { describe, expect, test, vi } from 'vitest';
import { i18n } from '../../src/i18n';
import { toDecimal128 } from '../../src/libs/to-decimal128';

describe('toDecimal128', () => {
  test('可精确表示的值转成 Decimal128', () => {
    expect(toDecimal128(new Decimal('1.25')).toString()).toBe('1.25');
  });

  test('超出范围时拒绝', () => {
    expect(() => toDecimal128(new Decimal('1e6145'))).toThrow(
      i18n.t('mongoose.decimal_not_decimal128', { label: '' }),
    );
  });

  test('转换结果与原值不等时拒绝', () => {
    const spy = vi
      .spyOn(mongo.Decimal128, 'fromString')
      .mockReturnValue(mongo.Decimal128.fromString('2'));
    expect(() => toDecimal128(new Decimal('1'))).toThrow(
      i18n.t('mongoose.decimal_not_decimal128', { label: '' }),
    );
    spy.mockRestore();
  });
});
