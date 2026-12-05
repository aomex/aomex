import { describe, expect, test } from 'vitest';
import { rule, schema } from '@aomex/common';
import { message } from '../src';

const ns = {
  nested: {
    demo: {
      nested: {
        User: {
          fields: {
            id: { type: 'string', id: 1 },
            name: { type: 'string', id: 2 },
            age: { type: 'int32', id: 3 },
            tags: { rule: 'repeated', type: 'string', id: 4 },
          },
        },
      },
    },
  },
};

interface User {
  id?: string;
  name?: string;
  age?: number;
  tags?: string[];
}

const UserColumns = {
  id: rule.string(),
  name: rule.string(),
  age: rule.int(),
  tags: rule.array(rule.string()),
};
const UserSchema = schema(UserColumns);

describe('message', () => {
  test('encode / decode 往返', async () => {
    const User = message<User>(ns, 'demo.User');
    const buf = User.encode({ id: '1', name: 'alice', age: 18, tags: ['a'] });
    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(await User.decode(buf)).toEqual({
      id: '1',
      name: 'alice',
      age: 18,
      tags: ['a'],
    });
  });

  test('非法类型名抛错', () => {
    expect(() => message(ns, 'demo.Missing')).toThrow(/找不到消息类型|not found/i);
  });

  test('无 schema 时 decode 空报文补默认值', async () => {
    const UserCodec = message<Required<User>>(ns, 'demo.User');
    expect(await UserCodec.decode(Uint8Array.from([]))).toEqual({
      id: '',
      name: '',
      age: 0,
      tags: [],
    });
  });

  test('有 schema 时拒绝空串（业务层，对齐 prisma）', async () => {
    const User = message(ns, 'demo.User', UserSchema);
    const buf = User.encode({ id: '1', name: 'alice', age: 18, tags: [] });
    expect(await User.decode(buf)).toEqual({
      id: '1',
      name: 'alice',
      age: 18,
      tags: [],
    });
    await expect(User.decode(Uint8Array.from([]))).rejects.toThrow();
  });
});
