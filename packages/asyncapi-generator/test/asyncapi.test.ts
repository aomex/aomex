import { afterEach, expect, test } from 'vitest';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { TestConsoleApp } from '../../console/src/testing';
import { asyncapi } from '../src/console';

const tempFiles: string[] = [];

afterEach(() => {
  for (const file of tempFiles.splice(0)) {
    try {
      rmSync(file);
    } catch {}
  }
});

test('默认指令名为 asyncapi', () => {
  const md = asyncapi({ channels: [], docs: { asyncapi: '3.1.0' } });
  expect(md).toBeTruthy();
});

test('执行指令', async () => {
  const file = join(tmpdir(), `${Math.random()}${Date.now()}asyncapi.json`);
  tempFiles.push(file);

  const app = new TestConsoleApp({
    mount: [
      asyncapi({
        channels: [],
        saveToFile: file,
        docs: {
          asyncapi: '3.1.0',
          info: { title: 'ws-demo', version: '1.2.3' },
        },
      }),
    ],
  });

  const code = await app.run('asyncapi');
  expect(code).toBe(0);
  expect(JSON.parse(readFileSync(file, 'utf8'))).toMatchObject({
    asyncapi: '3.1.0',
    info: { title: 'ws-demo', version: '1.2.3' },
  });
});
