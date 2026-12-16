import { assertAtomicNumKeys, type AtomicLocal } from './script';
import { i18n } from '../i18n';

/** 运行时标量（存入 `ref` / 参与比较） */
export type AtomicScalar = string | number | boolean | null;

/** 值表达式：字面量、ARGV、ref、数值转换、加减 */
export type AtomicValue =
  | AtomicScalar
  | { readonly argv: number }
  | { readonly ref: string }
  | { readonly num: AtomicValue }
  | { readonly add: readonly [AtomicValue, AtomicValue] }
  | { readonly sub: readonly [AtomicValue, AtomicValue] };

export type AtomicCondition =
  | { readonly eq: readonly [AtomicValue, AtomicValue] }
  | { readonly ne: readonly [AtomicValue, AtomicValue] }
  | { readonly gt: readonly [AtomicValue, AtomicValue] }
  | { readonly lt: readonly [AtomicValue, AtomicValue] }
  | { readonly gte: readonly [AtomicValue, AtomicValue] }
  | { readonly lte: readonly [AtomicValue, AtomicValue] }
  | { readonly and: readonly AtomicCondition[] }
  | { readonly or: readonly AtomicCondition[] };

/** 步骤里保存的键序（1-based）。作者侧用键名，定义时再换成这个下标。 */
export type AtomicKeyIndex = number;

export type AtomicStep =
  | { readonly op: 'get'; readonly key: AtomicKeyIndex; readonly as: string }
  | {
      readonly op: 'set';
      readonly key: AtomicKeyIndex;
      readonly value: AtomicValue;
      readonly px?: AtomicValue;
    }
  | {
      readonly op: 'setNx';
      readonly key: AtomicKeyIndex;
      readonly value: AtomicValue;
      readonly px?: AtomicValue;
      readonly as?: string;
    }
  | {
      readonly op: 'setXx';
      readonly key: AtomicKeyIndex;
      readonly value: AtomicValue;
      readonly px?: AtomicValue;
      readonly as?: string;
    }
  | { readonly op: 'del'; readonly key: AtomicKeyIndex }
  | { readonly op: 'getDel'; readonly key: AtomicKeyIndex; readonly as: string }
  | { readonly op: 'incr'; readonly key: AtomicKeyIndex; readonly as: string }
  | { readonly op: 'decr'; readonly key: AtomicKeyIndex; readonly as: string }
  | {
      readonly op: 'compareAndSet';
      readonly key: AtomicKeyIndex;
      readonly expect: AtomicValue;
      readonly value: AtomicValue;
      readonly px?: AtomicValue;
      readonly as?: string;
    }
  | {
      readonly op: 'compareAndDel';
      readonly key: AtomicKeyIndex;
      readonly expect: AtomicValue;
      readonly as?: string;
    }
  | {
      readonly op: 'pttl';
      readonly key: AtomicKeyIndex;
      readonly as: string;
    }
  | {
      readonly op: 'pexpire';
      readonly key: AtomicKeyIndex;
      readonly px: AtomicValue;
      readonly as?: string;
    }
  | {
      readonly op: 'hGet';
      readonly key: AtomicKeyIndex;
      readonly field: AtomicValue;
      readonly as: string;
    }
  | {
      readonly op: 'hSet';
      readonly key: AtomicKeyIndex;
      readonly field: AtomicValue;
      readonly value: AtomicValue;
    }
  | {
      readonly op: 'hGetDel';
      readonly key: AtomicKeyIndex;
      readonly field: AtomicValue;
      readonly as: string;
    }
  | {
      readonly op: 'zRemRangeByScore';
      readonly key: AtomicKeyIndex;
      readonly min: AtomicValue;
      readonly max: AtomicValue;
      readonly as: string;
    }
  | { readonly op: 'zCard'; readonly key: AtomicKeyIndex; readonly as: string }
  | {
      readonly op: 'zAdd';
      readonly key: AtomicKeyIndex;
      readonly score: AtomicValue;
      readonly member: AtomicValue;
      readonly as: string;
    }
  | {
      readonly op: 'zRange';
      readonly key: AtomicKeyIndex;
      readonly start: AtomicValue;
      readonly stop: AtomicValue;
      readonly as: string;
    }
  | {
      readonly op: 'zRemRangeByRank';
      readonly key: AtomicKeyIndex;
      readonly start: AtomicValue;
      readonly stop: AtomicValue;
      readonly as: string;
    }
  | { readonly op: 'assign'; readonly as: string; readonly value: AtomicValue }
  | {
      readonly op: 'when';
      readonly cond: AtomicCondition;
      readonly then: readonly AtomicStep[];
      readonly else?: readonly AtomicStep[];
    }
  | {
      readonly op: 'return';
      readonly value: AtomicValue | Readonly<Record<string, AtomicValue>>;
    };

type FlowResult =
  { readonly done: true; readonly value: string } | { readonly done: false };

type HasDuplicate<
  Names extends readonly string[],
  Seen extends string = never,
> = Names extends readonly [
  infer Head extends string,
  ...infer Tail extends readonly string[],
]
  ? Head extends Seen
    ? true
    : HasDuplicate<Tail, Seen | Head>
  : false;

/** 合法时为 `unknown`（不改变原元组）；否则为一条给调用方看的错误文案。 */
type ValidateNames<
  Names extends readonly string[],
  Kind extends '键名' | '参数名',
> = string extends Names[number]
  ? `${Kind}必须是字符串字面量元组`
  : number extends Names['length']
    ? `${Kind}必须是固定长度元组`
    : '' extends Names[number]
      ? `${Kind}不能为空`
      : HasDuplicate<Names> extends true
        ? `${Kind}不能重复`
        : unknown;

/**
 * 声明一份原子流程。
 * `keys` / `argv` 里的每个名字都会进入类型：`steps` 只能引用这些名字。
 */
export type AtomicFlowOptions<
  Names extends readonly string[] = readonly string[],
  ArgNames extends readonly string[] = readonly string[],
> = {
  readonly keys: Names & ValidateNames<Names, '键名'>;
  readonly argv?: ArgNames & ValidateNames<ArgNames, '参数名'>;
  readonly steps: (
    step: AtomicStepBuilder<Names[number] & string, ArgNames[number] & string>,
  ) => readonly AtomicStep[];
};

/** 可执行的原子流程。名字数组的声明顺序就是执行时的顺序。 */
export type AtomicFlow<
  Names extends readonly string[] = readonly string[],
  ArgNames extends readonly string[] = readonly string[],
> = {
  readonly keyNames: Names;
  readonly argvNames: ArgNames;
  readonly numKeys: Names['length'];
  readonly steps: readonly AtomicStep[];
};

/**
 * 声明带参数名的原子流程。
 * `argv` 的每个名字都会进入类型。
 */
export function defineAtomicFlow<
  const Names extends readonly string[],
  const ArgNames extends readonly string[],
>(
  options: AtomicFlowOptions<Names, ArgNames> & {
    readonly argv: ArgNames & ValidateNames<ArgNames, '参数名'>;
  },
): AtomicFlow<Names, ArgNames>;
/**
 * 声明不带参数的原子流程。
 * `keys` 的每个名字都会进入类型。
 */
export function defineAtomicFlow<const Names extends readonly string[]>(
  options: AtomicFlowOptions<Names, readonly []>,
): AtomicFlow<Names, readonly []>;
export function defineAtomicFlow(options: {
  readonly keys: readonly string[];
  readonly argv?: readonly string[];
  readonly steps: (step: AtomicStepBuilder<string, string>) => readonly AtomicStep[];
}): AtomicFlow {
  const keyNames = [...options.keys];
  const argvNames = options.argv === undefined ? [] : [...options.argv];
  assertDeclaredNames(
    keyNames,
    'atomic_flow_empty_key_name',
    'atomic_flow_duplicate_key',
  );
  assertDeclaredNames(
    argvNames,
    'atomic_flow_empty_argv_name',
    'atomic_flow_duplicate_argv',
  );
  const steps = options.steps(createAtomicStepBuilder(keyNames, argvNames));
  const flow: AtomicFlow = {
    keyNames,
    argvNames,
    numKeys: keyNames.length,
    steps,
  };
  assertAtomicNumKeys(flow.numKeys);
  assertFlow(flow);
  return flow;
}

/** memory / file 执行流程。调用方负责事务与键白名单。 */
export function executeAtomicFlow(
  flow: AtomicFlow,
  store: AtomicLocal,
  keys: readonly string[],
  argv: readonly string[],
): string {
  return runFlowLocal(flow, store, keys, argv);
}

/**
 * `defineAtomicFlow` 回调里的步骤构造器。
 * 碰存储的方法只能使用 `keys` 里的名字，`argv` 只能使用 `argv` 里的名字。
 */
export type AtomicStepBuilder<Name extends string, ArgName extends string> = {
  /** 读取该键，结果写入 `as`（不存在为 `null`） */
  get(key: Name, as: string): AtomicStep;
  /** 写入该键；可选 `px` 毫秒过期（覆盖已有 TTL） */
  set(key: Name, value: AtomicValue, px?: AtomicValue): AtomicStep;
  /**
   * 仅当键不存在时写入（`SET NX`）。
   * 可选 `px`；`as` 为是否写入成功的布尔结果。
   */
  setNx(key: Name, value: AtomicValue, px?: AtomicValue, as?: string): AtomicStep;
  /**
   * 仅当键已存在时写入（`SET XX`），不复活已过期键。
   * 可选 `px`；`as` 为是否写入成功的布尔结果。
   */
  setXx(key: Name, value: AtomicValue, px?: AtomicValue, as?: string): AtomicStep;
  /** 删除该键 */
  del(key: Name): AtomicStep;
  /** 原子获取并删除（`GETDEL`），结果写入 `as` */
  getDel(key: Name, as: string): AtomicStep;
  /** 原子自增 1（不存在则从 0 起），结果写入 `as` */
  incr(key: Name, as: string): AtomicStep;
  /** 原子自减 1（不存在则从 0 起），结果写入 `as` */
  decr(key: Name, as: string): AtomicStep;
  /**
   * 当前值严格等于 `expect` 时写入 `value`（乐观锁）。
   * 比较写入用的规范字符串：`null` 只匹配不存在的键，数字 `1` 只匹配 `"1"`，布尔 `true` 只匹配 `"true"`。
   * `as` 为是否成功。
   */
  compareAndSet(
    key: Name,
    expect: AtomicValue,
    value: AtomicValue,
    px?: AtomicValue,
    as?: string,
  ): AtomicStep;
  /**
   * 当前值严格等于 `expect` 时删除。
   * 比较规则与 `compareAndSet` 相同。键不存在仅当 `expect` 为 `null` 时视为成功。
   * `as` 为是否成功。
   */
  compareAndDel(key: Name, expect: AtomicValue, as?: string): AtomicStep;
  /** 剩余 TTL 毫秒写入 `as`：`-2` 不存在，`-1` 无过期 */
  pttl(key: Name, as: string): AtomicStep;
  /** 设置过期毫秒；`as` 可选，为是否成功（键存在且未过期） */
  pexpire(key: Name, px: AtomicValue, as?: string): AtomicStep;
  /** 读哈希字段到 `as`；键或字段不存在为 `null` */
  hGet(key: Name, field: AtomicValue, as: string): AtomicStep;
  /** 写哈希字段。不存在则创建；已有键的 TTL 不变 */
  hSet(key: Name, field: AtomicValue, value: AtomicValue): AtomicStep;
  /** 取走哈希字段并删除，原值写入 `as`；没有该字段为 `null` */
  hGetDel(key: Name, field: AtomicValue, as: string): AtomicStep;
  /** 按 score 删除 `[min, max]` 内成员，删除数量写入 `as` */
  zRemRangeByScore(key: Name, min: AtomicValue, max: AtomicValue, as: string): AtomicStep;
  /** 有序集合基数写入 `as`；键不存在为 `0` */
  zCard(key: Name, as: string): AtomicStep;
  /**
   * 写入单个 score+member（同 member 更新 score），新增成员数写入 `as`。
   */
  zAdd(key: Name, score: AtomicValue, member: AtomicValue, as: string): AtomicStep;
  /**
   * `ZRANGE` 后取区间内第一个 member 写入 `as`；空为 `null`。
   * `start`/`stop` 支持负下标。
   */
  zRange(key: Name, start: AtomicValue, stop: AtomicValue, as: string): AtomicStep;
  /** 按 rank 删除 `[start, stop]`，删除数量写入 `as`；支持负下标 */
  zRemRangeByRank(
    key: Name,
    start: AtomicValue,
    stop: AtomicValue,
    as: string,
  ): AtomicStep;
  /** 计算表达式并写入局部变量 `as`（不碰存储） */
  assign(as: string, value: AtomicValue): AtomicStep;
  /** 条件分支：`cond` 为真执行 `thenSteps`，否则执行可选的 `elseSteps` */
  when(
    cond: AtomicCondition,
    thenSteps: readonly AtomicStep[],
    elseSteps?: readonly AtomicStep[],
  ): AtomicStep;
  /**
   * 结束流程并返回字符串。
   * 传入对象时自动 `JSON.stringify`；标量字符串原样返回。
   */
  return(value: AtomicValue | Readonly<Record<string, AtomicValue>>): AtomicStep;
  /** 引用 `cache.atomic` 传入的同名参数 */
  argv(name: ArgName): AtomicValue;
  /** 引用先前步骤写入的局部变量 `name` */
  ref(name: string): AtomicValue;
  /** 字面量（字符串 / 数字 / 布尔 / `null`） */
  lit(value: AtomicScalar): AtomicValue;
  /** 将值转为数字（ARGV、比较或写入 JSON 数字字段前常用） */
  num(value: AtomicValue): AtomicValue;
  /** 数值相加 */
  add(left: AtomicValue, right: AtomicValue): AtomicValue;
  /** 数值相减 */
  sub(left: AtomicValue, right: AtomicValue): AtomicValue;
  /** 相等（一方为数字时按数值比较） */
  eq(left: AtomicValue, right: AtomicValue): AtomicCondition;
  /** 不等 */
  ne(left: AtomicValue, right: AtomicValue): AtomicCondition;
  /** 大于 */
  gt(left: AtomicValue, right: AtomicValue): AtomicCondition;
  /** 小于 */
  lt(left: AtomicValue, right: AtomicValue): AtomicCondition;
  /** 大于等于 */
  gte(left: AtomicValue, right: AtomicValue): AtomicCondition;
  /** 小于等于 */
  lte(left: AtomicValue, right: AtomicValue): AtomicCondition;
  /** 条件与 */
  and(...conds: AtomicCondition[]): AtomicCondition;
  /** 条件或 */
  or(...conds: AtomicCondition[]): AtomicCondition;
};

function createAtomicStepBuilder(
  keyNames: readonly string[],
  argvNames: readonly string[],
): AtomicStepBuilder<string, string> {
  const keyOf = (name: string): number => {
    const index = keyNames.indexOf(name);
    if (index < 0) throw new Error(i18n.t('atomic_flow_unknown_key', { name }));
    return index + 1;
  };
  const argvOf = (name: string): number => {
    const index = argvNames.indexOf(name);
    if (index < 0) throw new Error(i18n.t('atomic_flow_unknown_argv', { name }));
    return index + 1;
  };
  return {
    get: (key, as) => ({ op: 'get', key: keyOf(key), as }),
    set: (key, value, px) =>
      px === undefined
        ? { op: 'set', key: keyOf(key), value }
        : { op: 'set', key: keyOf(key), value, px },
    setNx: (key, value, px, as) => ({
      op: 'setNx',
      key: keyOf(key),
      value,
      ...(px === undefined ? {} : { px }),
      ...(as === undefined ? {} : { as }),
    }),
    setXx: (key, value, px, as) => ({
      op: 'setXx',
      key: keyOf(key),
      value,
      ...(px === undefined ? {} : { px }),
      ...(as === undefined ? {} : { as }),
    }),
    del: (key) => ({ op: 'del', key: keyOf(key) }),
    getDel: (key, as) => ({ op: 'getDel', key: keyOf(key), as }),
    incr: (key, as) => ({ op: 'incr', key: keyOf(key), as }),
    decr: (key, as) => ({ op: 'decr', key: keyOf(key), as }),
    compareAndSet: (key, expect, value, px, as) => ({
      op: 'compareAndSet',
      key: keyOf(key),
      expect,
      value,
      ...(px === undefined ? {} : { px }),
      ...(as === undefined ? {} : { as }),
    }),
    compareAndDel: (key, expect, as) => ({
      op: 'compareAndDel',
      key: keyOf(key),
      expect,
      ...(as === undefined ? {} : { as }),
    }),
    pttl: (key, as) => ({ op: 'pttl', key: keyOf(key), as }),
    pexpire: (key, px, as) => ({
      op: 'pexpire',
      key: keyOf(key),
      px,
      ...(as === undefined ? {} : { as }),
    }),
    hGet: (key, field, as) => ({ op: 'hGet', key: keyOf(key), field, as }),
    hSet: (key, field, value) => ({ op: 'hSet', key: keyOf(key), field, value }),
    hGetDel: (key, field, as) => ({ op: 'hGetDel', key: keyOf(key), field, as }),
    zRemRangeByScore: (key, min, max, as) => ({
      op: 'zRemRangeByScore',
      key: keyOf(key),
      min,
      max,
      as,
    }),
    zCard: (key, as) => ({ op: 'zCard', key: keyOf(key), as }),
    zAdd: (key, score, member, as) => ({
      op: 'zAdd',
      key: keyOf(key),
      score,
      member,
      as,
    }),
    zRange: (key, start, stop, as) => ({
      op: 'zRange',
      key: keyOf(key),
      start,
      stop,
      as,
    }),
    zRemRangeByRank: (key, start, stop, as) => ({
      op: 'zRemRangeByRank',
      key: keyOf(key),
      start,
      stop,
      as,
    }),
    assign: (as, value) => ({ op: 'assign', as, value }),
    when: (cond, thenSteps, elseSteps) => ({
      op: 'when',
      cond,
      then: thenSteps,
      ...(elseSteps === undefined ? {} : { else: elseSteps }),
    }),
    return: (value) => ({ op: 'return', value }),
    argv: (name) => ({ argv: argvOf(name) }),
    ref: (name) => ({ ref: name }),
    lit: (value) => value,
    num: (value) => ({ num: value }),
    add: (left, right) => ({ add: [left, right] }),
    sub: (left, right) => ({ sub: [left, right] }),
    eq: (left, right) => ({ eq: [left, right] }),
    ne: (left, right) => ({ ne: [left, right] }),
    gt: (left, right) => ({ gt: [left, right] }),
    lt: (left, right) => ({ lt: [left, right] }),
    gte: (left, right) => ({ gte: [left, right] }),
    lte: (left, right) => ({ lte: [left, right] }),
    and: (...conds) => ({ and: conds }),
    or: (...conds) => ({ or: conds }),
  };
}

function assertDeclaredNames(
  names: readonly string[],
  emptyKey: 'atomic_flow_empty_key_name' | 'atomic_flow_empty_argv_name',
  duplicateKey: 'atomic_flow_duplicate_key' | 'atomic_flow_duplicate_argv',
): void {
  const seen = new Set<string>();
  for (const name of names) {
    if (typeof name !== 'string' || name.length === 0) {
      throw new Error(i18n.t(emptyKey));
    }
    if (seen.has(name)) {
      throw new Error(i18n.t(duplicateKey, { name }));
    }
    seen.add(name);
  }
}

function assertFlow(flow: AtomicFlow): void {
  if (!Array.isArray(flow.steps) || flow.steps.length === 0) {
    throw new Error(i18n.t('atomic_flow_empty_steps'));
  }
  walkSteps(flow.steps, flow.numKeys, flow.argvNames.length, new Set());
}

/** 步骤体里直接使用的全局名。用作 ref 会遮蔽 `KEYS`、`cjson` 或 `type`。 */
const LUA_RUNTIME = new Set(['KEYS', 'ARGV', 'redis', 'cjson', 'type']);

const LUA_RESERVED = new Set([
  'and',
  'break',
  'do',
  'else',
  'elseif',
  'end',
  'false',
  'for',
  'function',
  'if',
  'in',
  'local',
  'nil',
  'not',
  'or',
  'repeat',
  'return',
  'then',
  'true',
  'until',
  'while',
]);

/** 整段都是数字的字符串。拒绝 `1abc`（Lua tonumber 会截成 1）和空串（JS Number('') === 0）。 */
const NUMERIC_TEXT = /^-?(?:\d+|\d+\.\d+)(?:[eE][+-]?\d+)?$/;

function walkSteps(
  steps: readonly AtomicStep[],
  numKeys: number,
  argvCount: number,
  refs: Set<string>,
): void {
  for (const step of steps) {
    switch (step.op) {
      case 'get':
      case 'getDel':
      case 'incr':
      case 'decr':
      case 'pttl':
        assertKeyIndex(step.key, numKeys);
        assertRefName(step.as);
        refs.add(step.as);
        break;
      case 'set':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.value, numKeys, argvCount, refs);
        if (step.px !== undefined) walkValue(step.px, numKeys, argvCount, refs);
        break;
      case 'setNx':
      case 'setXx':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.value, numKeys, argvCount, refs);
        if (step.px !== undefined) walkValue(step.px, numKeys, argvCount, refs);
        if (step.as) {
          assertRefName(step.as);
          refs.add(step.as);
        }
        break;
      case 'del':
        assertKeyIndex(step.key, numKeys);
        break;
      case 'compareAndSet':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.expect, numKeys, argvCount, refs);
        walkValue(step.value, numKeys, argvCount, refs);
        if (step.px !== undefined) walkValue(step.px, numKeys, argvCount, refs);
        if (step.as) {
          assertRefName(step.as);
          refs.add(step.as);
        }
        break;
      case 'compareAndDel':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.expect, numKeys, argvCount, refs);
        if (step.as) {
          assertRefName(step.as);
          refs.add(step.as);
        }
        break;
      case 'pexpire':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.px, numKeys, argvCount, refs);
        if (step.as) {
          assertRefName(step.as);
          refs.add(step.as);
        }
        break;
      case 'hGet':
      case 'hGetDel':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.field, numKeys, argvCount, refs);
        assertRefName(step.as);
        refs.add(step.as);
        break;
      case 'hSet':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.field, numKeys, argvCount, refs);
        walkValue(step.value, numKeys, argvCount, refs);
        break;
      case 'zRemRangeByScore':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.min, numKeys, argvCount, refs);
        walkValue(step.max, numKeys, argvCount, refs);
        assertRefName(step.as);
        refs.add(step.as);
        break;
      case 'zCard':
        assertKeyIndex(step.key, numKeys);
        assertRefName(step.as);
        refs.add(step.as);
        break;
      case 'zAdd':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.score, numKeys, argvCount, refs);
        walkValue(step.member, numKeys, argvCount, refs);
        assertRefName(step.as);
        refs.add(step.as);
        break;
      case 'zRange':
      case 'zRemRangeByRank':
        assertKeyIndex(step.key, numKeys);
        walkValue(step.start, numKeys, argvCount, refs);
        walkValue(step.stop, numKeys, argvCount, refs);
        assertRefName(step.as);
        refs.add(step.as);
        break;
      case 'assign':
        assertRefName(step.as);
        walkValue(step.value, numKeys, argvCount, refs);
        refs.add(step.as);
        break;
      case 'when': {
        walkCond(step.cond, numKeys, argvCount, refs);
        const thenRefs = new Set(refs);
        walkSteps(step.then, numKeys, argvCount, thenRefs);
        const elseRefs = new Set(refs);
        if (step.else?.length) walkSteps(step.else, numKeys, argvCount, elseRefs);
        const definite = new Set<string>();
        for (const name of thenRefs) {
          if (elseRefs.has(name)) definite.add(name);
        }
        refs.clear();
        for (const name of definite) refs.add(name);
        break;
      }
      case 'return':
        if (isPlainReturnObject(step.value)) {
          for (const v of Object.values(step.value)) {
            walkValue(v, numKeys, argvCount, refs);
          }
        } else {
          walkValue(step.value, numKeys, argvCount, refs);
        }
        break;
      default: {
        const _exhaustive: never = step;
        void _exhaustive;
      }
    }
  }
}

function walkValue(
  value: AtomicValue,
  numKeys: number,
  argvCount: number,
  refs: Set<string>,
): void {
  if (isScalar(value)) {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new Error(i18n.t('atomic_flow_bad_number', { value: String(value) }));
    }
    return;
  }
  if ('argv' in value) {
    if (!Number.isInteger(value.argv) || value.argv < 1 || value.argv > argvCount) {
      throw new Error(i18n.t('atomic_flow_bad_argv', { argv: String(value.argv) }));
    }
    return;
  }
  if ('ref' in value) {
    assertRefName(value.ref);
    if (!refs.has(value.ref)) {
      throw new Error(i18n.t('atomic_flow_missing_ref', { ref: value.ref }));
    }
    return;
  }
  if ('num' in value) {
    walkValue(value.num, numKeys, argvCount, refs);
    return;
  }
  if ('add' in value) {
    walkValue(value.add[0], numKeys, argvCount, refs);
    walkValue(value.add[1], numKeys, argvCount, refs);
    return;
  }
  if ('sub' in value) {
    walkValue(value.sub[0], numKeys, argvCount, refs);
    walkValue(value.sub[1], numKeys, argvCount, refs);
    return;
  }
  throw new Error(i18n.t('atomic_flow_bad_number', { value: 'value' }));
}

function walkCond(
  cond: AtomicCondition,
  numKeys: number,
  argvCount: number,
  refs: Set<string>,
): void {
  if ('and' in cond) {
    if (!cond.and.length) throw new Error(i18n.t('atomic_flow_empty_cond'));
    for (const c of cond.and) walkCond(c, numKeys, argvCount, refs);
    return;
  }
  if ('or' in cond) {
    if (!cond.or.length) throw new Error(i18n.t('atomic_flow_empty_cond'));
    for (const c of cond.or) walkCond(c, numKeys, argvCount, refs);
    return;
  }
  const pair =
    'eq' in cond
      ? cond.eq
      : 'ne' in cond
        ? cond.ne
        : 'gt' in cond
          ? cond.gt
          : 'lt' in cond
            ? cond.lt
            : 'gte' in cond
              ? cond.gte
              : cond.lte;
  walkValue(pair[0], numKeys, argvCount, refs);
  walkValue(pair[1], numKeys, argvCount, refs);
}

function assertKeyIndex(key: number, numKeys: number): void {
  if (!Number.isInteger(key) || key < 1 || key > numKeys) {
    throw new Error(
      i18n.t('atomic_flow_bad_key', { key: String(key), numKeys: String(numKeys) }),
    );
  }
}

function assertRefName(name: string): void {
  if (
    !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ||
    LUA_RESERVED.has(name) ||
    LUA_RUNTIME.has(name) ||
    name.startsWith('flow_')
  ) {
    throw new Error(i18n.t('atomic_flow_bad_ref', { ref: name }));
  }
}

function isScalar(value: AtomicValue): value is AtomicScalar {
  return (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  );
}

const VALUE_EXPR_KEYS = new Set(['argv', 'ref', 'num', 'add', 'sub']);

/**
 * 返回对象和值表达式都是普通对象。
 * 只有单独一个 `argv` / `ref` / `num` / `add` / `sub` 键才是表达式；
 * 带其它字段时按返回对象处理，避免 `{ num: ..., keep: ... }` 被收成一个数字。
 */
function isPlainReturnObject(
  value: AtomicValue | Readonly<Record<string, AtomicValue>>,
): value is Readonly<Record<string, AtomicValue>> {
  if (value === null || typeof value !== 'object') return false;
  const keys = Object.keys(value);
  return !(keys.length === 1 && keys[0] !== undefined && VALUE_EXPR_KEYS.has(keys[0]));
}

function runFlowLocal(
  options: { readonly numKeys: number; readonly steps: readonly AtomicStep[] },
  store: AtomicLocal,
  keys: readonly string[],
  argv: readonly string[],
): string {
  const vars = new Map<string, AtomicScalar>();
  const ctx = { store, keys, argv, vars, numKeys: options.numKeys };
  const result = execSteps(options.steps, ctx);
  if (!result.done) {
    throw new Error(i18n.t('atomic_flow_no_return'));
  }
  return result.value;
}

function execSteps(
  steps: readonly AtomicStep[],
  ctx: {
    store: AtomicLocal;
    keys: readonly string[];
    argv: readonly string[];
    vars: Map<string, AtomicScalar>;
    numKeys: number;
  },
): FlowResult {
  for (const step of steps) {
    const result = execStep(step, ctx);
    if (result.done) return result;
  }
  return { done: false };
}

function execStep(
  step: AtomicStep,
  ctx: {
    store: AtomicLocal;
    keys: readonly string[];
    argv: readonly string[];
    vars: Map<string, AtomicScalar>;
    numKeys: number;
  },
): FlowResult {
  const keyAt = (index: number) => ctx.keys[index - 1]!;

  switch (step.op) {
    case 'get':
      ctx.vars.set(step.as, ctx.store.get(keyAt(step.key)));
      return { done: false };
    case 'set': {
      const value = flowStr(evalValue(step.value, ctx));
      const px = step.px === undefined ? undefined : assertPx(evalValue(step.px, ctx));
      ctx.store.set(keyAt(step.key), value, px);
      return { done: false };
    }
    case 'setNx': {
      const value = flowStr(evalValue(step.value, ctx));
      const px = step.px === undefined ? undefined : assertPx(evalValue(step.px, ctx));
      const ok = ctx.store.setNx(keyAt(step.key), value, px);
      if (step.as) ctx.vars.set(step.as, ok);
      return { done: false };
    }
    case 'setXx': {
      const value = flowStr(evalValue(step.value, ctx));
      const px = step.px === undefined ? undefined : assertPx(evalValue(step.px, ctx));
      const ok = ctx.store.setXx(keyAt(step.key), value, px);
      if (step.as) ctx.vars.set(step.as, ok);
      return { done: false };
    }
    case 'del':
      ctx.store.del(keyAt(step.key));
      return { done: false };
    case 'getDel':
      ctx.vars.set(step.as, ctx.store.getDel(keyAt(step.key)));
      return { done: false };
    case 'incr':
      ctx.vars.set(step.as, ctx.store.incr(keyAt(step.key)));
      return { done: false };
    case 'decr':
      ctx.vars.set(step.as, ctx.store.decr(keyAt(step.key)));
      return { done: false };
    case 'compareAndSet': {
      const expectRaw = evalValue(step.expect, ctx);
      const expect = expectRaw === null ? null : flowStr(expectRaw);
      const value = flowStr(evalValue(step.value, ctx));
      const px = step.px === undefined ? undefined : assertPx(evalValue(step.px, ctx));
      const ok = ctx.store.compareAndSet(keyAt(step.key), expect, value, px);
      if (step.as) ctx.vars.set(step.as, ok);
      return { done: false };
    }
    case 'compareAndDel': {
      const expectRaw = evalValue(step.expect, ctx);
      const expect = expectRaw === null ? null : flowStr(expectRaw);
      const ok = ctx.store.compareAndDel(keyAt(step.key), expect);
      if (step.as) ctx.vars.set(step.as, ok);
      return { done: false };
    }
    case 'pttl':
      ctx.vars.set(step.as, ctx.store.pttl(keyAt(step.key)));
      return { done: false };
    case 'pexpire': {
      const ok = ctx.store.pexpire(keyAt(step.key), assertPx(evalValue(step.px, ctx)));
      if (step.as) ctx.vars.set(step.as, ok);
      return { done: false };
    }
    case 'hGet':
      ctx.vars.set(
        step.as,
        ctx.store.hGet(keyAt(step.key), flowStr(evalValue(step.field, ctx))),
      );
      return { done: false };
    case 'hSet':
      ctx.store.hSet(
        keyAt(step.key),
        flowStr(evalValue(step.field, ctx)),
        flowStr(evalValue(step.value, ctx)),
      );
      return { done: false };
    case 'hGetDel':
      ctx.vars.set(
        step.as,
        ctx.store.hGetDel(keyAt(step.key), flowStr(evalValue(step.field, ctx))),
      );
      return { done: false };
    case 'zRemRangeByScore':
      ctx.vars.set(
        step.as,
        ctx.store.zRemRangeByScore(
          keyAt(step.key),
          toFiniteNumber(evalValue(step.min, ctx)),
          toFiniteNumber(evalValue(step.max, ctx)),
        ),
      );
      return { done: false };
    case 'zCard':
      ctx.vars.set(step.as, ctx.store.zCard(keyAt(step.key)));
      return { done: false };
    case 'zAdd':
      ctx.vars.set(
        step.as,
        ctx.store.zAdd(
          keyAt(step.key),
          toFiniteNumber(evalValue(step.score, ctx)),
          flowStr(evalValue(step.member, ctx)),
        ),
      );
      return { done: false };
    case 'zRange':
      ctx.vars.set(
        step.as,
        ctx.store.zRange(
          keyAt(step.key),
          assertRank(evalValue(step.start, ctx)),
          assertRank(evalValue(step.stop, ctx)),
        ),
      );
      return { done: false };
    case 'zRemRangeByRank':
      ctx.vars.set(
        step.as,
        ctx.store.zRemRangeByRank(
          keyAt(step.key),
          assertRank(evalValue(step.start, ctx)),
          assertRank(evalValue(step.stop, ctx)),
        ),
      );
      return { done: false };
    case 'assign':
      ctx.vars.set(step.as, evalValue(step.value, ctx));
      return { done: false };
    case 'when': {
      const branch = evalCond(step.cond, ctx) ? step.then : (step.else ?? []);
      return execSteps(branch, ctx);
    }
    case 'return': {
      if (isPlainReturnObject(step.value)) {
        const obj: Record<string, AtomicScalar> = {};
        for (const [k, v] of Object.entries(step.value)) {
          obj[k] = evalValue(v, ctx);
        }
        return { done: true, value: JSON.stringify(obj) };
      }
      const scalar = evalValue(step.value, ctx);
      return {
        done: true,
        value: typeof scalar === 'string' ? scalar : JSON.stringify(scalar),
      };
    }
    default: {
      const _exhaustive: never = step;
      void _exhaustive;
      return { done: false };
    }
  }
}

function evalValue(
  value: AtomicValue,
  ctx: {
    argv: readonly string[];
    vars: Map<string, AtomicScalar>;
  },
): AtomicScalar {
  if (isScalar(value)) return value;
  if ('argv' in value) {
    const raw = ctx.argv[value.argv - 1];
    if (raw === undefined) {
      throw new Error(i18n.t('atomic_flow_bad_argv', { argv: String(value.argv) }));
    }
    return raw;
  }
  if ('ref' in value) {
    if (!ctx.vars.has(value.ref)) {
      throw new Error(i18n.t('atomic_flow_missing_ref', { ref: value.ref }));
    }
    return ctx.vars.get(value.ref)!;
  }
  if ('num' in value) return toFiniteNumber(evalValue(value.num, ctx));
  if ('add' in value) {
    return (
      toFiniteNumber(evalValue(value.add[0], ctx)) +
      toFiniteNumber(evalValue(value.add[1], ctx))
    );
  }
  return (
    toFiniteNumber(evalValue(value.sub[0], ctx)) -
    toFiniteNumber(evalValue(value.sub[1], ctx))
  );
}

function toFiniteNumber(value: AtomicScalar): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && NUMERIC_TEXT.test(value)) {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  throw new Error(i18n.t('atomic_flow_bad_number', { value: String(value) }));
}

function assertPx(value: AtomicScalar): number {
  const n = toFiniteNumber(value);
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(i18n.t('atomic_flow_bad_px', { px: String(value) }));
  }
  return n;
}

/** `ZRANGE` / `ZREMRANGEBYRANK` 的 rank：任意整数（含负），与 Redis 一致 */
function assertRank(value: AtomicScalar): number {
  const n = toFiniteNumber(value);
  if (!Number.isInteger(n)) {
    throw new Error(i18n.t('atomic_flow_bad_rank', { rank: String(value) }));
  }
  return n;
}

/** 与 Lua `flow_str` 对齐：null → `null`，布尔 → `true`/`false` */
function flowStr(value: AtomicScalar): string {
  if (value === null) return 'null';
  if (value === true) return 'true';
  if (value === false) return 'false';
  return String(value);
}

function evalCond(
  cond: AtomicCondition,
  ctx: {
    argv: readonly string[];
    vars: Map<string, AtomicScalar>;
  },
): boolean {
  if ('and' in cond) return cond.and.every((c) => evalCond(c, ctx));
  if ('or' in cond) return cond.or.some((c) => evalCond(c, ctx));
  if ('eq' in cond)
    return atomicEq(evalValue(cond.eq[0], ctx), evalValue(cond.eq[1], ctx));
  if ('ne' in cond)
    return !atomicEq(evalValue(cond.ne[0], ctx), evalValue(cond.ne[1], ctx));
  if ('gt' in cond)
    return (
      toFiniteNumber(evalValue(cond.gt[0], ctx)) >
      toFiniteNumber(evalValue(cond.gt[1], ctx))
    );
  if ('lt' in cond)
    return (
      toFiniteNumber(evalValue(cond.lt[0], ctx)) <
      toFiniteNumber(evalValue(cond.lt[1], ctx))
    );
  if ('gte' in cond)
    return (
      toFiniteNumber(evalValue(cond.gte[0], ctx)) >=
      toFiniteNumber(evalValue(cond.gte[1], ctx))
    );
  return (
    toFiniteNumber(evalValue(cond.lte[0], ctx)) <=
    toFiniteNumber(evalValue(cond.lte[1], ctx))
  );
}

function atomicEq(a: AtomicScalar, b: AtomicScalar): boolean {
  if (a === null && b === null) return true;
  const left = finiteOrNull(a);
  const right = finiteOrNull(b);
  if (left !== null && right !== null) return left === right;
  return a === b;
}

function finiteOrNull(value: AtomicScalar): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && NUMERIC_TEXT.test(value)) {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}
