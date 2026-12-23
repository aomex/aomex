import { execFile } from 'node:child_process';
import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, expect, test } from 'vitest';

const execFileAsync = promisify(execFile);

const pkgRoot = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(pkgRoot, 'node_modules/.tmp-i18n-build');

afterEach(async () => {
  await rm(outDir, { recursive: true, force: true });
});

test('tsdown 把语言包编译到 dist/locales', async () => {
  await execFileAsync(
    'pnpm',
    ['exec', 'tsdown', '--out-dir', outDir, '--sourcemap', 'true'],
    { cwd: pkgRoot },
  );

  const localeEntries = await readdir(join(outDir, 'locales'));
  const localeFiles = localeEntries.filter((file) => file.endsWith('.js'));
  expect(localeFiles.length).toBeGreaterThan(60);
  expect(localeFiles).toContain('ja-jp.js');
  expect(localeFiles).toContain('en-us.js');
  expect(localeFiles).toContain('zh-cn.js');
  expect(localeFiles).toContain('zh-tw.js');
  expect(localeEntries.some((file) => file.endsWith('.map'))).toBe(false);
  expect(await readdir(outDir)).toContain('index.js.map');

  const indexJs = await readFile(join(outDir, 'index.js'), 'utf8');
  expect(indexJs).toContain('./locales/${file}.js');

  const dtsFiles = (await readdir(outDir, { recursive: true })).filter((file) =>
    String(file).endsWith('.d.ts'),
  );
  expect(dtsFiles).toEqual(['index.d.ts']);

  const ja = (await import(pathToFileURL(join(outDir, 'locales/ja-jp.js')).href)) as {
    default: { invalid_duration: string };
  };
  expect(ja.default.invalid_duration).toContain('{{value}}');

  const { loadI18nLocale } = await import('../src/load-i18n-locale');
  const nested = await loadI18nLocale<{ invalid_duration: string }>(
    pathToFileURL(join(outDir, 'strategies/auth-session-strategy.js')),
    'ja-jp',
  );
  expect(nested.default.invalid_duration).toContain('{{value}}');

  const en = (await import(pathToFileURL(join(outDir, 'locales/en-us.js')).href)) as {
    en: { invalid_duration: string };
  };
  expect(en.en.invalid_duration).toBe('Invalid duration: {{value}}');
});
