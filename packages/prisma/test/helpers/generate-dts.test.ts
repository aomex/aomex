import { expect, test } from 'vitest';
import { generateDTS } from './generate-dts';
import { generateJS } from './generate-js';

test('generateJS 去掉类型并保留运行时代码', async () => {
  const js = await generateJS('export const answer: number = 42;\n');
  expect(js).toContain('export const answer = 42');
  expect(js).not.toContain(': number');
});

test('generateDTS 能从合法源码生成声明', async () => {
  const dts = await generateDTS(`
    import { rule, schema, type ValidatorSchema } from '@aomex/common';
    const columns = { id: rule.int() };
    export const row = schema(columns) as ValidatorSchema<typeof columns>;
  `);
  expect(dts).toContain('export declare const row:');
  expect(dts).toContain('IntValidator');
  expect(dts).not.toMatch(/export declare const row:\s*any/);
});

test('generateDTS 在类型错误时抛出诊断', async () => {
  await expect(
    generateDTS(`
      const value: string = 1;
      export { value };
    `),
  ).rejects.toThrow(/generateDTS failed:/);
});
