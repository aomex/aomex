import type { DMMF } from '@prisma/generator-helper';
import { expect, test } from 'vitest';
import { parseFields } from '../src/lib/parse-fields';

const field = (
  partial: Partial<DMMF.Field> & Pick<DMMF.Field, 'name' | 'type'>,
): DMMF.Field =>
  ({
    kind: 'scalar',
    isList: false,
    isRequired: true,
    isUnique: false,
    isId: false,
    isReadOnly: false,
    hasDefaultValue: false,
    isGenerated: false,
    isUpdatedAt: false,
    ...partial,
  }) as DMMF.Field;

const lineOf = (fields: DMMF.Field[], isInput: boolean, name: string) => {
  const line = parseFields(fields, isInput).find((item) => item.startsWith(`${name}:`));
  expect(line).toBeDefined();
  return line!;
};

test('必填无默认：input / output 都不可省略、不可为 null', () => {
  const fields = [field({ name: 'name', type: 'String' })];
  expect(lineOf(fields, true, 'name')).toBe('name: rule.string(),');
  expect(lineOf(fields, false, 'name')).toBe('name: rule.string(),');
});

test('必填有默认：input 可省略，不可为 null；output 必填', () => {
  const fields = [
    field({
      name: 'name',
      type: 'String',
      hasDefaultValue: true,
      default: 'abc',
    }),
  ];
  expect(lineOf(fields, true, 'name')).toBe('name: rule.string().optional(),');
  expect(lineOf(fields, false, 'name')).toBe('name: rule.string(),');
});

test('可空无默认：input optional + nullable；output nullable', () => {
  const fields = [field({ name: 'nick', type: 'String', isRequired: false })];
  expect(lineOf(fields, true, 'nick')).toBe('nick: rule.string().optional().nullable(),');
  expect(lineOf(fields, false, 'nick')).toBe('nick: rule.string().nullable(),');
});

test('可空且有默认：默认值不取消 nullable', () => {
  const fields = [
    field({
      name: 'nick',
      type: 'String',
      isRequired: false,
      hasDefaultValue: true,
      default: 'abc',
    }),
  ];
  expect(lineOf(fields, true, 'nick')).toBe('nick: rule.string().optional().nullable(),');
  expect(lineOf(fields, false, 'nick')).toBe('nick: rule.string().nullable(),');
});

test('可空且默认空串：input 允许空串，同时保持 nullable', () => {
  const fields = [
    field({
      name: 'nick',
      type: 'String',
      isRequired: false,
      hasDefaultValue: true,
      default: '',
    }),
  ];
  expect(lineOf(fields, true, 'nick')).toBe(
    'nick: rule.string().allowEmptyString().optional().nullable(),',
  );
  expect(lineOf(fields, false, 'nick')).toBe('nick: rule.string().nullable(),');
});

test('列表字段按元素规则生成，不受可空默认值组合影响', () => {
  const fields = [field({ name: 'tags', type: 'String', isList: true })];
  expect(lineOf(fields, true, 'tags')).toBe('tags: rule.array(rule.string()),');
  expect(lineOf(fields, false, 'tags')).toBe('tags: rule.array(rule.string()),');
});
