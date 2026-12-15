import { describe, expect, test } from 'vitest';
import { translateAtomicEngineError } from '../../src/atomic/engine-error';

describe('translateAtomicEngineError', () => {
  test('脚本前缀错误翻成与本地适配器相同的文案', () => {
    expect(
      translateAtomicEngineError('ERR user_script:8: aomex:atomic_flow_bad_px:1.5')
        ?.message,
    ).toMatch(/1\.5/);
    expect(
      translateAtomicEngineError('ERR user_script:8: aomex:atomic_flow_bad_px:1.5')
        ?.message,
    ).toMatch(/整数|integer/i);
    expect(
      translateAtomicEngineError('aomex:atomic_flow_bad_rank:-1.5')?.message,
    ).toMatch(/-1\.5/);
    expect(
      translateAtomicEngineError('aomex:atomic_flow_bad_number:abc')?.message,
    ).toMatch(/abc/);
    expect(
      translateAtomicEngineError('aomex:atomic_flow_bad_number:abc')?.message,
    ).toMatch(/数字|number/i);
  });

  test('Redis 原生命令错误翻成同一文案', () => {
    expect(
      translateAtomicEngineError(
        'WRONGTYPE Operation against a key holding the wrong kind of value',
      )?.message,
    ).toMatch(/类型|type/i);
    expect(
      translateAtomicEngineError('ERR value is not an integer or out of range')?.message,
    ).toMatch(/整数|integer/i);
    expect(
      translateAtomicEngineError('ERR increment or decrement would overflow')?.message,
    ).toMatch(/整数|integer/i);
  });

  test('无关错误保持原样', () => {
    expect(translateAtomicEngineError('NOSCRIPT No matching script')).toBeUndefined();
    expect(translateAtomicEngineError('ERR syntax error')).toBeUndefined();
  });
});
