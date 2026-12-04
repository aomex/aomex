import { expect, test } from 'vitest';
import { Builder } from '../../src';

const action = {
  action: () => {},
};

test('斜杆修正', () => {
  const builder = new Builder('test////foo//', '////bar///', ['GET'], action);
  expect(builder.uri).toBe('/test/foo/bar');
});

test('定义侧尾斜杠会被剥掉', () => {
  const builder = new Builder('/api/', '/users/', ['GET'], action);
  expect(builder.uri).toBe('/api/users');
});

test('docs 默认 showInOpenapi 不污染调用方 options', () => {
  const docs = { tags: ['foo'] };
  const builder = new Builder('', '/users', ['GET'], { ...action, docs });
  expect(builder.docs.showInOpenapi).toBe(true);
  expect(builder.docs).not.toBe(docs);
  expect(docs).toEqual({ tags: ['foo'] });
  expect(Object.hasOwn(docs, 'showInOpenapi')).toBe(false);
});

test('空 prefix 与 uri 归一为根路径', () => {
  expect(new Builder('', '', ['GET'], action).uri).toBe('/');
  expect(new Builder('/', '/', ['GET'], action).uri).toBe('/');
});

test('methods 原样保留', () => {
  const builder = new Builder('', '/x', ['POST', 'DELETE'], action);
  expect(builder['methods']).toEqual(['POST', 'DELETE']);
});

test('合法动态路径可构造', () => {
  expect(new Builder('', '/users/:id', ['GET'], action).uri).toBe('/users/:id');
  expect(new Builder('/api', '/users/:id(\\d+)', ['GET'], action).uri).toBe(
    '/api/users/:id(\\d+)',
  );
});

test('非法路径在构造时抛出 rou3 原错误', () => {
  expect(() => new Builder('', '/:', ['GET'], action)).toThrow(
    'rou3: invalid param name "" (/:)',
  );
  expect(() => new Builder('/api', '/users/:/posts', ['GET'], action)).toThrow(
    'rou3: invalid param name "" (/api/users/:/posts)',
  );
  expect(() => new Builder('', '/users/:id(', ['GET'], action)).toThrow(
    'rou3: a `(` must close in its own segment, escape a literal one as `\\(` (/users/:id()',
  );
});
