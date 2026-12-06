import { type TypeEqual, expectType } from 'ts-expect';
import { raceWithTimeout } from '../src';

const resolved = raceWithTimeout([Promise.resolve(1)], 10, 'timeout');
expectType<TypeEqual<Promise<number>, typeof resolved>>(true);

const stringed = raceWithTimeout([Promise.resolve('x')], 10, 'timeout');
expectType<TypeEqual<Promise<string>, typeof stringed>>(true);

const thenableValue: PromiseLike<boolean> = Promise.resolve(true);
const thenable = raceWithTimeout([thenableValue], 10, 'timeout');
expectType<TypeEqual<Promise<boolean>, typeof thenable>>(true);

const union = raceWithTimeout([Promise.resolve(1), Promise.resolve('a')], 10, 'timeout');
expectType<TypeEqual<Promise<number | string>, typeof union>>(true);

const empty = raceWithTimeout([], 10, 'timeout');
expectType<TypeEqual<Promise<never>, typeof empty>>(true);

raceWithTimeout([Promise.resolve(1)], '500ms', 'timeout');
raceWithTimeout([Promise.resolve(1)], '1 second', 'timeout');

// @ts-expect-error 缺少参数
raceWithTimeout();

// @ts-expect-error 缺少 timeout 与 timeoutMessage
raceWithTimeout([Promise.resolve(1)]);

// @ts-expect-error 缺少 timeoutMessage
raceWithTimeout([Promise.resolve(1)], 10);

// @ts-expect-error 第一个参数必须是数组
raceWithTimeout(Promise.resolve(1), 10, 'timeout');

// @ts-expect-error 数组元素必须是 PromiseLike
raceWithTimeout([1], 10, 'timeout');

// @ts-expect-error timeout 不能是无单位数字字符串
raceWithTimeout([Promise.resolve(1)], '10', 'timeout');

// @ts-expect-error timeout 类型不合法
raceWithTimeout([Promise.resolve(1)], true, 'timeout');

// @ts-expect-error timeoutMessage 必须是 string
raceWithTimeout([Promise.resolve(1)], 10, 10);
