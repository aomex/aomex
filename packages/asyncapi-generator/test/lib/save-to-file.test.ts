import { join } from 'node:path';
import { readFile, rm } from 'node:fs/promises';
import { afterEach, expect, test } from 'vitest';
import { initializeDocument, saveToFile } from '../../src';

const jsonPath = join(import.meta.dirname, 'out.asyncapi.json');
const noExtPath = join(import.meta.dirname, 'out.asyncapi');
const yamlPath = join(import.meta.dirname, 'out.asyncapi.yaml');
const defaultPath = join(process.cwd(), 'asyncapi.json');

afterEach(async () => {
  await rm(jsonPath, { force: true });
  await rm(`${noExtPath}.json`, { force: true });
  await rm(`${yamlPath}.json`, { force: true });
  await rm(defaultPath, { force: true });
});

test('默认保存为 json', async () => {
  const document = await initializeDocument({
    asyncapi: '3.1.0',
    info: { title: 't', version: '1.0.0' },
  });
  const json = await saveToFile(document);
  expect(json.dest).toBe(defaultPath);
  expect(JSON.parse(await readFile(defaultPath, 'utf8')).info.title).toBe('t');
});

test('保存 json', async () => {
  const document = await initializeDocument({
    asyncapi: '3.1.0',
    info: { title: 't', version: '1.0.0' },
  });
  const json = await saveToFile(document, jsonPath);
  expect(json.dest).toBe(jsonPath);
  expect(JSON.parse(await readFile(jsonPath, 'utf8')).info.title).toBe('t');
});

test('不以 .json 结尾则自动补后缀', async () => {
  const document = await initializeDocument({
    asyncapi: '3.1.0',
    info: { title: 't', version: '1.0.0' },
  });
  const noExt = await saveToFile(document, noExtPath);
  expect(noExt.dest).toBe(`${noExtPath}.json`);
  expect(JSON.parse(await readFile(noExt.dest, 'utf8')).info.title).toBe('t');

  const yaml = await saveToFile(document, yamlPath);
  expect(yaml.dest).toBe(`${yamlPath}.json`);
});
