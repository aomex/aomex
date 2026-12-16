import { expect, test } from 'vitest';
import { defineAtomicFlow } from '@aomex/cache';
import { compileFlowLua } from '../src/compile-flow-lua';

test('返回对象含 num 时编码全部字段，单独的 num 表达式仍做数值转换', () => {
  const asObject = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [
      step.hGet('slot', 'num', 'num'),
      step.return({ num: step.ref('num'), keep: true }),
    ],
  });
  const objectLua = compileFlowLua(asObject);
  expect(objectLua).toContain("['num']=flow_json(num)");
  expect(objectLua).toContain("['keep']=flow_json(true)");

  const asNumber = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [step.hGet('slot', 'n', 'n'), step.return(step.num(step.ref('n')))],
  });
  expect(compileFlowLua(asNumber)).toContain('flow_num(n)');
});

test('辅助函数只按调用和依赖载入，字符串里的同名文本不算', () => {
  const onlyReturn = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [step.return('ok')],
  });
  const onlyReturnLua = compileFlowLua(onlyReturn);
  expect(onlyReturnLua).toContain('function flow_call');
  expect(onlyReturnLua).toContain("return 'ok'");
  for (const name of [
    'flow_is_num',
    'flow_str',
    'flow_fail',
    'flow_num',
    'flow_eq',
    'flow_px',
    'flow_rank',
    'flow_stored_eq',
    'flow_json',
    'flow_ok',
    'flow_get',
    'flow_argv',
    'flow_int',
  ]) {
    expect(onlyReturnLua).not.toContain(`function ${name}`);
  }

  const decoy = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [step.set('slot', "a'flow_rank"), step.return('ok')],
  });
  const decoyLua = compileFlowLua(decoy);
  expect(decoyLua).toContain('function flow_str');
  expect(decoyLua).not.toContain('function flow_rank');
  expect(decoyLua).not.toContain('function flow_json');

  const rank = defineAtomicFlow({
    keys: ['bucket'],
    steps: (step) => [step.zRange('bucket', 0, -1, 'm'), step.return('ok')],
  });
  const rankLua = compileFlowLua(rank);
  expect(rankLua).toContain('function flow_rank');
  expect(rankLua).toContain('function flow_num');
  expect(rankLua).not.toContain('function flow_px');

  const ttl = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [step.pexpire('slot', 1000), step.return('ok')],
  });
  const ttlLua = compileFlowLua(ttl);
  expect(ttlLua).toContain('function flow_px');
  expect(ttlLua).not.toContain('function flow_rank');

  expect(
    compileFlowLua(
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.return(0)],
      }),
    ),
  ).toContain("return '0'");
});
