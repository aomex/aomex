import { describe, expect, test } from 'vitest';
import protobuf from 'protobufjs';
import { normalizeDecoded } from '../src/lib/normalize-decoded';
import { User, Address, UserProfile } from './fixtures/generated/user';
import {
  ChatMessage,
  ChatHistoryReply,
  ImagePayload,
  SystemPayload,
  Reaction,
  MessageKindEnum,
} from './fixtures/generated/chat/message';

const baseChat = {
  id: '1',
  roomId: 'r',
  fromUserId: 'u',
  kind: MessageKindEnum.MESSAGE_KIND_TEXT,
  sentAtMs: '100',
  mentionUserIds: [] as string[],
  reactions: [] as Reaction[],
  extensions: {} as Record<string, string>,
  edited: false,
};

describe('decode 与 TS 类型所见即所得', () => {
  test('空 User：schema 拒绝空串（业务层）', async () => {
    await expect(User.decode(Uint8Array.from([]))).rejects.toThrow();
  });

  test('合法 User：缺省 optional 无键，形态与类型一致', async () => {
    const decoded = await User.decode(
      User.encode({
        id: '1',
        name: 'a',
        age: 0,
        tags: [],
        role: 0,
        metadata: {},
        avatarRaw: Buffer.alloc(0),
        createdAtMs: '0',
        banned: false,
        rolesHistory: [],
      }),
    );
    expect(decoded).not.toHaveProperty('profile');
    expect(decoded).not.toHaveProperty('email');
    expect(Object.values(decoded).every((v) => v !== null)).toBe(true);
    expect(Buffer.isBuffer(decoded.avatarRaw)).toBe(true);
    expect(typeof decoded.createdAtMs).toBe('string');
  });

  test('空 ChatMessage：schema 拒绝空串', async () => {
    await expect(ChatMessage.decode(Uint8Array.from([]))).rejects.toThrow();
  });

  test('合法 ChatMessage：无 oneof 成员、无虚拟 body', async () => {
    const decoded = await ChatMessage.decode(ChatMessage.encode({ ...baseChat }));
    expect(decoded).not.toHaveProperty('text');
    expect(decoded).not.toHaveProperty('image');
    expect(decoded).not.toHaveProperty('system');
    expect(decoded).not.toHaveProperty('replyToId');
    expect(decoded).not.toHaveProperty('body');
  });

  test('proto3 optional：有值则出现，无值则缺键', async () => {
    const withEmail = await User.decode(
      User.encode({
        id: '1',
        name: 'a',
        age: 0,
        tags: [],
        role: 0,
        metadata: {},
        avatarRaw: Buffer.alloc(0),
        createdAtMs: '0',
        banned: false,
        rolesHistory: [],
        email: 'a@b.c',
      }),
    );
    expect(withEmail.email).toBe('a@b.c');

    const withoutEmail = await User.decode(
      User.encode({
        id: '1',
        name: 'a',
        age: 0,
        tags: [],
        role: 0,
        metadata: {},
        avatarRaw: Buffer.alloc(0),
        createdAtMs: '0',
        banned: false,
        rolesHistory: [],
      }),
    );
    expect(withoutEmail).not.toHaveProperty('email');
  });

  test('嵌套 message：缺省无键；有值时为对象且子级 home 可缺', async () => {
    const withProfile = await User.decode(
      User.encode({
        id: 'u',
        name: 'n',
        age: 1,
        tags: [],
        role: 0,
        metadata: {},
        avatarRaw: Buffer.alloc(0),
        createdAtMs: '0',
        banned: false,
        rolesHistory: [],
        profile: {
          displayName: 'D',
          bio: '-',
          avatarUrl: 'https://x',
          workplaces: [],
        },
      }),
    );
    expect(withProfile.profile).toEqual({
      displayName: 'D',
      bio: '-',
      avatarUrl: 'https://x',
      workplaces: [],
    });
    expect(withProfile.profile).not.toHaveProperty('home');

    const withHome = await User.decode(
      User.encode({
        id: 'u',
        name: 'n',
        age: 1,
        tags: [],
        role: 0,
        metadata: {},
        avatarRaw: Buffer.alloc(0),
        createdAtMs: '0',
        banned: false,
        rolesHistory: [],
        profile: {
          displayName: 'D',
          bio: 'b',
          avatarUrl: 'u',
          home: {
            country: 'CN',
            city: 'SH',
            line1: 'L',
            postalCode: '200000',
          },
          workplaces: [
            {
              country: 'CN',
              city: 'BJ',
              line1: 'W',
              postalCode: '100000',
            },
          ],
        },
      }),
    );
    expect(withHome.profile?.home).toEqual({
      country: 'CN',
      city: 'SH',
      line1: 'L',
      postalCode: '200000',
    });
    expect(withHome.profile?.workplaces).toHaveLength(1);
  });

  test('oneof text / image / system 互斥，且无 body 虚拟键', async () => {
    const text = await ChatMessage.decode(
      ChatMessage.encode({ ...baseChat, text: 'hi' }),
    );
    expect(text.text).toBe('hi');
    expect(text).not.toHaveProperty('image');
    expect(text).not.toHaveProperty('system');
    expect(text).not.toHaveProperty('body');

    const image = await ChatMessage.decode(
      ChatMessage.encode({
        ...baseChat,
        image: {
          url: 'https://x',
          width: 1,
          height: 2,
          mimeType: 'image/png',
          thumbnail: Buffer.from([1]),
        },
      }),
    );
    expect(image.image?.url).toBe('https://x');
    expect(Buffer.isBuffer(image.image?.thumbnail)).toBe(true);
    expect(image).not.toHaveProperty('text');
    expect(image).not.toHaveProperty('system');
    expect(image).not.toHaveProperty('body');

    const system = await ChatMessage.decode(
      ChatMessage.encode({
        ...baseChat,
        system: { code: 'kick', params: { reason: 'x' } },
      }),
    );
    expect(system.system).toEqual({ code: 'kick', params: { reason: 'x' } });
    expect(system).not.toHaveProperty('text');
    expect(system).not.toHaveProperty('image');
    expect(system).not.toHaveProperty('body');
  });

  test('repeated 标量 / message：空与非空', async () => {
    const empty = await ChatMessage.decode(ChatMessage.encode({ ...baseChat }));
    expect(empty.mentionUserIds).toEqual([]);
    expect(empty.reactions).toEqual([]);

    const filled = await ChatMessage.decode(
      ChatMessage.encode({
        ...baseChat,
        mentionUserIds: ['a', 'b'],
        reactions: [
          { emoji: '👍', userId: 'u2', reactedAtMs: '9' },
          { emoji: '🎉', userId: 'u3', reactedAtMs: '10' },
        ],
      }),
    );
    expect(filled.mentionUserIds).toEqual(['a', 'b']);
    expect(filled.reactions).toEqual([
      { emoji: '👍', userId: 'u2', reactedAtMs: '9' },
      { emoji: '🎉', userId: 'u3', reactedAtMs: '10' },
    ]);
  });

  test('map：空对象与多键；SystemPayload.params', async () => {
    expect(
      (
        await User.decode(
          User.encode({
            id: '1',
            name: 'a',
            age: 0,
            tags: [],
            role: 0,
            metadata: {},
            avatarRaw: Buffer.alloc(0),
            createdAtMs: '0',
            banned: false,
            rolesHistory: [],
          }),
        )
      ).metadata,
    ).toEqual({});

    expect(
      (
        await User.decode(
          User.encode({
            id: '1',
            name: 'a',
            age: 0,
            tags: [],
            role: 0,
            metadata: { a: '1', b: '2' },
            avatarRaw: Buffer.alloc(0),
            createdAtMs: '0',
            banned: false,
            rolesHistory: [],
          }),
        )
      ).metadata,
    ).toEqual({ a: '1', b: '2' });

    const sys = await SystemPayload.decode(
      SystemPayload.encode({ code: 'c', params: { k: 'v' } }),
    );
    expect(sys.params).toEqual({ k: 'v' });
  });

  test('enum / int64 / bytes / bool 类型形态', async () => {
    const u = await User.decode(
      User.encode({
        id: '1',
        name: 'a',
        age: 18,
        tags: ['t'],
        role: 2,
        metadata: {},
        avatarRaw: Buffer.from([9, 8]),
        createdAtMs: '1710000000000',
        banned: true,
        rolesHistory: [1, 3],
      }),
    );
    expect(u.role).toBe(2);
    expect(typeof u.role).toBe('number');
    expect(u.createdAtMs).toBe('1710000000000');
    expect(typeof u.createdAtMs).toBe('string');
    expect(Buffer.isBuffer(u.avatarRaw)).toBe(true);
    expect([...u.avatarRaw]).toEqual([9, 8]);
    expect(u.banned).toBe(true);
    expect(u.rolesHistory).toEqual([1, 3]);
  });

  test('ChatHistoryReply：repeated ChatMessage + optional next', async () => {
    const empty = await ChatHistoryReply.decode(Uint8Array.from([]));
    expect(empty).toEqual({ messages: [], hasMore: false });
    expect(empty).not.toHaveProperty('nextBeforeMessageId');

    const filled = await ChatHistoryReply.decode(
      ChatHistoryReply.encode({
        messages: [{ ...baseChat, text: 'x' }],
        hasMore: true,
        nextBeforeMessageId: 'm0',
      }),
    );
    expect(filled.hasMore).toBe(true);
    expect(filled.nextBeforeMessageId).toBe('m0');
    expect(filled.messages[0]?.text).toBe('x');
  });

  test('Address / ImagePayload 独立往返', async () => {
    expect(
      await Address.decode(
        Address.encode({
          country: 'CN',
          city: 'SH',
          line1: 'L1',
          postalCode: '200000',
        }),
      ),
    ).toEqual({
      country: 'CN',
      city: 'SH',
      line1: 'L1',
      postalCode: '200000',
    });

    const img = await ImagePayload.decode(
      ImagePayload.encode({
        url: 'u',
        width: 10,
        height: 20,
        mimeType: 'image/jpeg',
        thumbnail: Buffer.from('x'),
      }),
    );
    expect(img.width).toBe(10);
    expect(img.height).toBe(20);
    expect(Buffer.isBuffer(img.thumbnail)).toBe(true);
  });
});

describe('normalizeDecoded 边界（直接喂脏数据）', () => {
  const root = protobuf.Root.fromJSON({
    nested: {
      demo: {
        nested: {
          Nested: {
            fields: {
              name: { type: 'string', id: 1 },
            },
          },
          Bag: {
            fields: {
              title: { type: 'string', id: 1 },
              flag: { type: 'bool', id: 2 },
              count: { type: 'int32', id: 3 },
              big: { type: 'int64', id: 4 },
              blob: { type: 'bytes', id: 5 },
              tags: { rule: 'repeated', type: 'string', id: 6 },
              nested: { type: 'Nested', id: 7 },
              items: { rule: 'repeated', type: 'Nested', id: 8 },
              meta: { type: 'string', id: 9, keyType: 'string' },
              kids: { type: 'Nested', id: 10, keyType: 'string' },
              maybe: { type: 'string', id: 11 },
            } as protobuf.IType['fields'],
            oneofs: {
              _maybe: { oneof: ['maybe'] },
            },
          },
        },
      },
    },
  } as protobuf.INamespace);
  root.resolveAll();
  const Bag = root.lookupType('demo.Bag');

  test('必填缺省补默认；optional / 嵌套 null 去掉', async () => {
    const out = normalizeDecoded(
      {
        nested: null,
        maybe: null,
        body: 'ghost',
        items: [null, { name: 'a' }],
        kids: { a: null, b: { name: 'b' } },
        meta: null,
        tags: null,
        blob: null,
        big: null,
        count: null,
        flag: null,
        title: null,
      },
      Bag,
    );
    expect(out).toEqual({
      title: '',
      flag: false,
      count: 0,
      big: '0',
      blob: Buffer.alloc(0),
      tags: [],
      items: [{ name: 'a' }],
      meta: {},
      kids: { b: { name: 'b' } },
    });
    expect(out).not.toHaveProperty('nested');
    expect(out).not.toHaveProperty('maybe');
    expect(out).not.toHaveProperty('body');
  });

  test('bytes：Buffer / Uint8Array / base64 / 非法 → Buffer', async () => {
    expect(normalizeDecoded({ blob: Buffer.from([1]) }, Bag)['blob']).toEqual(
      Buffer.from([1]),
    );
    expect(normalizeDecoded({ blob: Uint8Array.from([2, 3]) }, Bag)['blob']).toEqual(
      Buffer.from([2, 3]),
    );
    expect(
      normalizeDecoded({ blob: Buffer.from([9]).toString('base64') }, Bag)['blob'],
    ).toEqual(Buffer.from([9]));
    expect(normalizeDecoded({ blob: { nope: true } }, Bag)['blob']).toEqual(
      Buffer.alloc(0),
    );
  });

  test('数值 / int64 / enum 形态强制', async () => {
    expect(
      normalizeDecoded({ count: '12', big: 99n as unknown as number }, Bag),
    ).toMatchObject({
      count: 12,
      big: '99',
    });
    expect(normalizeDecoded({ count: Number.NaN }, Bag)['count']).toBe(0);
    expect(normalizeDecoded({ flag: 1, title: 123 }, Bag)).toMatchObject({
      flag: true,
      title: '123',
    });
  });

  test('UserProfile 空壳：schema 拒绝空串', async () => {
    await expect(UserProfile.decode(Uint8Array.from([]))).rejects.toThrow();
  });

  test('UserProfile 合法：无 home 键', async () => {
    const decoded = await UserProfile.decode(
      UserProfile.encode({
        displayName: 'D',
        bio: 'b',
        avatarUrl: 'u',
        workplaces: [],
      }),
    );
    expect(decoded).toEqual({
      displayName: 'D',
      bio: 'b',
      avatarUrl: 'u',
      workplaces: [],
    });
    expect(decoded).not.toHaveProperty('home');
  });
});
