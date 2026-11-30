import { expectType, type TypeEqual } from 'ts-expect';
import { createEnvReader, type EnvReader } from '../src';

type StringEnv = Record<string, string | undefined>;
const source = {} as StringEnv;
const env = createEnvReader(source);
expectType<TypeEqual<EnvReader<StringEnv>, typeof env>>(true);

const required = env('DATABASE_URL');
expectType<TypeEqual<string, typeof required>>(true);
// @ts-expect-error 必填结果不含 undefined
required as undefined;

const withDefault = env('DATABASE_URL', 'postgres://localhost');
expectType<TypeEqual<string, typeof withDefault>>(true);

const optional = env.optional('API_TOKEN');
expectType<TypeEqual<string | undefined, typeof optional>>(true);

// @ts-expect-error 默认值类型须匹配
env('DATABASE_URL', 1);
// @ts-expect-error 缺少参数
env();
// @ts-expect-error optional 缺少参数
env.optional();

type Env = {
  DATABASE_URL: string;
  API_TOKEN?: string;
  PORT: number;
  FLAG: boolean;
  META: { nested: true };
};

const typed = createEnvReader<Env>(source);
expectType<TypeEqual<EnvReader<Env>, typeof typed>>(true);

const typedRequired = typed('DATABASE_URL');
expectType<TypeEqual<string, typeof typedRequired>>(true);

const typedRequiredKey = typed('API_TOKEN');
expectType<TypeEqual<string, typeof typedRequiredKey>>(true);

const typedPort = typed('PORT');
expectType<TypeEqual<number, typeof typedPort>>(true);

const typedPortDefault = typed('PORT', 3000);
expectType<TypeEqual<number, typeof typedPortDefault>>(true);

const typedFlag = typed('FLAG');
expectType<TypeEqual<boolean, typeof typedFlag>>(true);

const typedFlagOptional = typed.optional('FLAG');
expectType<TypeEqual<boolean | undefined, typeof typedFlagOptional>>(true);

const typedMeta = typed('META');
expectType<TypeEqual<{ nested: true }, typeof typedMeta>>(true);

const typedOptional = typed.optional('API_TOKEN');
expectType<TypeEqual<string | undefined, typeof typedOptional>>(true);

const typedOptionalRequiredKey = typed.optional('DATABASE_URL');
expectType<TypeEqual<string | undefined, typeof typedOptionalRequiredKey>>(true);

const typedTokenDefault = typed('API_TOKEN', 'secret');
expectType<TypeEqual<string, typeof typedTokenDefault>>(true);

// @ts-expect-error 未声明的键不可用
typed('UNKNOWN');
// @ts-expect-error 未声明的键不可用
typed('UNKNOWN', 'x');
// @ts-expect-error 未声明的键不可用
typed.optional('UNKNOWN');
// @ts-expect-error 默认值类型须匹配
typed('PORT', '3000');
// @ts-expect-error 默认值类型须匹配
typed('FLAG', 'yes');

// 从 source 推断返回类型
const local = createEnvReader({
  PORT: 3000,
  NAME: 'aomex',
  FLAG: true as boolean | undefined,
});
const localPort = local('PORT');
expectType<TypeEqual<number, typeof localPort>>(true);
const localName = local('NAME');
expectType<TypeEqual<string, typeof localName>>(true);
const localFlagRequired = local('FLAG');
expectType<TypeEqual<boolean, typeof localFlagRequired>>(true);
const localFlagDefault = local('FLAG', false);
expectType<TypeEqual<boolean, typeof localFlagDefault>>(true);
const localFlagOptional = local.optional('FLAG');
expectType<TypeEqual<boolean | undefined, typeof localFlagOptional>>(true);

// 空 Env：无可用键
const empty = createEnvReader({} as Record<never, never>);
// @ts-expect-error 空对象无键
empty('ANY');
// @ts-expect-error 空对象无键
empty.optional('ANY');

// 交叉 Env 键贯通（值类型原样返回）
type CrossEnv = { A: string } & { B?: number; C: boolean };
const cross = createEnvReader<CrossEnv>(source);
const crossA = cross('A');
expectType<TypeEqual<string, typeof crossA>>(true);
const crossB = cross.optional('B');
expectType<TypeEqual<number | undefined, typeof crossB>>(true);
const crossBDefault = cross('B', 1);
expectType<TypeEqual<number, typeof crossBDefault>>(true);
const crossC = cross('C');
expectType<TypeEqual<boolean, typeof crossC>>(true);
// @ts-expect-error 交叉外键不可用
cross('D');
// @ts-expect-error 交叉外键不可用
cross.optional('D');

// 联合 Env：keyof 取交集，无共用键 → never
type UnionEnv = { A: string } | { B: number };
const union = createEnvReader<UnionEnv>(source);
// @ts-expect-error 联合无交集键
union('A');
// @ts-expect-error 联合无交集键
union.optional('A');

// createEnvReader 需要 source
// @ts-expect-error 缺少 source
createEnvReader();
// @ts-expect-error 非法 source
createEnvReader(1);
