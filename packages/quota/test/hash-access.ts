import { defineAtomicFlow, type CacheKey, type Caching } from '@aomex/cache';

const readField = defineAtomicFlow({
  keys: ['slot'],
  argv: ['field'],
  steps: (step) => [
    step.hGet('slot', step.argv('field'), 'value'),
    step.return({ value: step.ref('value') }),
  ],
});

const writeField = defineAtomicFlow({
  keys: ['slot'],
  argv: ['field', 'value'],
  steps: (step) => [
    step.hSet('slot', step.argv('field'), step.argv('value')),
    step.return('1'),
  ],
});

const writeFieldTtl = defineAtomicFlow({
  keys: ['slot'],
  argv: ['field', 'value', 'px'],
  steps: (step) => [
    step.hSet('slot', step.argv('field'), step.argv('value')),
    step.pexpire('slot', step.num(step.argv('px'))),
    step.return('1'),
  ],
});

/** 读哈希字段。纯数字字符串还原成数字，方便和原来的计数断言对齐 */
export async function readHashField(
  cache: Caching,
  key: CacheKey,
  field: string,
): Promise<number | string | null> {
  const raw = await cache.atomic(readField, { slot: key }, { field });
  const parsed = JSON.parse(raw) as { value: string | null };
  if (parsed.value === null) return null;
  if (/^-?(?:\d+|\d+\.\d+)$/.test(parsed.value)) return Number(parsed.value);
  return parsed.value;
}

export async function writeHashField(
  cache: Caching,
  key: CacheKey,
  field: string,
  value: string,
  px?: number,
): Promise<void> {
  if (px === undefined) {
    await cache.atomic(writeField, { slot: key }, { field, value });
    return;
  }
  await cache.atomic(writeFieldTtl, { slot: key }, { field, value, px });
}
