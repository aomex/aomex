import type {
  BlobConfig,
  SQLiteBigIntBuilderInitial,
  SQLiteBlobBufferBuilderInitial,
  SQLiteBlobJsonBuilderInitial,
} from 'drizzle-orm/sqlite-core';
import type { Equal } from 'drizzle-orm/utils';

type SqliteBlobMode = BlobConfig['mode'];

/**
 * 纠正 drizzle-orm 0.45 的 SQLite `blob()` 类型错误（上游 #1064）。
 *
 * 未写 `mode` 时，0.45 运行时创建的是 buffer 列，声明却标成 json：
 * 无参重载直接返回 json builder；另外两个重载把默认 `TMode` 设成
 * `'buffer' | 'json' | 'bigint'`，条件类型落不到 buffer 分支。
 * 这里把默认重载改回 buffer，这样 `blob()` 与 `{ mode: 'json' }` 才能在类型上分开。
 *
 * 仅适用于当前 peer 范围 `drizzle-orm >=0.45.0 <1`。
 * `1.0.0-rc.4` 起上游改成默认 json，运行时与类型已对齐；升到 1.0 后应删掉本补丁。
 */
declare module 'drizzle-orm/sqlite-core/columns/blob' {
  export function blob(): SQLiteBlobBufferBuilderInitial<''>;
  export function blob<TMode extends SqliteBlobMode = 'buffer'>(
    config?: BlobConfig<TMode>,
  ): Equal<TMode, 'bigint'> extends true
    ? SQLiteBigIntBuilderInitial<''>
    : Equal<TMode, 'buffer'> extends true
      ? SQLiteBlobBufferBuilderInitial<''>
      : SQLiteBlobJsonBuilderInitial<''>;
  export function blob<TName extends string, TMode extends SqliteBlobMode = 'buffer'>(
    name: TName,
    config?: BlobConfig<TMode>,
  ): Equal<TMode, 'bigint'> extends true
    ? SQLiteBigIntBuilderInitial<TName>
    : Equal<TMode, 'buffer'> extends true
      ? SQLiteBlobBufferBuilderInitial<TName>
      : SQLiteBlobJsonBuilderInitial<TName>;
}
