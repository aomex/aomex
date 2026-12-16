import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll } from 'vitest';
import RedisMemoryServer from 'redis-memory-server';
import { CacheRedisAdapter } from '../../../cache-redis-adapter/src';
import { getRedisBinary } from '../../../cache-redis-adapter/test/helper/get-redis-binary';
import { Caching } from '../../src';
import { CacheFileAdapter } from '../../src/adapters/cache-file-adapter';
import { CacheMemoryAdapter } from '../../src/adapters/cache-memory-adapter';

export type CacheFactory = () => Caching;

/**
 * 同一套契约在 memory / file / redis 上各跑一遍。
 * Redis 只在测试里引用，避免主包依赖适配器包。
 * 文件库损坏、多进程这类只属于某一个适配器的用例不要放进这里。
 */
export function adapterMatrix(
  prefix: string,
): ReadonlyArray<readonly [string, CacheFactory]> {
  const tempDirs: string[] = [];
  let server: RedisMemoryServer | undefined;
  let redis: CacheRedisAdapter | undefined;

  beforeAll(async () => {
    server = await RedisMemoryServer.create({ binary: getRedisBinary() });
    await server.ensureInstance();
    redis = new CacheRedisAdapter({
      host: await server.getHost(),
      port: await server.getPort(),
    });
  }, 60_000);

  afterEach(async () => {
    if (redis) await redis.redis.flushall();
    while (tempDirs.length) {
      try {
        rmSync(tempDirs.pop()!, { recursive: true, force: true });
      } catch {
        // 句柄还没放开时留给进程退出清理
      }
    }
  });

  afterAll(async () => {
    await redis?.disconnect();
    await server?.stop();
  });

  return [
    ['memory', () => new Caching(new CacheMemoryAdapter())],
    [
      'file',
      () => {
        const dir = mkdtempSync(join(tmpdir(), prefix));
        tempDirs.push(dir);
        return new Caching(new CacheFileAdapter({ filename: join(dir, 'c.sqlite') }));
      },
    ],
    [
      'redis',
      () => {
        if (!redis) throw new Error('Redis 适配器尚未启动');
        return new Caching(redis);
      },
    ],
  ];
}
