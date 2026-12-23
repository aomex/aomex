import { drizzle } from 'drizzle-orm/pg-proxy';
import { integer, pgTable, text } from 'drizzle-orm/pg-core';
import { expect, test } from 'vitest';
import { i18n } from '../src/i18n';
import { withDrizzleTransactionContext } from '../src/transaction-context';

interface Call {
  id: string;
  op: string;
  data?: unknown;
  args?: number;
  bound?: boolean;
  self?: boolean;
}

interface TxClient {
  id: string;
  insert(data: unknown): Promise<{ id: string; data: unknown }>;
  execute(sql: unknown): Promise<unknown>;
  transaction?(input: unknown, options?: unknown): unknown;
  rollback(): never;
}

interface RootClient {
  id: string;
  $client: { end(): string };
  insert(data: unknown): Promise<{ id: string; data: unknown }>;
  execute(sql: unknown): Promise<unknown>;
  transaction(input: unknown, options?: unknown): unknown;
}

const createClient = (id: string, nested = false, sync = false) => {
  const calls: Call[] = [];
  let seq = 0;

  const makeInsert = (clientId: string) => {
    const insert = (data: unknown) => {
      calls.push({ id: clientId, op: 'bind', data, bound: true });
      calls.push({ id: clientId, op: 'run', data });
      return Promise.resolve({ id: clientId, data });
    };
    return insert;
  };

  const makeTx = (allowNested: boolean): TxClient => {
    const txId = `${id}:tx${++seq}`;
    const tx: TxClient = {
      id: txId,
      insert: makeInsert(txId),
      execute(sql: unknown) {
        calls.push({ id: txId, op: 'raw', data: sql });
        return Promise.resolve(sql);
      },
      rollback() {
        calls.push({ id: txId, op: 'tx-rollback' });
        throw new Error('Rollback');
      },
    };
    if (allowNested) {
      tx.transaction = function (this: TxClient, input: unknown) {
        calls.push({
          id: txId,
          op: 'nested',
          args: arguments.length,
          data: arguments.length > 1 ? arguments[1] : undefined,
          self: this === tx,
        });
        if (typeof input === 'function') return Promise.resolve(input(makeTx(true)));
        throw new Error('bad nested');
      };
    }
    return tx;
  };

  const root: RootClient = {
    id,
    $client: {
      end() {
        calls.push({ id, op: 'end' });
        return 'ended';
      },
    },
    insert: makeInsert(id),
    execute(sql: unknown) {
      calls.push({ id, op: 'raw', data: sql });
      return Promise.resolve(sql);
    },
    transaction(input: unknown) {
      calls.push({
        id,
        op: 'begin',
        args: arguments.length,
        data: arguments.length > 1 ? arguments[1] : undefined,
      });
      if (typeof input !== 'function') throw new Error('bad transaction');
      const tx = makeTx(nested);
      try {
        const result = input(tx);
        if (sync) {
          calls.push({ id, op: 'commit' });
          return result;
        }
        return Promise.resolve(result).then(
          (value) => {
            calls.push({ id, op: 'commit' });
            return value;
          },
          (error: unknown) => {
            calls.push({ id, op: 'rollback' });
            throw error;
          },
        );
      } catch (error) {
        calls.push({ id, op: 'rollback' });
        throw error;
      }
    },
  };

  return { root, calls };
};

const ops = (calls: Call[], op: string) => calls.filter((call) => call.op === op);
const read = (target: object, key: PropertyKey): unknown => Reflect.get(target, key);

test('事务回调里访问原客户端会走事务，回调结束后回到根客户端', async () => {
  const client = createClient('main');
  const db = withDrizzleTransactionContext(client.root);
  const insert = db.insert;

  expect(db.insert).toBe(insert);
  expect('transaction' in db).toBe(true);
  expect('$client' in db).toBe(true);

  const value = await db.transaction(async (tx: unknown) => {
    const current = tx as TxClient;
    expect(current.id).toBe('main:tx1');
    await current.insert({ name: 'explicit' });
    await insert({ name: 'ambient' });
    await db.execute('select 1');
    return 42;
  });

  expect(value).toBe(42);
  await db.insert({ name: 'after' });
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual([
    'main:tx1',
    'main:tx1',
    'main',
  ]);
  expect(ops(client.calls, 'raw').map((call) => call.id)).toEqual(['main:tx1']);
});

test('包装同一客户端始终返回同一个代理，两个客户端的事务互不影响', async () => {
  const first = createClient('a');
  const second = createClient('b');
  const a = withDrizzleTransactionContext(first.root);
  const b = withDrizzleTransactionContext(second.root);
  expect(withDrizzleTransactionContext(first.root)).toBe(a);
  expect(withDrizzleTransactionContext(a)).toBe(a);

  await a.transaction(async () => {
    await b.insert({ name: 'b' });
    await a.insert({ name: 'a' });
  });

  expect(ops(second.calls, 'run').map((call) => call.id)).toEqual(['b']);
  expect(ops(first.calls, 'run').map((call) => call.id)).toEqual(['a:tx1']);
});

test('并发事务各自使用自己的客户端', async () => {
  const client = createClient('parallel');
  const db = withDrizzleTransactionContext(client.root);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  const [first, second] = await Promise.all([
    db.transaction(async () => {
      await gate;
      const row = await db.insert({ name: 'a' });
      return row.id;
    }),
    db.transaction(async () => {
      const row = await db.insert({ name: 'b' });
      release();
      return row.id;
    }),
  ]);

  expect(first).not.toBe(second);
  expect(new Set([first, second])).toEqual(new Set(['parallel:tx1', 'parallel:tx2']));
});

test('回调抛错会回滚并离开事务上下文', async () => {
  const client = createClient('boom');
  const db = withDrizzleTransactionContext(client.root);

  await expect(
    db.transaction(async () => {
      await db.insert({ name: 'in' });
      throw new Error('boom');
    }),
  ).rejects.toThrow('boom');
  await db.insert({ name: 'after' });

  expect(ops(client.calls, 'rollback')).toHaveLength(1);
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual(['boom:tx1', 'boom']);
});

test('事务回调拿到无效客户端时失败', async () => {
  const root = {
    insert: () => Promise.resolve('root'),
    async transaction(fn: (tx: unknown) => unknown) {
      return fn(null);
    },
  };
  const db = withDrizzleTransactionContext(root);
  await expect(db.transaction(async () => 'x')).rejects.toThrow(
    i18n.t('invalid_transaction_client'),
  );
  await expect(db.insert()).resolves.toBe('root');
});

test('没有事务方法的客户端直接失败', () => {
  expect(() =>
    // @ts-expect-error 没有事务方法
    withDrizzleTransactionContext({}),
  ).toThrow(i18n.t('missing_transaction'));
});

test('事务客户端没有嵌套事务方法时直接失败', async () => {
  const client = createClient('no-nest');
  const db = withDrizzleTransactionContext(client.root);
  let called = false;

  await expect(
    db.transaction(async () => {
      await db.transaction(async () => {
        called = true;
      });
    }),
  ).rejects.toThrow(i18n.t('nested_transaction_unsupported'));

  expect(called).toBe(false);
});

test('已打开的事务里拒绝非回调参数', async () => {
  const client = createClient('seq', true);
  const db = withDrizzleTransactionContext(client.root);

  await db.transaction(async () => {
    expect(() => db.transaction('x' as unknown as () => never)).toThrow(
      i18n.t('invalid_transaction_input'),
    );
    const row = await db.insert({ name: 'after' });
    expect(row.id).toBe('seq:tx1');
  });
});

test('嵌套事务使用新的客户端并在结束后恢复外层', async () => {
  const client = createClient('save', true);
  const db = withDrizzleTransactionContext(client.root);

  await db.transaction(async () => {
    await db.insert({ name: 'outer-before' });
    await db.transaction(async (inner: unknown) => {
      expect((inner as TxClient).id).toBe('save:tx2');
      await db.insert({ name: 'inner' });
    });
    await db.insert({ name: 'outer-after' });
  });

  expect(ops(client.calls, 'run').map((call) => [call.id, call.data])).toEqual([
    ['save:tx1', { name: 'outer-before' }],
    ['save:tx2', { name: 'inner' }],
    ['save:tx1', { name: 'outer-after' }],
  ]);
});

test('内层事务失败被外层捕获后，后续查询仍走外层事务', async () => {
  const client = createClient('resume', true);
  const db = withDrizzleTransactionContext(client.root);

  await db.transaction(async () => {
    await db.insert({ name: 'before' });
    await expect(
      db.transaction(async () => {
        await db.insert({ name: 'inner' });
        throw new Error('inner');
      }),
    ).rejects.toThrow('inner');
    await db.insert({ name: 'after' });
  });

  expect(ops(client.calls, 'run').map((call) => [call.id, call.data])).toEqual([
    ['resume:tx1', { name: 'before' }],
    ['resume:tx2', { name: 'inner' }],
    ['resume:tx1', { name: 'after' }],
  ]);
});

test('只有根客户端才有的方法在事务中会失败', async () => {
  const client = createClient('root-only');
  const db = withDrizzleTransactionContext(client.root);
  const end = db.$client.end;

  await db.transaction(async () => {
    expect(() => end()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '$client.end' }),
    );
  });

  expect(end()).toBe('ended');
});

test('事务里启动、结束后才执行的任务仍看到那个事务客户端', async () => {
  const client = createClient('timer');
  const db = withDrizzleTransactionContext(client.root);
  const late = new Promise<string>((resolve, reject) => {
    void db.transaction(async () => {
      await db.insert({ name: 'inside' });
      setTimeout(() => {
        void db.insert({ name: 'late' }).then((row) => resolve(row.id), reject);
      }, 20);
    });
  });

  await expect(late).resolves.toBe('timer:tx1');
});

test('同步事务保持同步返回值', () => {
  const client = createClient('sync', false, true);
  const db = withDrizzleTransactionContext(client.root);
  const value = db.transaction(() => {
    void db.insert({ name: 'sync' });
    return 7;
  });
  expect(value).toBe(7);
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual(['sync:tx1']);
});

test('不能改写或删除代理上的属性', () => {
  const client = createClient('frozen');
  const db = withDrizzleTransactionContext(client.root);
  expect(() => {
    (db as { id: string }).id = 'x';
  }).toThrow(TypeError);
  expect(client.root.id).toBe('frozen');
});

test('rollback 透传到当前事务客户端', async () => {
  const client = createClient('rb', true);
  const db = withDrizzleTransactionContext(client.root);
  await expect(
    db.transaction(async (tx: unknown) => {
      (tx as TxClient).rollback();
    }),
  ).rejects.toThrow('Rollback');
  expect(ops(client.calls, 'tx-rollback')).toHaveLength(1);
});

test('事务选项会原样传递', async () => {
  const client = createClient('opts');
  const db = withDrizzleTransactionContext(client.root);
  const options = { isolationLevel: 'serializable' };
  await db.transaction(async () => 1, options);
  expect(ops(client.calls, 'begin')[0]?.args).toBe(2);
  expect(ops(client.calls, 'begin')[0]?.data).toEqual(options);
});

test('事务外调用已消失的方法会失败', async () => {
  const client = createClient('missing');
  const db = withDrizzleTransactionContext(client.root);
  const insert = db.insert;
  Reflect.deleteProperty(client.root, 'insert');
  expect(() => insert({ name: 'a' })).toThrow(
    i18n.t('missing_member', { method: 'insert' }),
  );
  expect(read(db, 'insert')).toBe(insert);
});

test('删掉事务方法后调用会失败', () => {
  const client = createClient('gone');
  const db = withDrizzleTransactionContext(client.root);
  Reflect.deleteProperty(client.root, 'transaction');
  expect(() => db.transaction(async () => 1)).toThrow(i18n.t('missing_transaction'));
});

test('根客户端非回调事务参数会原样交给驱动', () => {
  const client = createClient('raw-input');
  const db = withDrizzleTransactionContext(client.root);
  expect(() => db.transaction('nope' as unknown as () => never)).toThrow(
    'bad transaction',
  );
});

test('事务里临时出现的对象和函数不会留在代理上', async () => {
  const client = createClient('ephemeral');
  const db = withDrizzleTransactionContext(client.root);
  const insert = db.insert;

  let ping!: () => string;
  await db.transaction(async (tx: unknown) => {
    const shaped = tx as TxClient & { ping: () => string; meta: { role: string } };
    shaped.ping = () => 'first';
    shaped.meta = { role: 'tx' };
    ping = read(db, 'ping') as () => string;
    expect(ping()).toBe('first');
    expect(read(read(db, 'meta') as object, 'role')).toBe('tx');
    expect(db.insert).toBe(insert);
  });

  expect('ping' in db).toBe(false);
  expect(read(db, 'ping')).toBeUndefined();
  expect(() => ping()).toThrow(i18n.t('missing_member', { method: 'ping' }));
});

test('事务结束后才执行的任务里再开事务，仍进入当时的事务客户端', async () => {
  const client = createClient('late-tx', true);
  const db = withDrizzleTransactionContext(client.root);
  const late = new Promise<unknown>((resolve, reject) => {
    void db.transaction(async () => {
      setTimeout(() => {
        void Promise.resolve(
          db.transaction(async () => {
            const row = await db.insert({ name: 'late' });
            return row.id;
          }),
        ).then(resolve, reject);
      }, 20);
    });
  });

  await expect(late).resolves.toBe('late-tx:tx2');
  expect(ops(client.calls, 'begin')).toHaveLength(1);
  expect(ops(client.calls, 'nested')).toHaveLength(1);
});

test('类实例保持原型，事务外能调用原型上的方法', async () => {
  class MiniClient {
    label = 'mini';

    connect(): string {
      return this.label;
    }

    transaction<R>(fn: (tx: { label: string }) => R): R {
      return fn({ label: this.label });
    }
  }

  const client = new MiniClient();
  const db = withDrizzleTransactionContext(client);
  expect(db instanceof MiniClient).toBe(true);
  expect(db.transaction((tx) => tx.label)).toBe('mini');
  expect(() => db.transaction(() => db.connect())).toThrow(
    i18n.t('root_only_inside_transaction', { method: 'connect' }),
  );
  expect(db.connect()).toBe('mini');
});

test('根客户端上的符号和数字方法在事务中不会落到事务外', async () => {
  const described = Symbol('close');
  const anonymous = Symbol();
  const root = {
    transaction(fn: (tx: object) => unknown) {
      return fn({});
    },
    [described]() {
      return 'described';
    },
    [anonymous]() {
      return 'anonymous';
    },
    [1]() {
      return 'one';
    },
  };
  const db = withDrizzleTransactionContext(root);
  db.transaction(() => {
    expect(() => db[described]()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '[close]' }),
    );
    expect(() => db[anonymous]()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '[symbol]' }),
    );
    expect(() => db[1]()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '1' }),
    );
  });
  expect(db[described]()).toBe('described');
  expect(db[anonymous]()).toBe('anonymous');
  expect(db[1]()).toBe('one');
});

test('只有根客户端上的 thenable 在事务中读取就会失败', () => {
  const pending = { then: (resolve: (value: string) => void) => resolve('root') };
  const metrics = { enabled: true };
  const root = {
    pending,
    metrics,
    transaction(fn: (tx: object) => unknown) {
      return fn({});
    },
  };
  const db = withDrizzleTransactionContext(root);
  expect(() => db.transaction(() => db.pending)).toThrow(
    i18n.t('root_only_inside_transaction', { method: 'pending' }),
  );
  db.transaction(() => {
    expect(db.metrics).toEqual({ enabled: true });
    expect('metrics' in db).toBe(true);
    expect('missing' in db).toBe(false);
  });
  expect(db.pending).toBe(pending);
});

test('事务进行中才加到根客户端上的方法不会被调用', () => {
  const client = createClient('live');
  const root = client.root as RootClient & { ping?: () => string };
  const db = withDrizzleTransactionContext(client.root) as typeof root;

  db.transaction(() => {
    root.ping = () => 'root';
    expect(() => db.ping?.()).toThrow(
      i18n.t('root_only_inside_transaction', { method: 'ping' }),
    );
  });
  expect(db.ping?.()).toBe('root');
});

test('0、false、空字符串、数组会原样读出', async () => {
  const root = {
    flag: true,
    count: 1,
    name: 'root',
    tags: ['a'],
    note: null as null,
    transaction(fn: (tx: Record<string, unknown>) => unknown) {
      return fn({
        flag: true,
        count: 1,
        name: 'root',
        tags: ['tx'],
        note: null,
      });
    },
  };
  const db = withDrizzleTransactionContext(root);
  db.transaction((tx) => {
    expect(db.flag).toBe(true);
    tx['flag'] = false;
    tx['count'] = 0;
    tx['name'] = '';
    expect(db.flag).toBe(false);
    expect(db.count).toBe(0);
    expect(db.name).toBe('');
    expect(db.tags).toEqual(['tx']);
    expect(db.note).toBeNull();
  });
  expect(db.flag).toBe(true);
  expect(db.tags).toEqual(['a']);
});

test('子代理不能被改写或删除', () => {
  const client = createClient('child');
  const db = withDrizzleTransactionContext(client.root);
  expect(() => {
    (db.$client as { extra?: number }).extra = 1;
  }).toThrow(TypeError);
  expect(() => {
    delete (db.$client as { end?: unknown }).end;
  }).toThrow(TypeError);
});

test('嵌套回调会把选项原样传下去', async () => {
  const client = createClient('zero', true);
  const db = withDrizzleTransactionContext(client.root);

  await db.transaction(async () => {
    await db.transaction(
      async () => {
        await db.insert({ name: 'inner' });
      },
      { timeout: 0 },
    );
    await db.transaction(async () => 1, { timeout: undefined });
  });

  expect(ops(client.calls, 'nested').map((call) => [call.args, call.data])).toEqual([
    [2, { timeout: 0 }],
    [2, { timeout: undefined }],
  ]);
});

test('回调里的 tx 钉在这次事务上，结束后仍走该客户端', async () => {
  const client = createClient('pin', true);
  const db = withDrizzleTransactionContext(client.root);
  let outerInsert!: RootClient['insert'];

  await db.transaction(async (tx: unknown) => {
    const outer = tx as TxClient;
    expect(outer.transaction).toBe(outer.transaction);
    expect('transaction' in outer).toBe(true);
    outerInsert = outer.insert;
    await outer.insert({ name: 'outer-direct' });
    await outer.transaction!(async (inner: unknown) => {
      await db.insert({ name: 'ambient-inner' });
      await outer.insert({ name: 'pinned-outer' });
      await (inner as TxClient).insert({ name: 'pinned-inner' });
    });
    expect(() => {
      outer.transaction!('x');
    }).toThrow(i18n.t('invalid_transaction_input'));

    const holder = { child: { ping: () => 'pong' } };
    (outer as { holder?: typeof holder }).holder = holder;
    const child = (outer as unknown as { holder: typeof holder }).holder.child;
    const marked = child as { extra?: number; ping: () => string };
    const ping = marked.ping;
    marked.extra = 2;
    expect(marked.extra).toBe(2);
    delete marked.extra;
    expect('extra' in marked).toBe(false);
    delete (outer as { holder?: typeof holder }).holder;
    expect(() => {
      (child as { extra?: number }).extra = 1;
    }).toThrow(TypeError);
    expect(() => {
      delete (child as { ping?: () => string }).ping;
    }).toThrow(TypeError);
    expect(() => ping()).toThrow(
      i18n.t('missing_member', { method: 'holder.child.ping' }),
    );
  });

  await outerInsert({ name: 'late-outer' });
  expect(ops(client.calls, 'run').map((call) => [call.id, call.data])).toEqual([
    ['pin:tx1', { name: 'outer-direct' }],
    ['pin:tx2', { name: 'ambient-inner' }],
    ['pin:tx1', { name: 'pinned-outer' }],
    ['pin:tx2', { name: 'pinned-inner' }],
    ['pin:tx1', { name: 'late-outer' }],
  ]);
});

test('嵌套回调同步抛错或收到无效客户端后，外层事务仍可用', async () => {
  const client = createClient('sync-inner', true);
  const db = withDrizzleTransactionContext(client.root);

  await db.transaction(async () => {
    expect(() =>
      db.transaction(() => {
        throw new Error('sync-inner');
      }),
    ).toThrow('sync-inner');
    const row = await db.insert({ name: 'after-sync' });
    expect(row.id).toBe('sync-inner:tx1');
  });

  const inner = {
    insert() {
      return Promise.resolve('inner');
    },
    transaction(fn: (tx: unknown) => unknown) {
      return fn(undefined);
    },
  };
  const root = {
    insert() {
      return Promise.resolve('root');
    },
    async transaction(fn: (tx: typeof inner) => unknown) {
      return fn(inner);
    },
  };
  const wrapped = withDrizzleTransactionContext(root);
  await expect(
    wrapped.transaction(async () => wrapped.transaction(async () => 'x')),
  ).rejects.toThrow(i18n.t('invalid_transaction_client'));
  await expect(wrapped.insert()).resolves.toBe('root');
});

test('嵌套事务方法自己同步抛错时，回调不会执行', async () => {
  const tx = {
    transaction() {
      throw new Error('nested-boom');
    },
    insert() {
      return Promise.resolve('inner');
    },
  };
  const root = {
    async transaction(fn: (client: typeof tx) => unknown) {
      return fn(tx);
    },
    insert() {
      return Promise.resolve('root');
    },
  };
  const db = withDrizzleTransactionContext(root);
  let called = false;
  await expect(
    db.transaction(async () => {
      await db.transaction(async () => {
        called = true;
      });
    }),
  ).rejects.toThrow('nested-boom');
  expect(called).toBe(false);
});

test('内层查询走内层客户端，结束后回到外层', async () => {
  const client = createClient('raw', true);
  const db = withDrizzleTransactionContext(client.root);

  await db.transaction(async () => {
    await db.transaction(async () => {
      await db.execute('inner');
    });
    await db.execute('outer');
  });

  expect(ops(client.calls, 'raw').map((call) => [call.id, call.data])).toEqual([
    ['raw:tx2', 'inner'],
    ['raw:tx1', 'outer'],
  ]);
});

test('没有嵌套事务方法时，tx 上不暴露 transaction', async () => {
  const client = createClient('plain');
  const db = withDrizzleTransactionContext(client.root);
  await db.transaction(async (tx: unknown) => {
    expect('transaction' in (tx as object)).toBe(false);
    expect(read(tx as object, 'transaction')).toBeUndefined();
  });
});

test('根客户端上的 thenable 与普通值可读取', async () => {
  const pending = Promise.resolve('ok');
  const root = {
    pending,
    count: 1,
    transaction(fn: (tx: { pending: Promise<string>; count: number }) => unknown) {
      return fn({ pending, count: 2 });
    },
  };
  const db = withDrizzleTransactionContext(root);
  expect(db.pending).toBe(pending);
  await db.transaction(async (tx) => {
    expect(tx.pending).toBe(pending);
    await expect(tx.pending).resolves.toBe('ok');
    expect(db.count).toBe(2);
  });
});

test('事务中根路径变成非函数时按缺失成员失败', () => {
  const root = {
    only: (() => 'x') as unknown,
    transaction(fn: (tx: object) => unknown) {
      return fn({});
    },
  };
  const db = withDrizzleTransactionContext(root) as typeof root & {
    only: () => string;
  };
  const only = db.only;
  db.transaction(() => {
    root.only = 1;
    expect(() => only()).toThrow(i18n.t('missing_member', { method: 'only' }));
  });
});

test('事务客户端路径不是对象时，绑定代理不能改写', async () => {
  const root = {
    holder: { child: 1 as unknown },
    transaction(fn: (tx: { holder: { child: unknown } }) => unknown) {
      return fn({ holder: { child: 1 } });
    },
  };
  const db = withDrizzleTransactionContext(root);
  db.transaction((tx) => {
    const child = db.holder;
    tx.holder.child = 2;
    expect(db.holder.child).toBe(2);
    tx.holder = { child: 3 };
    expect(() => {
      (child as { extra?: number }).extra = 1;
    }).toThrow(TypeError);
  });
});

test('包装真实 Drizzle 客户端后仍能查询', async () => {
  const users = pgTable('users', {
    id: integer('id').primaryKey(),
    name: text('name').notNull(),
  });
  const statements: string[] = [];
  const db = withDrizzleTransactionContext(
    drizzle(async (sql) => {
      statements.push(sql);
      return { rows: [[1, 'ada']] };
    }),
  );

  await expect(db.select().from(users)).resolves.toEqual([{ id: 1, name: 'ada' }]);
  expect(statements).toEqual(['select "id", "name" from "users"']);
  expect(db.$with('sq').as(db.select().from(users))).toBeTruthy();
});
