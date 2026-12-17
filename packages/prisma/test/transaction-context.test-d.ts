import { type TypeEqual, expectType } from 'ts-expect';
import { withPrismaTransactionContext } from '../src/transaction-context';

interface Tx {
  readonly id: string;
}

interface Db {
  user: {
    create(data: { readonly name: string }): Promise<{ readonly id: number }>;
  };
  $connect(): Promise<void>;
  $transaction<R>(fn: (tx: Tx) => Promise<R>, options?: { timeout?: number }): Promise<R>;
  $transaction<P extends readonly PromiseLike<unknown>[]>(
    queries: [...P],
    options?: { isolationLevel?: 'Serializable' },
  ): Promise<{ [I in keyof P]: Awaited<P[I]> }>;
}

declare const db: Db;

const wrapped = withPrismaTransactionContext(db);
expectType<TypeEqual<typeof wrapped, Db>>(true);

const created = await wrapped.$transaction(async (tx) => {
  expectType<TypeEqual<typeof tx, Tx>>(true);
  return wrapped.user.create({ name: 'a' });
});
expectType<TypeEqual<typeof created, { readonly id: number }>>(true);

const batch = await wrapped.$transaction([wrapped.user.create({ name: 'a' })]);
expectType<TypeEqual<(typeof batch)[0], { readonly id: number }>>(true);

// @ts-expect-error timeout 必须是 number
wrapped.$transaction(async () => 1, { timeout: '1' });

wrapped.$transaction([wrapped.user.create({ name: 'a' })], {
  // @ts-expect-error isolationLevel 只能是 Serializable
  isolationLevel: 'ReadCommitted',
});

// @ts-expect-error 没有事务方法
withPrismaTransactionContext({});

// @ts-expect-error $transaction 不是方法
withPrismaTransactionContext({ $transaction: 'nope' });

withPrismaTransactionContext({
  // @ts-expect-error 事务方法必须返回 Promise
  $transaction: () => 1,
});

const literal = withPrismaTransactionContext({
  $transaction: (fn: (tx: { readonly id: number }) => Promise<number>) => fn({ id: 1 }),
  user: {
    create: (name: string) => Promise.resolve(name),
  },
});
expectType<TypeEqual<Awaited<ReturnType<typeof literal.user.create>>, string>>(true);

interface Both {
  $transaction<R>(fn: (tx: { readonly id: number }) => Promise<R>): Promise<R>;
  transaction(name: string): string;
}

declare const both: Both;
const wrappedBoth = withPrismaTransactionContext(both);
expectType<TypeEqual<typeof wrappedBoth, Both>>(true);
expectType<TypeEqual<ReturnType<typeof wrappedBoth.transaction>, string>>(true);

// @ts-expect-error 事务方法不能是 undefined
withPrismaTransactionContext({ $transaction: undefined });
