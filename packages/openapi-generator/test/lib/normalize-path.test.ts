import { expect, test } from 'vitest';
import { normalizePath } from '../../src/lib/parse-files';

test.each([
  ['/users/:id', '/users/{id}'],
  ['/users/:id?', '/users/{id}'],
  ['/files/:path+', '/files/{path}'],
  ['/files/:path*', '/files/{path}'],
  ['/users/:id(\\d+)', '/users/{id}'],
  ['/users/:id(\\d+)+', '/users/{id}'],
  ['/:file.:ext', '/{file}.{ext}'],
  ['/ico-:name.png', '/ico-{name}.png'],
  ['/blog/:year-:month', '/blog/{year}-{month}'],
  ['/users/:userId/posts/:postId', '/users/{userId}/posts/{postId}'],
  ['/pre-:x?', '/pre-{x}'],
  ['/files/**:rest', '/files/{rest}'],
  ['/files/*:name', '/files/{name}'],
  ['/files/**', '/files/{_}'],
  ['/files/*', '/files/{_}'],
  ['/static', '/static'],
  ['/', '/'],
])('normalizePath(%s) → %s', (input, expected) => {
  expect(normalizePath(input)).toBe(expected);
});
