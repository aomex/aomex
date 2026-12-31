import { expectType, type TypeEqual } from 'ts-expect';
import { rule, type Middleware } from '@aomex/common';
import {
  Channel,
  emit,
  payload,
  type CollectEmitMap,
  type EmitContracts,
} from '../../src';

// emit 返回的契约 Props
{
  const withData = emit({
    event: 'chat.message',
    description: '聊天消息',
    data: rule.object({ text: rule.string() }),
  });
  type Props = Middleware.Infer<typeof withData>;
  expectType<TypeEqual<EmitContracts<{ 'chat.message': { text: string } }>, Props>>(true);

  const noData = emit({ event: 'chat.ack', description: '确认' });
  type AckProps = Middleware.Infer<typeof noData>;
  expectType<TypeEqual<EmitContracts<{ 'chat.ack': void }>, AckProps>>(true);

  // @ts-expect-error description 必须是 string
  emit({ event: 'x', description: 1 });
  // @ts-expect-error description 必须是 string
  emit({ event: 'x', description: true });
}

// 多个 emit 交叉后 CollectEmitMap 合并
{
  type Merged = EmitContracts<{ a: number }> & EmitContracts<{ b: string }>;
  type Map = CollectEmitMap<Merged>;
  expectType<TypeEqual<{ a: number } & { b: string }, Map>>(true);
}

// 声明出站事件后，emit 按事件名收窄 data
{
  const channel = new Channel();
  channel.on('chat.send', {
    mount: [
      payload({ text: rule.string() }),
      emit({
        event: 'chat.message',
        data: {
          from: rule.string(),
          text: rule.string(),
        },
      }),
      emit({ event: 'chat.ack' }),
    ],
    action: async (ctx) => {
      expectType<string>(ctx.payload.text);

      ctx.emit('chat.message', {
        from: ctx.client.id,
        text: ctx.payload.text,
      });
      ctx.emit('chat.ack');
      ctx.client.emit('chat.message', {
        from: ctx.client.id,
        text: ctx.payload.text,
      });
      ctx.client.emit('chat.ack');
      ctx.room('lobby').emit('chat.message', {
        from: 'u1',
        text: 'hi',
      });
      ctx
        .room('lobby')
        .emit('chat.message', { from: 'u1', text: 'hi' }, { except: ctx.client });
      ctx.all.emit('chat.ack');
      ctx.all.emit('chat.ack', undefined, { except: ctx.client.id });

      // 仍可读写连接态
      await ctx.client.join('lobby');
      ctx.client.data['x'] = 1;

      // @ts-expect-error 未声明的事件
      ctx.emit('unknown', {});
      // @ts-expect-error 未声明的事件
      ctx.client.emit('unknown', {});
      // @ts-expect-error data 形状错误
      ctx.emit('chat.message', { from: 1, text: 'x' });
      // @ts-expect-error data 形状错误
      ctx.client.emit('chat.message', { from: 1, text: 'x' });
      // @ts-expect-error 缺少必填字段
      ctx.emit('chat.message', { from: 'u1' });
      // @ts-expect-error 缺少必填字段
      ctx.client.emit('chat.message', { from: 'u1' });
      ctx.emit('chat.message', {
        from: 'u1',
        text: 'hi',
        // @ts-expect-error 对象字面量仍不能写未声明键
        extra: true,
      });
      ctx.client.emit('chat.message', {
        from: 'u1',
        text: 'hi',
        // @ts-expect-error 对象字面量仍不能写未声明键
        extra: true,
      });
      ctx.room('lobby').emit('chat.message', {
        from: 'u1',
        text: 'hi',
        // @ts-expect-error room 对象字面量同样不能写未声明键
        extra: true,
      });
      const widerMessage = { from: 'u1', text: 'hi', extra: true };
      ctx.emit('chat.message', widerMessage);
      ctx.client.emit('chat.message', widerMessage);
      ctx.room('lobby').emit('chat.message', widerMessage);
      // @ts-expect-error chat.ack 无载荷
      ctx.emit('chat.ack', { x: 1 });
      // @ts-expect-error chat.ack 无载荷
      ctx.client.emit('chat.ack', { x: 1 });
      // @ts-expect-error room 同样收窄
      ctx.room('lobby').emit('chat.message', { text: 'hi' });
      // @ts-expect-error all 同样收窄
      ctx.all.emit('chat.message', { from: 1, text: 'x' });
      // @ts-expect-error 出站只有 emit
      ctx.send('chat.ack');
      // @ts-expect-error 出站只有 emit
      ctx.client.send('chat.ack');
      // @ts-expect-error 出站只有 emit
      ctx.all.send('chat.ack');
      // @ts-expect-error 出站只有 emit
      ctx.room('lobby').send('chat.ack');
    },
  });
}

// 未挂 emit 时仍是宽松 emit
{
  const channel = new Channel();
  channel.on('ping', {
    action: async (ctx) => {
      ctx.emit('anything', { a: 1 });
      ctx.emit('pong');
      ctx.client.emit('anything', { a: 1 });
      ctx.client.emit('pong');
      ctx.all.emit('y', undefined, { except: ctx.client });
      ctx.room('r').emit('y', undefined, { except: ctx.client });
      ctx.room('r').emit('y', undefined, { except: ctx.client.id });
      // @ts-expect-error 出站只有 emit
      ctx.send('anything', { a: 1 });
      // @ts-expect-error 出站只有 emit
      ctx.client.send('anything', { a: 1 });
      // @ts-expect-error 出站只有 emit
      ctx.all.send('y');
      // @ts-expect-error 出站只有 emit
      ctx.room('r').send('y');
    },
  });
}

// Channel 级 emit + 事件级 emit 叠加
{
  const channel = new Channel({
    mount: [emit({ event: 'global.tick', data: rule.number() })],
  });
  channel.on('x', {
    mount: [emit({ event: 'local.done' })],
    action: async (ctx) => {
      ctx.emit('global.tick', 1);
      ctx.emit('local.done');
      ctx.client.emit('global.tick', 1);
      ctx.client.emit('local.done');
      // @ts-expect-error
      ctx.emit('global.tick', 'x');
      // @ts-expect-error
      ctx.client.emit('global.tick', 'x');
      // @ts-expect-error
      ctx.emit('missing');
      // @ts-expect-error
      ctx.client.emit('missing');
    },
  });
}

// 标量 / 数组 / 布尔 / 可选字段
{
  const channel = new Channel();
  channel.on('x', {
    mount: [
      emit({ event: 'str', data: rule.string() }),
      emit({ event: 'num', data: rule.number() }),
      emit({ event: 'bool', data: rule.boolean() }),
      emit({ event: 'arr', data: rule.array(rule.string()) }),
      emit({
        event: 'opt',
        data: rule.object({
          a: rule.string(),
          b: rule.number().optional(),
        }),
      }),
    ],
    action: async (ctx) => {
      ctx.emit('str', 'ok');
      ctx.emit('num', 1);
      ctx.emit('bool', true);
      ctx.emit('arr', ['a']);
      ctx.emit('opt', { a: 'x' });
      ctx.emit('opt', { a: 'x', b: 1 });
      ctx.client.emit('str', 'ok');
      ctx.client.emit('num', 1);
      ctx.client.emit('bool', true);
      ctx.client.emit('arr', ['a']);
      ctx.client.emit('opt', { a: 'x' });
      ctx.client.emit('opt', { a: 'x', b: 1 });
      // @ts-expect-error
      ctx.emit('str', 1);
      // @ts-expect-error
      ctx.client.emit('str', 1);
      // @ts-expect-error
      ctx.emit('arr', [1]);
      // @ts-expect-error
      ctx.client.emit('arr', [1]);
      // @ts-expect-error
      ctx.emit('opt', { b: 1 });
      // @ts-expect-error
      ctx.client.emit('opt', { b: 1 });
      // @ts-expect-error 对象字面量仍不能写未声明键
      ctx.emit('opt', { a: 'x', extra: true });
      // @ts-expect-error 广播对象字面量同样不能写未声明键
      ctx.all.emit('opt', { a: 'x', extra: true }, { except: ctx.client });
      const widerOpt = { a: 'x', extra: true };
      ctx.emit('opt', widerOpt);
      ctx.all.emit('opt', widerOpt, { except: ctx.client });
    },
  });
}

// 嵌套 / 可空 / 数组元素
{
  const channel = new Channel();
  channel.on('x', {
    mount: [
      emit({
        event: 'pack',
        data: {
          user: rule.object({ id: rule.number() }).nullable(),
          rows: rule.array({ n: rule.number() }),
        },
      }),
    ],
    action: async (ctx) => {
      ctx.emit('pack', { user: null, rows: [] });
      ctx.emit('pack', { user: { id: 1 }, rows: [{ n: 1 }] });
      ctx.client.emit('pack', { user: { id: 1 }, rows: [{ n: 0 }] });
      // @ts-expect-error user 不能 undefined
      ctx.emit('pack', { user: undefined, rows: [] });
      ctx.emit('pack', {
        user: {
          id: 1,
          // @ts-expect-error 嵌套对象字面量仍不能写未声明键
          x: 1,
        },
        rows: [],
      });
      ctx.emit('pack', {
        user: null,
        rows: [
          {
            n: 1,
            // @ts-expect-error 数组元素对象字面量仍不能写未声明键
            x: 1,
          },
        ],
      });
      const wider = {
        user: null as { id: number } | null,
        rows: [] as { n: number }[],
        extra: 1,
      };
      ctx.emit('pack', wider);
    },
  });
}

// __emitContracts 不出现在业务 ctx
{
  const channel = new Channel();
  channel.on('x', {
    mount: [emit({ event: 'a', data: rule.string() })],
    action: async (ctx) => {
      // @ts-expect-error
      ctx.__emitContracts;
    },
  });
}

// optional / nullable 必须拆开；顶层标量与数组
{
  const channel = new Channel();
  channel.on('x', {
    mount: [
      emit({ event: 'opt', data: rule.string().optional() }),
      emit({ event: 'nil', data: rule.string().nullable() }),
      emit({ event: 'mix', data: rule.string().optional().nullable() }),
      emit({ event: 'narr', data: rule.array(rule.string()).nullable() }),
      emit({ event: 'oarr', data: rule.array(rule.string()).optional() }),
      emit({
        event: 'fields',
        data: {
          id: rule.number(),
          nick: rule.string().optional(),
          remark: rule.string().nullable(),
          tag: rule.string().optional().nullable(),
        },
      }),
    ],
    action: async (ctx) => {
      ctx.emit('opt', undefined);
      ctx.emit('opt', 'x');
      ctx.emit('nil', null);
      ctx.emit('nil', 'x');
      ctx.emit('mix', undefined);
      ctx.emit('mix', null);
      ctx.emit('mix', 'x');
      ctx.emit('narr', null);
      ctx.emit('narr', ['a']);
      ctx.emit('oarr', undefined);
      ctx.emit('oarr', ['a']);
      ctx.emit('fields', { id: 1, remark: null });
      ctx.emit('fields', { id: 1, remark: 'x', nick: 'n', tag: null });
      ctx.client.emit('opt', undefined);
      ctx.client.emit('nil', null);

      // @ts-expect-error optional 不能是 null
      ctx.emit('opt', null);
      // @ts-expect-error nullable 不能是 undefined
      ctx.emit('nil', undefined);
      // @ts-expect-error nullable 数组不能是 undefined
      ctx.emit('narr', undefined);
      // @ts-expect-error optional 数组不能是 null
      ctx.emit('oarr', null);
      // @ts-expect-error 缺必填 nullable 字段
      ctx.emit('fields', { id: 1 });
      // @ts-expect-error optional 字段不能是 null
      ctx.emit('fields', { id: 1, remark: null, nick: null });
      // @ts-expect-error nullable 字段不能是 undefined
      ctx.emit('fields', { id: 1, remark: undefined });
    },
  });
}

// 嵌套对象 / 数组元素 × optional / nullable
{
  const channel = new Channel();
  channel.on('x', {
    mount: [
      emit({
        event: 'tree',
        data: {
          profile: rule
            .object({
              bio: rule.string().optional(),
              level: rule.int().nullable(),
            })
            .optional(),
          owner: rule.object({ id: rule.number() }).nullable(),
          tags: rule.array(rule.string().nullable()),
          flags: rule.array(rule.boolean().optional()),
        },
      }),
    ],
    action: async (ctx) => {
      ctx.emit('tree', { owner: null, tags: ['a', null], flags: [true, undefined] });
      ctx.emit('tree', {
        profile: { level: null },
        owner: { id: 1 },
        tags: [],
        flags: [],
      });
      ctx.emit('tree', {
        profile: { bio: 'x', level: 1 },
        owner: null,
        tags: [null],
        flags: [false],
      });

      // @ts-expect-error optional 对象不能是 null
      ctx.emit('tree', { profile: null, owner: null, tags: [], flags: [] });
      // @ts-expect-error nullable 对象不能是 undefined
      ctx.emit('tree', { owner: undefined, tags: [], flags: [] });
      // @ts-expect-error 内层 nullable 不能省略
      ctx.emit('tree', { profile: {}, owner: null, tags: [], flags: [] });
      ctx.emit('tree', {
        profile: {
          // @ts-expect-error 内层 optional 不能是 null
          bio: null,
          level: 1,
        },
        owner: null,
        tags: [],
        flags: [],
      });
      ctx.emit('tree', {
        owner: null,
        tags: [
          // @ts-expect-error 数组元素 nullable 不能是 undefined
          undefined,
        ],
        flags: [],
      });
      ctx.emit('tree', {
        owner: null,
        tags: [],
        flags: [
          // @ts-expect-error 数组元素 optional 不能是 null
          null,
        ],
      });
      ctx.emit('tree', {
        owner: {
          id: 1,
          // @ts-expect-error 非 null 时对象字面量仍不能写未声明键
          extra: true,
        },
        tags: [],
        flags: [],
      });
    },
  });
}

// anyOf / oneOf / allOf
{
  const channel = new Channel();
  channel.on('x', {
    mount: [
      emit({
        event: 'choice',
        data: rule.anyOf([rule.string(), rule.number()]),
      }),
      emit({
        event: 'pick',
        data: rule.oneOf([
          rule.object({ kind: rule.literal('a'), n: rule.number() }),
          rule.object({ kind: rule.literal('b'), s: rule.string() }),
          rule.literal(null),
        ]),
      }),
      emit({
        event: 'both',
        data: rule.allOf([{ a: rule.number() }, { b: rule.string() }]),
      }),
      emit({
        event: 'either',
        data: rule.anyOf([{ a: rule.number() }, { b: rule.string() }]),
      }),
    ],
    action: async (ctx) => {
      ctx.emit('choice', 'x');
      ctx.emit('choice', 1);
      ctx.emit('pick', null);
      ctx.emit('pick', { kind: 'a', n: 1 });
      ctx.emit('pick', { kind: 'b', s: 'ok' });
      ctx.emit('both', { a: 1, b: 'x' });
      ctx.emit('either', { a: 1 });
      ctx.emit('either', { b: 'y' });
      ctx.client.emit('choice', 'x');
      ctx.all.emit('both', { a: 1, b: 'x' });

      // @ts-expect-error anyOf 不匹配
      ctx.emit('choice', true);
      // @ts-expect-error anyOf 默认不含 null
      ctx.emit('choice', null);
      ctx.emit('pick', {
        kind: 'a',
        n: 1,
        // @ts-expect-error oneOf 不能混用两支
        s: 'no',
      });
      // @ts-expect-error oneOf 空对象不匹配
      ctx.emit('pick', {});
      // @ts-expect-error allOf 缺 b
      ctx.emit('both', { a: 1 });
      // @ts-expect-error anyOf 对象两支都不匹配
      ctx.emit('either', { c: true });
      // @ts-expect-error 命中对象支时对象字面量仍不能写未声明键
      ctx.emit('either', { a: 1, extra: true });
    },
  });
}
