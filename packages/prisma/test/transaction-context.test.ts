import { expect, test } from 'vitest';
import { i18n } from '../src/i18n';
import { withPrismaTransactionContext } from '../src/transaction-context';

interface Call {
  id: string;
  op: string;
  data?: unknown;
  args?: number;
  bound?: boolean;
  self?: boolean;
}

interface Row {
  id: string;
  data: unknown;
}

interface Query extends PromiseLike<Row> {}

interface UserDelegate {
  create(data: unknown): Query;
}

interface TxClient {
  id: string;
  depth: string;
  user: UserDelegate;
  $queryRaw(sql: unknown): Promise<unknown>;
  $transaction?(input: unknown, options?: unknown): Promise<unknown>;
  pending?: PromiseLike<string>;
  meta?: { role: string };
  note?: null;
  ping?: () => string;
}

interface RootClient {
  id: string;
  version: number;
  tags: string[];
  note: null;
  user: UserDelegate;
  $metrics: {
    enabled: boolean;
    flush(): string;
  };
  $queryRaw(sql: unknown): Promise<unknown>;
  $connect(): Promise<void>;
  $transaction(input: unknown, options?: unknown): Promise<unknown>;
}

const isFail = (data: unknown): boolean => {
  if (!data || typeof data !== 'object' || !('fail' in data)) return false;
  return data.fail === true;
};

const lazyRow = (id: string, data: unknown, onRun: () => void): Query => {
  let task: Promise<Row> | undefined;
  return {
    then(onFulfilled, onRejected) {
      task ??= Promise.resolve().then(() => {
        if (isFail(data)) throw new Error('fail');
        onRun();
        return { id, data };
      });
      return task.then(onFulfilled, onRejected);
    },
  };
};

const createClient = (id: string, nested = false) => {
  const calls: Call[] = [];
  let seq = 0;

  const makeUser = (clientId: string): UserDelegate => {
    const user: UserDelegate = {
      create(data: unknown) {
        calls.push({ id: clientId, op: 'bind', data, bound: this === user });
        return lazyRow(clientId, data, () => {
          calls.push({ id: clientId, op: 'run', data });
        });
      },
    };
    return user;
  };

  const makeTx = (allowNested: boolean): TxClient => {
    const txId = `${id}:tx${++seq}`;
    const tx: TxClient = {
      id: txId,
      depth: txId,
      user: makeUser(txId),
      $queryRaw(sql: unknown) {
        calls.push({ id: txId, op: 'raw', data: sql });
        return Promise.resolve(sql);
      },
    };
    if (allowNested) {
      tx.$transaction = function (this: TxClient, input: unknown) {
        calls.push({
          id: txId,
          op: 'nested',
          args: arguments.length,
          data: arguments.length > 1 ? arguments[1] : undefined,
          self: this === tx,
        });
        if (typeof input === 'function') return Promise.resolve(input(makeTx(true)));
        if (Array.isArray(input)) {
          calls.push({ id: txId, op: 'nested-batch' });
          return Promise.all(input);
        }
        throw new Error('bad nested');
      };
    }
    return tx;
  };

  const root: RootClient = {
    id,
    version: 1,
    tags: ['a'],
    note: null,
    user: makeUser(id),
    $metrics: {
      enabled: true,
      flush() {
        calls.push({ id, op: 'flush' });
        return 'flushed';
      },
    },
    $queryRaw(sql: unknown) {
      calls.push({ id, op: 'raw', data: sql });
      return Promise.resolve(sql);
    },
    $connect() {
      calls.push({ id, op: 'connect' });
      return Promise.resolve();
    },
    $transaction(input: unknown) {
      calls.push({
        id,
        op: 'begin',
        args: arguments.length,
        data: arguments.length > 1 ? arguments[1] : undefined,
      });
      if (typeof input === 'function') {
        const tx = makeTx(nested);
        try {
          return Promise.resolve(input(tx)).then(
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
      }
      if (Array.isArray(input)) {
        calls.push({ id, op: 'batch', data: input.length });
        return Promise.all(input);
      }
      throw new Error('bad transaction');
    },
  };

  return { root, calls };
};

const ops = (calls: Call[], op: string) => calls.filter((call) => call.op === op);

const read = (target: object, key: PropertyKey): unknown => Reflect.get(target, key);

test('事务回调里访问原客户端会走事务，回调结束后回到根客户端', async () => {
  const client = createClient('main');
  const prisma = withPrismaTransactionContext(client.root);
  const create = prisma.user.create;

  expect(prisma.user).toBe(prisma.user);
  expect(prisma.user.create).toBe(create);
  expect(read(prisma, 'then')).toBeUndefined();
  expect('then' in prisma).toBe(false);
  expect('$transaction' in prisma).toBe(true);
  expect('$connect' in prisma).toBe(true);
  expect('nope' in prisma).toBe(false);
  expect(prisma.version).toBe(1);
  expect(prisma.note).toBeNull();
  expect(prisma.tags).toEqual(['a']);

  const value = await prisma.$transaction(async (tx: unknown) => {
    const current = tx as TxClient;
    expect(current.id).toBe('main:tx1');
    expect('$transaction' in current).toBe(false);
    expect(read(current, '$transaction')).toBeUndefined();
    expect('$connect' in prisma).toBe(true);
    expect('depth' in prisma).toBe(true);
    expect(read(prisma, 'depth')).toBe('main:tx1');
    expect(prisma.version).toBe(1);
    expect(prisma.note).toBeNull();
    expect(prisma.tags).toEqual(['a']);
    expect(prisma.$metrics.enabled).toBe(true);
    await current.user.create({ name: 'explicit' });
    await create({ name: 'ambient' });
    await prisma.$queryRaw('select 1');
    return 42;
  });

  expect(value).toBe(42);
  await prisma.user.create({ name: 'after' });
  await prisma.$connect();

  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual([
    'main:tx1',
    'main:tx1',
    'main',
  ]);
  expect(ops(client.calls, 'raw').map((call) => call.id)).toEqual(['main:tx1']);
  expect(ops(client.calls, 'connect')).toHaveLength(1);
  expect(
    client.calls.filter((call) => call.op === 'bind').every((call) => call.bound),
  ).toBe(true);
  expect(ops(client.calls, 'begin')[0]?.args).toBe(1);
  expect(ops(client.calls, 'commit')).toHaveLength(1);
});

test('包装同一客户端始终返回同一个代理，两个客户端的事务互不影响', async () => {
  const first = createClient('a');
  const second = createClient('b');
  const a = withPrismaTransactionContext(first.root);
  const b = withPrismaTransactionContext(second.root);
  expect(withPrismaTransactionContext(first.root)).toBe(a);
  expect(withPrismaTransactionContext(a)).toBe(a);

  await a.$transaction(async () => {
    await b.user.create({ name: 'b' });
    await a.user.create({ name: 'a' });
  });

  expect(ops(second.calls, 'run').map((call) => call.id)).toEqual(['b']);
  expect(ops(first.calls, 'run').map((call) => call.id)).toEqual(['a:tx1']);
});

test('并发事务各自使用自己的客户端', async () => {
  const client = createClient('parallel');
  const prisma = withPrismaTransactionContext(client.root);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  const [first, second] = await Promise.all([
    prisma.$transaction(async () => {
      await gate;
      const row = await prisma.user.create({ name: 'a' });
      return row.id;
    }),
    prisma.$transaction(async () => {
      const row = await prisma.user.create({ name: 'b' });
      release();
      return row.id;
    }),
  ]);

  expect(first).not.toBe(second);
  expect(new Set([first, second])).toEqual(new Set(['parallel:tx1', 'parallel:tx2']));
});

test('回调抛错会回滚并离开事务上下文', async () => {
  const client = createClient('boom');
  const prisma = withPrismaTransactionContext(client.root);

  await expect(
    prisma.$transaction(async () => {
      await prisma.user.create({ name: 'in' });
      throw new Error('boom');
    }),
  ).rejects.toThrow('boom');
  await expect(
    prisma.$transaction(() => {
      throw new Error('sync');
    }),
  ).rejects.toThrow('sync');
  await prisma.user.create({ name: 'after' });

  expect(ops(client.calls, 'rollback')).toHaveLength(2);
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual(['boom:tx1', 'boom']);
});

test('事务回调拿到无效客户端时失败', async () => {
  const root = {
    user: {
      create: () => Promise.resolve('root'),
    },
    $transaction(fn: (tx: unknown) => unknown) {
      return Promise.resolve(fn(null));
    },
  };
  const prisma = withPrismaTransactionContext(root);
  await expect(prisma.$transaction(async () => 'x')).rejects.toThrow(
    i18n.t('invalid_transaction_client'),
  );
  await expect(prisma.user.create()).resolves.toBe('root');
});

test('事务选项会原样传给根客户端，未传入时不会多给一个参数', async () => {
  const client = createClient('opts');
  const prisma = withPrismaTransactionContext(client.root);
  const options = { timeout: 10, isolationLevel: 'Serializable' };

  await prisma.$transaction(async () => 1, options);
  await prisma.$transaction(async () => 1, null as unknown as undefined);
  await prisma.$transaction([prisma.user.create({ name: 'a' })], {
    isolationLevel: 'Serializable',
  });

  const begins = ops(client.calls, 'begin');
  expect(begins[0]?.args).toBe(2);
  expect(begins[0]?.data).toEqual(options);
  expect(begins[1]?.args).toBe(2);
  expect(begins[1]?.data).toBeNull();
  expect(begins[2]?.data).toEqual({ isolationLevel: 'Serializable' });
  expect(ops(client.calls, 'batch')).toHaveLength(1);
  expect(client.calls.map((call) => call.op)).toContain('begin');
  expect(client.calls.findIndex((call) => call.op === 'begin')).toBeLessThan(
    client.calls.findIndex((call) => call.op === 'run'),
  );
});

test('根客户端同步抛错会变成拒绝', async () => {
  const client = createClient('sync-begin');
  const prisma = withPrismaTransactionContext(client.root);
  await expect(prisma.$transaction('nope')).rejects.toThrow('bad transaction');
});

test('没有事务方法的客户端直接失败；删掉事务方法后调用也会失败', async () => {
  expect(() =>
    // @ts-expect-error 没有事务方法
    withPrismaTransactionContext({}),
  ).toThrow(i18n.t('missing_transaction'));

  const client = createClient('gone');
  const prisma = withPrismaTransactionContext(client.root);
  delete (client.root as { $transaction?: unknown }).$transaction;
  await expect(prisma.$transaction(async () => 1)).rejects.toThrow(
    i18n.t('missing_transaction'),
  );
});

test('只有 transaction、没有 $transaction 时直接失败', () => {
  expect(() =>
    withPrismaTransactionContext({
      // @ts-expect-error 没有 $transaction
      transaction(fn: (tx: object) => Promise<unknown>) {
        return Promise.resolve(fn({}));
      },
    }),
  ).toThrow(i18n.t('missing_transaction'));
});

test('名为 transaction 的模型不会被 $transaction 客户端当成事务入口', async () => {
  const calls: string[] = [];
  const tx = {
    transaction(data: string) {
      calls.push(`tx:${data}`);
      return data;
    },
  };
  const root = {
    transaction(data: string) {
      calls.push(`root:${data}`);
      return data;
    },
    $transaction(fn: (client: typeof tx) => Promise<unknown>) {
      return Promise.resolve(fn(tx));
    },
  };
  const prisma = withPrismaTransactionContext(root);
  await prisma.$transaction(async () => {
    expect(prisma.transaction('a')).toBe('a');
  });
  expect(prisma.transaction('b')).toBe('b');
  expect(calls).toEqual(['tx:a', 'root:b']);
});

test('事务客户端没有嵌套事务方法时直接失败', async () => {
  const client = createClient('no-nest');
  const prisma = withPrismaTransactionContext(client.root);
  let called = false;

  await expect(
    prisma.$transaction(async () => {
      await prisma.$transaction(async () => {
        called = true;
      });
    }),
  ).rejects.toThrow(i18n.t('nested_transaction_unsupported'));
  await expect(prisma.$transaction(async () => prisma.$transaction([]))).rejects.toThrow(
    i18n.t('nested_transaction_unsupported'),
  );

  expect(called).toBe(false);
  expect(ops(client.calls, 'run')).toHaveLength(0);
  expect(ops(client.calls, 'begin')).toHaveLength(2);
  expect(ops(client.calls, 'rollback')).toHaveLength(2);

  await prisma.user.create({ name: 'after' });
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual(['no-nest']);
});

test('已打开的事务里拒绝数组形式，随后的查询仍走当前事务', async () => {
  const client = createClient('seq', true);
  const prisma = withPrismaTransactionContext(client.root);
  const arrays: unknown[] = [[prisma.user.create({ name: 'skip' })], [], [1]];

  await prisma.$transaction(async () => {
    await expect(
      prisma.$transaction(arrays[0] as [], { isolationLevel: 'Serializable' }),
    ).rejects.toThrow(i18n.t('nested_transaction_array'));
    await expect(
      prisma.$transaction(arrays[1] as [], 1 as unknown as undefined),
    ).rejects.toThrow(i18n.t('nested_transaction_array'));
    await expect(prisma.$transaction('x' as unknown as () => never)).rejects.toThrow(
      i18n.t('invalid_transaction_input'),
    );
    await expect(prisma.$transaction(arrays[2] as [])).rejects.toThrow(
      i18n.t('nested_transaction_array'),
    );
    for (const options of [
      { maxWait: 0 },
      { timeout: 0 },
      { isolationLevel: '' },
      null,
      {},
    ]) {
      await expect(
        prisma.$transaction(
          [prisma.user.create({ name: 'skip' })],
          options as unknown as undefined,
        ),
      ).rejects.toThrow(i18n.t('nested_transaction_array'));
    }
    await expect(
      prisma.$transaction([], { timeout: undefined } as { timeout?: number }),
    ).rejects.toThrow(i18n.t('nested_transaction_array'));
    const row = await prisma.user.create({ name: 'after' });
    expect(row.id).toBe('seq:tx1');
  });

  await expect(prisma.$transaction([])).resolves.toEqual([]);
  expect(ops(client.calls, 'run').map((call) => call.data)).toEqual([{ name: 'after' }]);
  expect(ops(client.calls, 'nested')).toHaveLength(0);
  expect(ops(client.calls, 'nested-batch')).toHaveLength(0);
});

test('事务客户端支持嵌套时，内层回调使用新的客户端并在结束后恢复外层', async () => {
  const client = createClient('save', true);
  const prisma = withPrismaTransactionContext(client.root);

  await prisma.$transaction(async () => {
    await prisma.user.create({ name: 'outer-before' });
    await prisma.$transaction(async (inner: unknown) => {
      expect((inner as TxClient).id).toBe('save:tx2');
      await prisma.user.create({ name: 'inner' });
      await prisma.$transaction(
        async () => {
          await prisma.user.create({ name: 'deeper' });
        },
        { timeout: 5 },
      );
    });
    await prisma.user.create({ name: 'outer-after' });
  });

  expect(ops(client.calls, 'run').map((call) => [call.id, call.data])).toEqual([
    ['save:tx1', { name: 'outer-before' }],
    ['save:tx2', { name: 'inner' }],
    ['save:tx3', { name: 'deeper' }],
    ['save:tx1', { name: 'outer-after' }],
  ]);
  expect(
    ops(client.calls, 'nested').map((call) => [call.id, call.args, call.self]),
  ).toEqual([
    ['save:tx1', 1, true],
    ['save:tx2', 2, true],
  ]);
  expect(ops(client.calls, 'nested-batch')).toHaveLength(0);
  expect(ops(client.calls, 'begin')).toHaveLength(1);
});

test('内层事务失败被外层捕获后，后续查询仍走外层事务', async () => {
  const client = createClient('resume', true);
  const prisma = withPrismaTransactionContext(client.root);

  await prisma.$transaction(async () => {
    await prisma.user.create({ name: 'before' });
    await expect(
      prisma.$transaction(async () => {
        await prisma.user.create({ name: 'inner' });
        throw new Error('inner');
      }),
    ).rejects.toThrow('inner');
    await prisma.user.create({ name: 'after' });
    await prisma.$transaction(async () => {
      await prisma.user.create({ name: 'next' });
    });
  });

  expect(ops(client.calls, 'run').map((call) => [call.id, call.data])).toEqual([
    ['resume:tx1', { name: 'before' }],
    ['resume:tx2', { name: 'inner' }],
    ['resume:tx1', { name: 'after' }],
    ['resume:tx3', { name: 'next' }],
  ]);
  expect(ops(client.calls, 'commit')).toHaveLength(1);
  expect(ops(client.calls, 'rollback')).toHaveLength(0);
});

test('只有根客户端才有的方法在事务中会失败', async () => {
  const client = createClient('root-only');
  const prisma = withPrismaTransactionContext(client.root);
  const connect = prisma.$connect;
  const flush = prisma.$metrics.flush;

  Object.assign(client.root, {
    pendingOnRoot: { then: (resolve: (value: string) => void) => resolve('root') },
  });

  await prisma.$transaction(async (tx: unknown) => {
    const current = tx as TxClient;
    const pending = {
      then(onFulfilled?: (value: string) => unknown) {
        return Promise.resolve('pending').then(onFulfilled);
      },
    };
    current.pending = pending as PromiseLike<string>;
    expect(current.pending).toBe(pending);
    expect(read(prisma, 'pending')).toBe(pending);
    current.meta = { role: 'tx' };
    expect(read(read(prisma, 'meta') as object, 'role')).toBe('tx');
    current.note = null;
    expect(read(prisma, 'note')).toBeNull();

    expect(() => connect()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '$connect' }),
    );
    expect(() => flush()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '$metrics.flush' }),
    );
    expect(() => read(prisma, 'pendingOnRoot')).toThrow(
      i18n.t('root_only_inside_transaction', { method: 'pendingOnRoot' }),
    );
  });

  await expect(connect()).resolves.toBeUndefined();
  expect(flush()).toBe('flushed');
});

test('事务外调用已消失的方法会失败，另一个事务里也不会误用上一笔事务的方法', async () => {
  const client = createClient('missing');
  const prisma = withPrismaTransactionContext(client.root);
  const create = prisma.user.create;
  Reflect.deleteProperty(client.root.user, 'create');
  expect(() => create({ name: 'a' })).toThrow(
    i18n.t('missing_member', { method: 'user.create' }),
  );

  let ping!: () => string;
  await prisma.$transaction(async (tx: unknown) => {
    const current = tx as TxClient;
    current.ping = () => 'pong';
    ping = read(prisma, 'ping') as () => string;
    expect('ping' in prisma).toBe(true);
    expect(ping()).toBe('pong');
  });
  expect('ping' in prisma).toBe(false);
  expect(read(prisma, 'ping')).toBeUndefined();
  expect(() => ping()).toThrow(i18n.t('missing_member', { method: 'ping' }));
  await prisma.$transaction(async () => {
    expect(() => ping()).toThrow(i18n.t('missing_member', { method: 'ping' }));
    expect(read(prisma, 'ping')).toBeUndefined();
  });
});

test('事务里临时出现的对象和函数不会留在代理上，下一笔事务用自己的', async () => {
  const client = createClient('ephemeral');
  const prisma = withPrismaTransactionContext(client.root);
  const user = prisma.user;
  const create = prisma.user.create;

  let meta!: object;
  let ping!: () => string;
  await prisma.$transaction(async (tx: unknown) => {
    const shaped = tx as {
      meta: { role: string; token?: string };
      note: { role: string } | null;
      ping: () => string;
      user: UserDelegate & { detail?: { id: number; token?: string } };
    };
    shaped.meta = { role: 'first', token: 'a' };
    shaped.user.detail = { id: 1, token: 'a' };
    shaped.note = { role: 'tx' };
    shaped.ping = () => 'first';

    meta = read(prisma, 'meta') as object;
    ping = read(prisma, 'ping') as () => string;
    expect(read(meta, 'role')).toBe('first');
    expect(read(meta, 'token')).toBe('a');
    expect(Object.keys(meta).sort()).toEqual(['role', 'token']);
    expect(read(read(prisma.user, 'detail') as object, 'id')).toBe(1);
    expect(read(read(prisma, 'note') as object, 'role')).toBe('tx');
    expect(ping()).toBe('first');
    expect(prisma.user).toBe(user);
    expect(prisma.user.create).toBe(create);
  });

  expect('meta' in prisma).toBe(false);
  expect(read(prisma, 'meta')).toBeUndefined();
  expect('detail' in prisma.user).toBe(false);
  expect(read(prisma.user, 'detail')).toBeUndefined();
  expect('ping' in prisma).toBe(false);
  expect(read(prisma, 'ping')).toBeUndefined();
  expect(prisma.note).toBeNull();
  expect(prisma.user).toBe(user);
  expect(prisma.user.create).toBe(create);
  expect(() => ping()).toThrow(i18n.t('missing_member', { method: 'ping' }));

  await prisma.$transaction(async (tx: unknown) => {
    const shaped = tx as {
      meta: { role: string };
      note: { role: string } | null;
      ping: () => string;
      user: UserDelegate & { detail?: { id: number } };
    };
    shaped.meta = { role: 'second' };
    shaped.user.detail = { id: 2 };
    shaped.note = { role: 'next' };
    shaped.ping = () => 'second';

    const again = read(prisma, 'meta') as object;
    expect(again).not.toBe(meta);
    expect(read(again, 'role')).toBe('second');
    expect(read(again, 'token')).toBeUndefined();
    expect(Object.keys(again)).toEqual(['role']);
    expect(read(meta, 'role')).toBe('second');
    expect(read(meta, 'token')).toBeUndefined();
    expect(read(read(prisma.user, 'detail') as object, 'id')).toBe(2);
    expect(read(read(prisma.user, 'detail') as object, 'token')).toBeUndefined();
    expect(read(read(prisma, 'note') as object, 'role')).toBe('next');
    expect(ping()).toBe('second');
    const nextPing = read(prisma, 'ping') as () => string;
    expect(nextPing).not.toBe(ping);
    expect(nextPing()).toBe('second');
  });

  expect(read(prisma, 'meta')).toBeUndefined();
  expect(read(prisma.user, 'detail')).toBeUndefined();
  expect(read(prisma, 'ping')).toBeUndefined();
  expect(prisma.note).toBeNull();
  expect(() => ping()).toThrow(i18n.t('missing_member', { method: 'ping' }));
});

test('事务里启动、结束后才执行的任务仍看到那个事务客户端', async () => {
  const client = createClient('timer');
  const prisma = withPrismaTransactionContext(client.root);
  const late = new Promise<string>((resolve, reject) => {
    void prisma.$transaction(async () => {
      await new Promise((done) => {
        setTimeout(done, 10);
      });
      await prisma.user.create({ name: 'inside' });
      setTimeout(() => {
        void prisma.user.create({ name: 'late' }).then((row) => resolve(row.id), reject);
      }, 20);
    });
  });

  await expect(late).resolves.toBe('timer:tx1');
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual([
    'timer:tx1',
    'timer:tx1',
  ]);
});

test('事务结束后才执行的任务里再开事务，仍进入当时的事务客户端', async () => {
  const client = createClient('late-tx', true);
  const prisma = withPrismaTransactionContext(client.root);
  const late = new Promise<unknown>((resolve, reject) => {
    void prisma.$transaction(async () => {
      setTimeout(() => {
        void prisma
          .$transaction(async () => {
            const row = await prisma.user.create({ name: 'late' });
            return row.id;
          })
          .then(resolve, reject);
      }, 20);
    });
  });

  await expect(late).resolves.toBe('late-tx:tx2');
  expect(ops(client.calls, 'begin')).toHaveLength(1);
  expect(ops(client.calls, 'nested')).toHaveLength(1);
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual(['late-tx:tx2']);
});

test('不能改写或删除代理上的属性', () => {
  const client = createClient('frozen');
  const prisma = withPrismaTransactionContext(client.root);
  expect(() => {
    (prisma as { version: number }).version = 2;
  }).toThrow(TypeError);
  expect(() => {
    delete (prisma as { version?: number }).version;
  }).toThrow(TypeError);
  expect(client.root.version).toBe(1);
  expect(prisma instanceof Object).toBe(true);
});

test('类实例保持原型，事务外能调用原型上的方法', async () => {
  class MiniClient {
    label = 'mini';

    $connect(): string {
      return this.label;
    }

    $transaction<R>(fn: (tx: { label: string }) => Promise<R>): Promise<R> {
      return fn({ label: this.label });
    }
  }

  const client = new MiniClient();
  const prisma = withPrismaTransactionContext(client);
  expect(prisma instanceof MiniClient).toBe(true);
  await expect(prisma.$transaction(async (tx) => tx.label)).resolves.toBe('mini');
  await expect(prisma.$transaction(async () => prisma.$connect())).rejects.toThrow(
    i18n.t('root_only_inside_transaction', { method: '$connect' }),
  );
  expect(prisma.$connect()).toBe('mini');
});

test('根客户端上的符号和数字方法在事务中不会落到事务外', async () => {
  const described = Symbol('close');
  const anonymous = Symbol();
  const root = {
    $transaction(fn: (tx: object) => Promise<unknown>) {
      return Promise.resolve(fn({}));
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
  const prisma = withPrismaTransactionContext(root);
  await prisma.$transaction(async () => {
    expect(() => prisma[described]()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '[close]' }),
    );
    expect(() => prisma[anonymous]()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '[symbol]' }),
    );
    expect(() => prisma[1]()).toThrow(
      i18n.t('root_only_inside_transaction', { method: '1' }),
    );
  });
  expect(prisma[described]()).toBe('described');
  expect(prisma[anonymous]()).toBe('anonymous');
  expect(prisma[1]()).toBe('one');
});

test('只有根客户端上的 thenable 在事务中读取就会失败', async () => {
  const pending = { then: (resolve: (value: string) => void) => resolve('root') };
  const root = {
    pending,
    $transaction(fn: (tx: object) => Promise<unknown>) {
      return Promise.resolve(fn({}));
    },
  };
  const prisma = withPrismaTransactionContext(root);
  await expect(prisma.$transaction(async () => prisma.pending)).rejects.toThrow(
    i18n.t('root_only_inside_transaction', { method: 'pending' }),
  );
  expect(prisma.pending).toBe(pending);
});

test('$extends 的结果单独包装，不会加入当前这次事务', async () => {
  const calls: string[] = [];
  const extended = {
    id: 'ext',
    user: {
      create(data: string) {
        calls.push(`ext:${data}`);
        return Promise.resolve(data);
      },
    },
    $transaction(this: { id: string }, fn: (tx: { id: string }) => Promise<unknown>) {
      return Promise.resolve(fn(this));
    },
  };
  const root = {
    id: 'root',
    user: {
      create(data: string) {
        calls.push(`root:${data}`);
        return Promise.resolve(data);
      },
    },
    $transaction(fn: (tx: object) => Promise<unknown>) {
      return Promise.resolve(fn({ id: 'root-tx' }));
    },
    $extends(this: object, ext: unknown) {
      calls.push(this === root ? 'self' : 'other');
      calls.push(JSON.stringify(ext));
      return extended;
    },
  };
  const prisma = withPrismaTransactionContext(root);
  expect('$extends' in prisma).toBe(true);
  const next = prisma.$extends({ name: 'audit' });
  expect(withPrismaTransactionContext(next)).toBe(next);

  await prisma.$transaction(async () => {
    await next.user.create('x');
    const again = prisma.$extends({ name: 'inside' });
    await again.user.create('y');
  });
  await next.$transaction(async () => {
    await next.user.create('z');
  });

  expect(calls).toEqual([
    'self',
    '{"name":"audit"}',
    'ext:x',
    'self',
    '{"name":"inside"}',
    'ext:y',
    'ext:z',
  ]);
});

test('$extends 必须返回客户端对象，方法消失后调用会失败', () => {
  const root = {
    $transaction: (fn: (tx: object) => Promise<unknown>) => Promise.resolve(fn({})),
    $extends(value: unknown) {
      return value;
    },
  };
  const prisma = withPrismaTransactionContext(root);
  expect(() => prisma.$extends(1)).toThrow(i18n.t('invalid_extends_result'));
  expect(() => prisma.$extends(null)).toThrow(i18n.t('invalid_extends_result'));
  expect(() => prisma.$extends([])).toThrow(i18n.t('invalid_extends_result'));
  expect(() => prisma.$extends({})).toThrow(i18n.t('missing_transaction'));

  const extend = prisma.$extends;
  Reflect.deleteProperty(root, '$extends');
  expect(() => extend(root)).toThrow(i18n.t('missing_member', { method: '$extends' }));
});

test('查询在调用时绑定客户端，之后在事务内外 await 都不会改绑', async () => {
  const client = createClient('bind');
  const prisma = withPrismaTransactionContext(client.root);
  const outside = prisma.user.create({ name: 'outside' });
  let inside!: Query;

  await prisma.$transaction(async () => {
    inside = prisma.user.create({ name: 'inside' });
    await outside;
  });
  await inside;

  expect(ops(client.calls, 'run').map((call) => [call.id, call.data])).toEqual([
    ['bind', { name: 'outside' }],
    ['bind:tx1', { name: 'inside' }],
  ]);
});

test('从一个客户端上取出的方法，不会进入另一个客户端的事务', async () => {
  const first = createClient('a');
  const second = createClient('b');
  const a = withPrismaTransactionContext(first.root);
  const createA = a.user.create;

  await withPrismaTransactionContext(second.root).$transaction(async () => {
    await createA({ name: 'a' });
  });

  expect(ops(first.calls, 'run').map((call) => call.id)).toEqual(['a']);
  expect(ops(second.calls, 'run')).toHaveLength(0);
});

test('事务进行中才加到根客户端上的方法不会被调用', async () => {
  const client = createClient('live');
  const root = client.root as RootClient & { ping?: () => string };
  const prisma = withPrismaTransactionContext(client.root) as typeof root;

  await prisma.$transaction(async () => {
    root.ping = () => 'root';
    expect(() => prisma.ping?.()).toThrow(
      i18n.t('root_only_inside_transaction', { method: 'ping' }),
    );
  });
  expect(prisma.ping?.()).toBe('root');
});

test('0、false、空字符串会原样读出', async () => {
  const client = createClient('falsy');
  const root = client.root as RootClient & { flag: boolean; count: number; name: string };
  root.flag = true;
  root.count = 1;
  root.name = 'root';
  const prisma = withPrismaTransactionContext(client.root) as typeof root;

  await prisma.$transaction(async (tx: unknown) => {
    const current = tx as TxClient & { flag: boolean; count: number; name: string };
    expect(prisma.flag).toBe(true);
    expect(prisma.count).toBe(1);
    expect(prisma.name).toBe('root');
    current.flag = false;
    current.count = 0;
    current.name = '';
    expect(prisma.flag).toBe(false);
    expect(prisma.count).toBe(0);
    expect(prisma.name).toBe('');
  });

  expect(prisma.flag).toBe(true);
  expect(prisma.count).toBe(1);
  expect(prisma.name).toBe('root');
});

test('模型代理不能被改写或删除', async () => {
  const client = createClient('child');
  const prisma = withPrismaTransactionContext(client.root);

  expect(() => {
    (prisma.user as { extra?: number }).extra = 1;
  }).toThrow(TypeError);
  expect(() => {
    delete (prisma.user as { create?: unknown }).create;
  }).toThrow(TypeError);

  await prisma.$transaction(async (tx: unknown) => {
    expect(() => {
      (prisma.user as { extra?: number }).extra = 1;
    }).toThrow(TypeError);
    expect('extra' in (tx as TxClient).user).toBe(false);
  });
  expect(client.root.user.create).toBeTypeOf('function');
});

test('嵌套回调会把 0 和显式 undefined 的选项原样传下去', async () => {
  const client = createClient('zero', true);
  const prisma = withPrismaTransactionContext(client.root);

  await prisma.$transaction(async () => {
    await prisma.$transaction(
      async () => {
        await prisma.user.create({ name: 'inner' });
      },
      { maxWait: 0, timeout: 0 },
    );
    await prisma.$transaction(async () => 1, { timeout: undefined });
  });

  expect(ops(client.calls, 'nested').map((call) => [call.args, call.data])).toEqual([
    [2, { maxWait: 0, timeout: 0 }],
    [2, { timeout: undefined }],
  ]);
  expect(ops(client.calls, 'run').map((call) => call.id)).toEqual(['zero:tx2']);
});

test('回调里的 tx 钉在这次事务上，结束后仍走该客户端', async () => {
  const client = createClient('pin', true);
  const prisma = withPrismaTransactionContext(client.root);
  let outerCreate!: UserDelegate['create'];
  let innerCreate!: UserDelegate['create'];

  await prisma.$transaction(async (tx: unknown) => {
    const outer = tx as TxClient;
    expect(outer.$transaction).toBe(outer.$transaction);
    expect('$transaction' in outer).toBe(true);
    outerCreate = outer.user.create;
    await outer.user.create({ name: 'outer-direct' });
    await outer.$transaction!(async (inner: unknown) => {
      const current = inner as TxClient;
      innerCreate = current.user.create;
      await prisma.user.create({ name: 'ambient-inner' });
      await outer.user.create({ name: 'pinned-outer' });
      await current.user.create({ name: 'pinned-inner' });
    });
    await expect(
      outer.$transaction!(async () => {
        await prisma.user.create({ name: 'rolled' });
        throw new Error('inner');
      }),
    ).rejects.toThrow('inner');
    await prisma.user.create({ name: 'ambient-outer' });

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
    (outer as { holder?: unknown }).holder = { child: 1 };
    expect(() => {
      (child as { extra?: number }).extra = 1;
    }).toThrow(TypeError);
    expect(() => {
      delete (child as { ping?: () => string }).ping;
    }).toThrow(TypeError);
  });

  await outerCreate({ name: 'late-outer' });
  await innerCreate({ name: 'late-inner' });

  expect(ops(client.calls, 'run').map((call) => [call.id, call.data])).toEqual([
    ['pin:tx1', { name: 'outer-direct' }],
    ['pin:tx2', { name: 'ambient-inner' }],
    ['pin:tx1', { name: 'pinned-outer' }],
    ['pin:tx2', { name: 'pinned-inner' }],
    ['pin:tx3', { name: 'rolled' }],
    ['pin:tx1', { name: 'ambient-outer' }],
    ['pin:tx1', { name: 'late-outer' }],
    ['pin:tx2', { name: 'late-inner' }],
  ]);
  expect(ops(client.calls, 'nested').map((call) => [call.id, call.self])).toEqual([
    ['pin:tx1', true],
    ['pin:tx1', true],
  ]);
});

test('嵌套回调同步抛错或收到无效客户端后，外层事务仍可用', async () => {
  const client = createClient('sync-inner', true);
  const prisma = withPrismaTransactionContext(client.root);

  await prisma.$transaction(async () => {
    await expect(
      prisma.$transaction(() => {
        throw new Error('sync-inner');
      }),
    ).rejects.toThrow('sync-inner');
    const row = await prisma.user.create({ name: 'after-sync' });
    expect(row.id).toBe('sync-inner:tx1');
  });

  const calls: string[] = [];
  const inner = {
    user: {
      create() {
        calls.push('inner');
        return Promise.resolve('inner');
      },
    },
    $transaction(fn: (tx: unknown) => unknown) {
      return fn(undefined);
    },
  };
  const root = {
    user: {
      create() {
        calls.push('root');
        return Promise.resolve('root');
      },
    },
    $transaction(fn: (tx: typeof inner) => unknown) {
      calls.push('begin');
      return Promise.resolve()
        .then(() => fn(inner))
        .then(
          (value) => value,
          (error: unknown) => {
            calls.push('rollback');
            throw error;
          },
        );
    },
  };
  const wrapped = withPrismaTransactionContext(root);
  await expect(
    wrapped.$transaction(async () => wrapped.$transaction(async () => 'x')),
  ).rejects.toThrow(i18n.t('invalid_transaction_client'));
  await expect(
    wrapped.$transaction(async () => {
      throw 0;
    }),
  ).rejects.toBe(0);
  await expect(wrapped.user.create()).resolves.toBe('root');
  expect(calls).toEqual(['begin', 'rollback', 'begin', 'rollback', 'root']);
});

test('嵌套事务方法自己同步抛错时，回调不会执行', async () => {
  const calls: string[] = [];
  const tx = {
    $transaction() {
      throw new Error('mongo');
    },
    user: {
      create() {
        calls.push('inner');
        return Promise.resolve('inner');
      },
    },
  };
  const root = {
    $transaction(fn: (client: typeof tx) => unknown) {
      return Promise.resolve(fn(tx)).then(
        (value) => value,
        (error: unknown) => {
          calls.push('rollback');
          throw error;
        },
      );
    },
    user: {
      create() {
        calls.push('root');
        return Promise.resolve('root');
      },
    },
  };
  const prisma = withPrismaTransactionContext(root);
  let called = false;

  await expect(
    prisma.$transaction(async () => {
      await prisma.$transaction(async () => {
        called = true;
      });
      await prisma.user.create();
    }),
  ).rejects.toThrow('mongo');
  await expect(prisma.user.create()).resolves.toBe('root');

  expect(called).toBe(false);
  expect(calls).toEqual(['rollback', 'root']);
});

test('内层原始查询走内层客户端，结束后回到外层', async () => {
  const client = createClient('raw', true);
  const prisma = withPrismaTransactionContext(client.root);

  await prisma.$transaction(async () => {
    await prisma.$transaction(async () => {
      await prisma.$queryRaw('inner');
    });
    await prisma.$queryRaw('outer');
  });

  expect(ops(client.calls, 'raw').map((call) => [call.id, call.data])).toEqual([
    ['raw:tx2', 'inner'],
    ['raw:tx1', 'outer'],
  ]);
});
