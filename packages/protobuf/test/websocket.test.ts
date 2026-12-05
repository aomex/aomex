import { describe, expect, test } from 'vitest';
import { compose, middleware, rule, schema } from '@aomex/common';
import type { SocketMiddleware } from '@aomex/websocket';
import { createAsyncApiEventContext } from '../../websocket/test/fixture/asyncapi-event-context';
import { message } from '../src';
import { withWebsocket } from '../src/websocket';

const ns = {
  nested: {
    demo: {
      nested: {
        User: {
          fields: {
            id: { type: 'string', id: 1 },
            name: { type: 'string', id: 2 },
          },
        },
      },
    },
  },
};

interface User {
  id?: string;
  name?: string;
}

describe('withWebsocket', () => {
  test('websocket() 解码成功进入 next', async () => {
    const User = withWebsocket(message<User>(ns, 'demo.User'));
    const buf = User.encode({ id: '1', name: 'a' });
    let protobuf: User | undefined;
    const capture = middleware.socket({
      fn: async (ctx, next) => {
        protobuf = (ctx as unknown as { protobuf: User }).protobuf;
        return next();
      },
    });
    await compose([User.websocket(), capture])(
      { rawPayload: buf, client: { send: async () => {} } },
      async () => {},
    );
    expect(protobuf).toEqual({ id: '1', name: 'a' });
  });

  test('websocket() 解码失败推 error 且不进 next', async () => {
    const User = withWebsocket(message<User>(ns, 'demo.User'));
    const errors: unknown[] = [];
    let nextCalled = false;
    await compose([User.websocket()])(
      {
        rawPayload: Buffer.from([0xff, 0xff]),
        client: {
          send: async (event: string, data: unknown) => {
            errors.push({ event, data });
          },
        },
      },
      async () => {
        nextCalled = true;
      },
    );
    expect(nextCalled).toBe(false);
    expect(errors).toEqual([
      { event: 'error', data: { message: expect.stringMatching(/解码|decode/i) } },
    ]);
  });

  test('websocket() schema 校验失败推 error', async () => {
    const User = withWebsocket(
      message(ns, 'demo.User', schema({ id: rule.string(), name: rule.string() })),
    );
    const errors: unknown[] = [];
    let nextCalled = false;
    await compose([User.websocket()])(
      {
        rawPayload: Buffer.alloc(0),
        client: {
          send: async (event: string, data: unknown) => {
            errors.push({ event, data });
          },
        },
      },
      async () => {
        nextCalled = true;
      },
    );
    expect(nextCalled).toBe(false);
    expect(errors).toEqual([{ event: 'error', data: { message: expect.any(String) } }]);
  });

  test('emit() 声明出站 Buffer 并写入 AsyncAPI', () => {
    const User = withWebsocket(message<User>(ns, 'demo.User'));
    const md = User.emit({ event: 'user.updated' }) as SocketMiddleware;
    const ctx = createAsyncApiEventContext('ignored');
    md['asyncapi']().onEvent?.(ctx);

    expect(ctx.document.components?.messages?.['user.updated']).toMatchObject({
      name: 'user.updated',
      description: 'demo.User',
      payload: {
        schema: { type: 'string', format: 'byte' },
      },
    });
  });
});
