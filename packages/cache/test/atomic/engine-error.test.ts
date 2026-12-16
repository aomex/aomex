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
    expect(
      translateAtomicEngineError('ERR user_script:8: aomex:not_integer:01')?.message,
    ).toMatch(/整数|integer/i);
    expect(
      translateAtomicEngineError('aomex:not_integer:9007199254740993')?.message,
    ).not.toMatch(/9007199254740993/);
    expect(translateAtomicEngineError('aomex:atomic_flow_bad_argv:2')?.message).toMatch(
      /ARGV|下标|index/i,
    );
    expect(translateAtomicEngineError('aomex:atomic_flow_bad_argv:2')?.message).toContain(
      '2',
    );
    expect(translateAtomicEngineError('aomex:atomic_flow_no_return:')?.message).toMatch(
      /return/,
    );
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
