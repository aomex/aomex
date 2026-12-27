import { afterEach, expect, test } from 'vitest';
import type { OpenAPI } from '@aomex/common';
import { basename, join } from 'path';
import { tmpdir } from 'os';
import { readFileSync, rmSync, statSync } from 'fs';
import { Mode } from 'stat-mode';
import { saveToFile } from '../../src';

const document: OpenAPI.Document = {
  info: { title: 'foo', version: '' },
  paths: {},
  tags: [],
  openapi: '3.2.1',
};

afterEach(async () => {
  try {
    rmSync('openapi.json');
  } catch {}
});

test('默认保存为JSON', async () => {
  const result = await saveToFile(document);

  expect(result.size).toBe('76B');
  expect(readFileSync(result.dest, 'utf8')).toMatchInlineSnapshot(
    `"{"info":{"title":"foo","version":""},"paths":{},"tags":[],"openapi":"3.2.1"}"`,
  );
});

test('指定文件名', async () => {
  const name = Math.random() + 'openapi.json';
  const result = await saveToFile(document, join(tmpdir(), name));
  expect(basename(result.dest)).toBe(name);
});

test('已是 .json 后缀则保持不变', async () => {
  const dest = join(tmpdir(), Math.random() + 'openapi.JSON');
  const result = await saveToFile(document, dest);
  expect(result.dest).toBe(dest);
  rmSync(dest);
});

test('不以 .json 结尾则自动补后缀', async () => {
  const base = join(tmpdir(), Math.random() + 'openapi');
  const yamlName = `${base}.yaml`;
  const ymlName = `${base}.yml`;

  const noExt = await saveToFile(document, base);
  expect(noExt.dest).toBe(`${base}.json`);
  expect(JSON.parse(readFileSync(noExt.dest, 'utf8')).info.title).toBe('foo');
  rmSync(noExt.dest);

  const yaml = await saveToFile(document, yamlName);
  expect(yaml.dest).toBe(`${yamlName}.json`);
  rmSync(yaml.dest);

  const yml = await saveToFile(document, ymlName);
  expect(yml.dest).toBe(`${ymlName}.json`);
  rmSync(yml.dest);
});

test('可以指定权限', async () => {
  const result = await saveToFile(
    document,
    join(tmpdir(), 'openapi-mode', Math.random() + 'openapi.json'),
    0o444,
  );
  expect(new Mode(statSync(result.dest)).toString()).toBe('-r--r--r--');
});
