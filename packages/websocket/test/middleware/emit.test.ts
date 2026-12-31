import type http from 'node:http';
import { afterEach, expect, test } from 'vitest';
import { rule } from '@aomex/common';
import { TestWebApp } from '../../../web/src/testing';
import { Channel, emit, payload } from '../../src';
import { closeServer, connect, recv, send, listenWebsocket } from '../fixture/ws-helpers';

const slot: { server?: http.Server } = {};

afterEach(async () => {
  await closeServer(slot);
});

const nestedData = {
  user: {
    profile: {
      name: rule.string(),
      tags: rule.array({ id: rule.int() }),
    },
  },
};

const nestedTrusted = {
  user: {
    profile: {
      name: 'neo',
      tags: [{ id: 1 }],
    },
  },
};

const nestedLeaky = {
  extra: true,
  user: {
    leak: 1,
    profile: {
      name: 'neo',
      secret: 'x',
      tags: [{ id: 1, extra: true }],
    },
  },
};

function fakeSendCtx() {
  const seen: unknown[] = [];
  const record = (bucket: unknown[]) => (event: string, data?: unknown) => {
    bucket.push(data === undefined ? [event] : [event, data]);
  };
  const ctx = {
    rawPayload: { text: 'hi' },
    payload: undefined as unknown,
    client: {
      id: 'c1',
      data: {},
      language: 'zh-CN',
      request: {},
      emit: record(seen),
      join: async () => {},
      leave: async () => {},
      close: async () => {},
      getRooms: async () => new Set<string>(),
    },
    all: { emit: record(seen) },
    room: () => ({ emit: record(seen) }),
    seen,
  };
  return ctx;
}

test('emit 写出前校验，并剥掉未声明键', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [
      payload({ text: rule.string() }),
      emit({
        event: 'chat.message',
        data: { text: rule.string() },
      }),
      emit({ event: 'chat.ack' }),
    ],
    action: async (ctx) => {
      const leaky = { text: ctx.payload.text, extra: true };
      await ctx.client.emit('chat.message', leaky);
      await ctx.client.emit('chat.ack');
    },
  });

  const fn = channel['collect']().get('chat.send');
  expect(fn).toBeTypeOf('function');

  const fakeCtx = fakeSendCtx();
  await fn!(fakeCtx, async () => {});
  await fn!(fakeCtx, async () => {});
  expect(fakeCtx.seen).toEqual([
    ['chat.message', { text: 'hi' }],
    ['chat.ack'],
    ['chat.message', { text: 'hi' }],
    ['chat.ack'],
  ]);
});

test('emit 中间件可单独 compose，并登记契约', async () => {
  let called = false;
  const { compose } = await import('@aomex/common');
  const ctx = {};
  await compose([emit({ event: 'x', data: rule.string() })])(ctx, async () => {
    called = true;
  });
  expect(called).toBe(true);
});

test('emit 包装后仍可读写连接态', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [emit({ event: 'chat.ack' })],
    action: async (ctx) => {
      if (!ctx.client.id) throw new Error('missing id');
      if (!ctx.client.request) throw new Error('missing request');
      if (!ctx.client.language) throw new Error('missing language');
      void ctx.client.data;
      await ctx.client.join('lobby');
      await ctx.client.getRooms();
      await ctx.client.leave('lobby');
      await ctx.emit('chat.ack');
      await ctx.client.close();
    },
  });

  const { port } = await listenWebsocket(new TestWebApp(), { channels: [channel] }, slot);
  const ws = await connect(port);
  send(ws, 'chat.send');
  await expect(recv(ws)).resolves.toEqual({ event: 'chat.ack', data: undefined });
  ws.close();
});

test('未挂 emit 时出站不校验', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    action: async (ctx) => {
      await ctx.client.emit('chat.message', { text: 'hi', extra: true });
    },
  });

  const { port } = await listenWebsocket(new TestWebApp(), { channels: [channel] }, slot);
  const ws = await connect(port);
  send(ws, 'chat.send');
  await expect(recv(ws)).resolves.toEqual({
    event: 'chat.message',
    data: { text: 'hi', extra: true },
  });
  ws.close();
});

function collectMessages(ws: globalThis.WebSocket) {
  const queued: Array<{ event: string; data: unknown }> = [];
  const waiters: Array<(msg: { event: string; data: unknown }) => void> = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data)) as { event: string; data: unknown };
    const waiter = waiters.shift();
    if (waiter) waiter(msg);
    else queued.push(msg);
  });
  return () =>
    new Promise<{ event: string; data: unknown }>((resolve) => {
      const msg = queued.shift();
      if (msg) resolve(msg);
      else waiters.push(resolve);
    });
}

test('ctx.emit / client / all / room 都剥掉深度嵌套多余字段', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [emit({ event: 'chat.message', data: nestedData })],
    action: async (ctx) => {
      await ctx.client.join('lobby');
      await ctx.emit('chat.message', nestedLeaky);
      await ctx.client.emit('chat.message', nestedLeaky);
      await ctx.all.emit('chat.message', nestedLeaky);
      await ctx.room('lobby').emit('chat.message', nestedLeaky);
    },
  });

  const { port } = await listenWebsocket(new TestWebApp(), { channels: [channel] }, slot);
  const ws = await connect(port);
  const next = collectMessages(ws);
  try {
    send(ws, 'chat.send');
    for (let i = 0; i < 4; i++) {
      await expect(next()).resolves.toEqual({
        event: 'chat.message',
        data: nestedTrusted,
      });
    }
  } finally {
    ws.close();
  }
});

test('出站校验失败回推 error，且不写出业务事件', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [emit({ event: 'chat.message', data: { text: rule.string() } })],
    action: async (ctx) => {
      await ctx.emit('chat.message', { text: 1 } as unknown as { text: string });
    },
  });

  const { port } = await listenWebsocket(new TestWebApp(), { channels: [channel] }, slot);
  const ws = await connect(port);
  send(ws, 'chat.send');
  const msg = await recv(ws);
  expect(msg.event).toBe('error');
  ws.close();
});

test('未声明的出站事件失败', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [emit({ event: 'chat.ack' })],
    action: async (ctx) => {
      await ctx.emit(
        'chat.message' as unknown as 'chat.ack',
        { text: 'x' } as unknown as undefined,
      );
    },
  });

  const { port } = await listenWebsocket(new TestWebApp(), { channels: [channel] }, slot);
  const ws = await connect(port);
  send(ws, 'chat.send');
  const msg = await recv(ws);
  expect(msg.event).toBe('error');
  ws.close();
});

test('无载荷事件不接受 data', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [emit({ event: 'chat.ack' })],
    action: async (ctx) => {
      await ctx.emit('chat.ack', { extra: true } as unknown as undefined);
    },
  });

  const { port } = await listenWebsocket(new TestWebApp(), { channels: [channel] }, slot);
  const ws = await connect(port);
  send(ws, 'chat.send');
  const msg = await recv(ws);
  expect(msg.event).toBe('error');
  ws.close();
});

test('payload 失败的 error 帧不受 emit 契约拦截', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [
      payload({ text: rule.string() }),
      emit({ event: 'chat.message', data: { text: rule.string() } }),
    ],
    action: async (ctx) => {
      await ctx.emit('chat.message', { text: ctx.payload.text });
    },
  });

  const { port } = await listenWebsocket(new TestWebApp(), { channels: [channel] }, slot);
  const ws = await connect(port);
  send(ws, 'chat.send', { text: 1 });
  const msg = await recv(ws);
  expect(msg.event).toBe('error');
  ws.close();
});

test('App 级 emit 也会约束 Channel 内的 emit', async () => {
  const channel = new Channel();
  channel.on('chat.send', {
    action: async (ctx) => {
      await ctx.emit('chat.message', { text: 'hi', extra: true });
    },
  });

  const { port } = await listenWebsocket(
    new TestWebApp(),
    {
      mount: [emit({ event: 'chat.message', data: { text: rule.string() } })],
      channels: [channel],
    },
    slot,
  );
  const ws = await connect(port);
  send(ws, 'chat.send');
  await expect(recv(ws)).resolves.toEqual({
    event: 'chat.message',
    data: { text: 'hi' },
  });
  ws.close();
});
