import { type TypeEqual, expectType } from 'ts-expect';
import { withDrizzleTransactionContext } from '../src/index';

interface Tx {
  readonly id: string;
}

interface Db {
  insert(table: string): Promise<{ readonly id: number }>;
  $client: { end(): Promise<void> };
  transaction<R>(fn: (tx: Tx) => Promise<R>, options?: { timeout?: number }): Promise<R>;
}

declare const db: Db;

const wrapped = withDrizzleTransactionContext(db);
expectType<TypeEqual<typeof wrapped, Db>>(true);

const created = await wrapped.transaction(async (tx) => {
  expectType<TypeEqual<typeof tx, Tx>>(true);
  return wrapped.insert('users');
});
expectType<TypeEqual<typeof created, { readonly id: number }>>(true);

// @ts-expect-error timeout 必须是 number
wrapped.transaction(async () => 1, { timeout: '1' });

// @ts-expect-error 没有事务方法
withDrizzleTransactionContext({});

// @ts-expect-error transaction 不是方法
withDrizzleTransactionContext({ transaction: 'nope' });

const sqlite = withDrizzleTransactionContext({
  transaction: (fn: (tx: { readonly id: number }) => number) => fn({ id: 1 }),
  insert: (name: string) => name,
});
expectType<TypeEqual<ReturnType<typeof sqlite.insert>, string>>(true);
expectType<TypeEqual<ReturnType<typeof sqlite.transaction>, number>>(true);
expectType<TypeEqual<Parameters<typeof sqlite.insert>, [name: string]>>(true);
const sqliteValue = sqlite.transaction((tx) => {
  expectType<TypeEqual<typeof tx, { readonly id: number }>>(true);
  return tx.id;
});
expectType<TypeEqual<typeof sqliteValue, number>>(true);

expectType<TypeEqual<Parameters<typeof wrapped.insert>, [table: string]>>(true);
expectType<
  TypeEqual<Parameters<typeof wrapped.transaction>[1], { timeout?: number } | undefined>
>(true);

const timed = await wrapped.transaction(async (tx) => tx.id, { timeout: 1 });
expectType<TypeEqual<typeof timed, string>>(true);

interface NestedTx {
  readonly id: string;
  transaction<R>(fn: (tx: NestedTx) => Promise<R>): Promise<R>;
}
interface NestedDb {
  transaction<R>(fn: (tx: NestedTx) => Promise<R>): Promise<R>;
  ping(): 'pong';
}
declare const nestedDb: NestedDb;
const nestedWrapped = withDrizzleTransactionContext(nestedDb);
expectType<TypeEqual<typeof nestedWrapped, NestedDb>>(true);
const nestedValue = await nestedWrapped.transaction(async (tx) => {
  expectType<TypeEqual<typeof tx, NestedTx>>(true);
  return tx.transaction(async (inner) => {
    expectType<TypeEqual<typeof inner, NestedTx>>(true);
    return inner.id;
  });
});
expectType<TypeEqual<typeof nestedValue, string>>(true);
expectType<TypeEqual<ReturnType<typeof nestedWrapped.ping>, 'pong'>>(true);

// @ts-expect-error 不能省略客户端
withDrizzleTransactionContext();
// @ts-expect-error 不能传入原始值
withDrizzleTransactionContext(1);
// @ts-expect-error insert 参数必须是 string
wrapped.insert(1);
// @ts-expect-error 事务回调必须接收 tx
wrapped.transaction();
// @ts-expect-error timeout 不能是 boolean
wrapped.transaction(async () => 1, { timeout: true });
