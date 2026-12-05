import { describe, expect, test } from 'vitest';
import * as userMod from './fixtures/generated/user';
import * as chatMod from './fixtures/generated/chat/message';

describe('fixture proto roundtrip', () => {
  test('生成后的 ChatMessage / User 可编解码复杂字段', async () => {
    const userBuf = userMod.User.encode({
      id: 'u1',
      name: 'alice',
      age: 20,
      tags: ['dev', 'zh'],
      role: 2,
      profile: {
        displayName: 'Alice',
        bio: 'hi',
        avatarUrl: 'https://example.com/a.png',
        home: {
          country: 'CN',
          city: 'Shanghai',
          line1: 'Road 1',
          postalCode: '200000',
        },
        workplaces: [
          {
            country: 'CN',
            city: 'Beijing',
            line1: 'Road 2',
            postalCode: '100000',
          },
        ],
      },
      metadata: { plan: 'pro' },
      email: 'a@example.com',
      avatarRaw: Buffer.from([1, 2, 3]),
      createdAtMs: '1710000000000',
      banned: false,
      rolesHistory: [1, 2],
    });
    const userDecoded = await userMod.User.decode(userBuf);
    expect(userDecoded.id).toBe('u1');
    expect(userDecoded.profile?.displayName).toBe('Alice');
    expect(userDecoded.metadata?.['plan']).toBe('pro');
    expect(userDecoded.email).toBe('a@example.com');
    expect(Buffer.from(userDecoded.avatarRaw).equals(Buffer.from([1, 2, 3]))).toBe(true);

    const chatBuf = chatMod.ChatMessage.encode({
      id: 'm1',
      roomId: 'lobby',
      fromUserId: 'u1',
      kind: 1,
      sentAtMs: '1710000001000',
      mentionUserIds: ['u2'],
      reactions: [{ emoji: '👍', userId: 'u2', reactedAtMs: '1710000002000' }],
      extensions: { client: 'web' },
      edited: false,
      replyToId: 'm0',
      text: 'hello protobuf',
    });
    const chatDecoded = await chatMod.ChatMessage.decode(chatBuf);
    expect(chatDecoded.text).toBe('hello protobuf');
    expect(chatDecoded.reactions?.[0]?.emoji).toBe('👍');
    expect(chatDecoded.extensions?.['client']).toBe('web');
    expect(chatDecoded.replyToId).toBe('m0');
  });
});
