import { expect, test } from 'vitest';
import { createEnvReader } from '../src';

const KEY = 'AOMEX_TEST_ENV_VAR';
const empty = {} as Record<string, string | undefined>;

test('必填：读取已设置的变量', () => {
  const env = createEnvReader({ [KEY]: 'hello' });
  expect(env(KEY)).toBe('hello');
  expect(env(KEY, 'required')).toBe('hello');
});

test('必填：未设置时抛错', () => {
  const env = createEnvReader(empty);
  expect(() => env(KEY)).toThrowErrorMatchingInlineSnapshot(
    `[Error: 缺少环境变量：AOMEX_TEST_ENV_VAR]`,
  );
  expect(() => env(KEY, 'required')).toThrowErrorMatchingInlineSnapshot(
    `[Error: 缺少环境变量：AOMEX_TEST_ENV_VAR]`,
  );
});

test('必填：空字符串原样返回', () => {
  const env = createEnvReader({ [KEY]: '' });
  expect(env(KEY)).toBe('');
});

test('必填：保留空白字符串', () => {
  const env = createEnvReader({ [KEY]: ' ' });
  expect(env(KEY)).toBe(' ');
});

test('可选：读取已设置的变量', () => {
  const env = createEnvReader({ [KEY]: 'hello' });
  expect(env(KEY, 'optional')).toBe('hello');
});

test('可选：未设置返回 undefined', () => {
  const env = createEnvReader(empty);
  expect(env(KEY, 'optional')).toBeUndefined();
});

test('可选：空字符串原样返回', () => {
  const env = createEnvReader({ [KEY]: '' });
  expect(env(KEY, 'optional')).toBe('');
});

test('不读取原型链上的继承属性', () => {
  const env = createEnvReader(empty);
  expect(env('toString', 'optional')).toBeUndefined();
  expect(env('constructor', 'optional')).toBeUndefined();
  expect(() => env('toString')).toThrowErrorMatchingInlineSnapshot(
    `[Error: 缺少环境变量：toString]`,
  );
});

test('自有属性优先于同名继承属性', () => {
  const env = createEnvReader({ toString: 'own' });
  expect(env('toString')).toBe('own');
});

test('自有属性值为 undefined 视为缺失', () => {
  const env = createEnvReader({ [KEY]: undefined });
  expect(env(KEY, 'optional')).toBeUndefined();
  expect(() => env(KEY)).toThrowErrorMatchingInlineSnapshot(
    `[Error: 缺少环境变量：AOMEX_TEST_ENV_VAR]`,
  );
});

test('原样返回非 string 值', () => {
  const env = createEnvReader({ PORT: 3000, FLAG: true, META: { ok: true } });
  expect(env('PORT')).toBe(3000);
  expect(env('FLAG')).toBe(true);
  expect(env('META')).toEqual({ ok: true });
  expect(env('PORT', 'optional')).toBe(3000);
});

test('读取传入的 source，不回落到 process.env', () => {
  process.env[KEY] = 'from-process';
  try {
    const env = createEnvReader(empty);
    expect(env(KEY, 'optional')).toBeUndefined();
  } finally {
    delete process.env[KEY];
  }
});
