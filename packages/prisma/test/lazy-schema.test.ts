import { getDMMF, getSchemaWithPath } from '@prisma/internals';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from 'vitest';
import { transform } from '../src/lib/transform';
import { generateJS } from './helpers/generate-js';

const fixtures = path.join(import.meta.dirname, 'fixtures');

const loadGenerated = async (provider: string) => {
  const schemaPath = path.join(fixtures, `${provider}.prisma`);
  const schema = await getSchemaWithPath({
    schemaPath: { cliProvidedPath: schemaPath },
  });
  const dmmf = await getDMMF({ datamodel: schema.schemas });
  const tsContent = await transform(dmmf);
  const js = await generateJS(tsContent);
  const dir = path.join(fixtures, `temp.lazy.${provider}`);
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'index.js');
  writeFileSync(file, js);
  try {
    return await import(pathToFileURL(file).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test('prismaInput/prismaOutput 用 getter 懒加载，二次访问返回同一缓存实例', async () => {
  const generated = await loadGenerated('table-name');

  const inputDesc = Object.getOwnPropertyDescriptor(generated.prismaInput, 'lowercase');
  const outputDesc = Object.getOwnPropertyDescriptor(generated.prismaOutput, 'lowercase');
  expect(inputDesc?.get).toBeTypeOf('function');
  expect(outputDesc?.get).toBeTypeOf('function');
  expect(inputDesc?.enumerable).toBe(true);
  expect(outputDesc?.enumerable).toBe(true);

  const inputA = generated.prismaInput.lowercase;
  const inputB = generated.prismaInput.lowercase;
  const outputA = generated.prismaOutput.lowercase;
  const outputB = generated.prismaOutput.lowercase;

  expect(inputA).toBe(inputB);
  expect(outputA).toBe(outputB);
  expect(inputA).not.toBe(outputA);

  // 访问后仍保持 getter，缓存落在工厂函数内
  expect(Object.getOwnPropertyDescriptor(generated.prismaInput, 'lowercase')?.get).toBe(
    inputDesc?.get,
  );
}, 300_000);

test('含复合类型的 model 懒加载后 schema 仍可创建', async () => {
  const generated = await loadGenerated('mongodb');
  const userInput = generated.prismaInput.user;
  const userOutput = generated.prismaOutput.user;
  expect(userInput).toBe(generated.prismaInput.user);
  expect(userOutput).toBe(generated.prismaOutput.user);
  expect(userInput['rules'].custom).toBeDefined();
  expect(userOutput['rules'].custom).toBeDefined();
}, 300_000);
