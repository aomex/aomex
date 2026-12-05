import { describe, expect, test } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { generateProtobuf } from '../src/generator';

const fixtureProto = path.join(import.meta.dirname, 'fixtures/proto');

describe('generateProtobuf', () => {
  test('镜像 proto 目录并按 targets 生成', async () => {
    const outDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aomex-proto-'));
    const result = await generateProtobuf({
      proto: fixtureProto,
      outDir,
      targets: ['web', 'websocket'],
    });

    expect(result.files.some((f) => f.endsWith(`${path.sep}user.ts`))).toBe(true);
    expect(result.files.some((f) => f.endsWith(path.join('chat', 'message.ts')))).toBe(
      true,
    );

    const userTs = await fs.readFile(path.join(outDir, 'user.ts'), 'utf8');
    expect(userTs).toContain("from '@aomex/protobuf'");
    expect(userTs).toContain("from '@aomex/protobuf/web'");
    expect(userTs).toContain("from '@aomex/protobuf/websocket'");
    expect(userTs).toContain("from '@aomex/common'");
    expect(userTs).toContain('export type User');
    expect(userTs).toContain('export const UserSchema');
    expect(userTs).toContain('export const User');
    expect(userTs).toContain('export const UserRoleEnum');
    expect(userTs).toContain('withWeb');
    expect(userTs).toContain('withWebsocket');
    expect(userTs).toContain('export type Address');
    expect(userTs).toContain('export const AddressSchema');
    expect(userTs).toContain('export type UserProfile');
    // prisma 风格 Columns + rule
    expect(userTs).toContain('id: rule.string()');
    expect(userTs).toContain('name: rule.string()');
    expect(userTs).toContain('age: rule.int()');
    expect(userTs).toContain('tags: rule.array(rule.string())');
    expect(userTs).toContain('role: rule.enum(UserRoleEnum)');
    expect(userTs).toContain('profile: rule.object(UserProfileSchema).optional()');
    expect(userTs).toContain('metadata: rule.record(rule.string())');
    expect(userTs).toContain('email: rule.string().optional()');
    expect(userTs).toContain('avatarRaw: rule.buffer()');
    expect(userTs).toContain('banned: rule.boolean()');
    expect(userTs).toContain('home: rule.object(AddressSchema).optional()');
    expect(userTs).toContain('postalCode: rule.string()');
    expect(userTs).toContain('message($namespace, "demo.User", UserSchema)');

    const chatTs = await fs.readFile(path.join(outDir, 'chat/message.ts'), 'utf8');
    expect(chatTs).toContain('export type ChatMessage');
    expect(chatTs).toContain('export const ChatMessageSchema');
    expect(chatTs).toContain('export const ChatMessage');
    expect(chatTs).toContain('export type Reaction');
    expect(chatTs).toContain('export type ImagePayload');
    expect(chatTs).toContain('export type ChatHistoryReply');
    expect(chatTs).toContain('reactions: rule.array(rule.object(ReactionSchema))');
    expect(chatTs).toContain('extensions: rule.record(rule.string())');
    expect(chatTs).toContain('replyToId: rule.string().optional()');
    expect(chatTs).toContain('text: rule.string().optional()');
    expect(chatTs).toContain('image: rule.object(ImagePayloadSchema).optional()');
    // $namespace 按文件 + import 闭包裁剪，不含未引用的 sibling（如 user.proto）
    expect(chatTs).not.toContain('USER_ROLE');
    expect(chatTs).not.toContain('demo.User');
    expect(chatTs).toContain('MessageKind');
  });

  test('仅 web 时不引用 websocket', async () => {
    const outDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aomex-proto-'));
    await generateProtobuf({ proto: fixtureProto, outDir, targets: ['web'] });
    const userTs = await fs.readFile(path.join(outDir, 'user.ts'), 'utf8');
    expect(userTs).toContain('@aomex/protobuf/web');
    expect(userTs).not.toContain('@aomex/protobuf/websocket');
  });
});
