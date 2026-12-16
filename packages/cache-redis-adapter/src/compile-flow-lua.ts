import type {
  AtomicCondition,
  AtomicFlow,
  AtomicScalar,
  AtomicStep,
  AtomicValue,
} from '@aomex/cache';

/**
 * 把原子流程编译成 Redis Lua。只在 Redis 适配器执行时调用。
 */
export function compileFlowLua(flow: AtomicFlow): string {
  const names = [...collectRefNames(flow.steps)];
  const decl = names.length ? `    local ${names.join(', ')}\n` : '';
  // return 必须是 Lua 块的最后一句，所以步骤放进内层函数，没返回值再补未执行 return
  const body = `  local function flow_steps()\n${decl}${compileStepsLua(flow.steps, '    ')}  end\n  local flow_result = flow_steps()\n  if flow_result == nil then error('aomex:atomic_flow_no_return:') end\n  return flow_result\n`;
  const used = usedHelpers(`${FLOW_LUA_GUARD_HEAD}\n${body}`);
  const helpers = LUA_HELPERS.filter(([name]) => used.has(name))
    .map(([, src]) => src)
    .join('\n');
  return `${helpers}\n${FLOW_LUA_GUARD_HEAD}\n${body}${FLOW_LUA_GUARD_TAIL}\n`;
}

/**
 * 按依赖顺序排列：被调用的函数必须先定义。
 * 脚本正文和快照头里出现的名字才会收进来，函数体再带上它调用的名字。
 * 字符串和注释里的同名文本不算调用。
 */
const LUA_HELPERS = [
  [
    'flow_call',
    `
-- 命令失败转成 Lua 错误，外层才能在写回快照后再抛出
local function flow_call(cmd, ...)
  local result = redis.pcall(cmd, ...)
  if type(result) == 'table' and result['err'] ~= nil then error(result['err']) end
  return result
end
`.trim(),
  ],
  [
    'flow_is_num',
    `
local function flow_is_num(v)
  if type(v) == 'number' then
    return v == v and v ~= math.huge and v ~= -math.huge
  end
  if type(v) ~= 'string' then return false end
  return string.match(v, '^-?%d+$') ~= nil
    or string.match(v, '^-?%d+%.%d+$') ~= nil
    or string.match(v, '^-?%d+[eE][+-]?%d+$') ~= nil
    or string.match(v, '^-?%d+%.%d+[eE][+-]?%d+$') ~= nil
end
`.trim(),
  ],
  [
    'flow_str',
    `
local function flow_str(v)
  if v == nil then return 'null' end
  if v == true then return 'true' end
  if v == false then return 'false' end
  return tostring(v)
end
`.trim(),
  ],
  [
    'flow_fail',
    `
-- 与内存/文件适配器同一套 i18n 文案；适配器按此前缀翻译
local function flow_fail(code, v)
  error('aomex:' .. code .. ':' .. flow_str(v))
end
`.trim(),
  ],
  [
    'flow_argv',
    `
-- 缺参数要在用到时失败，未执行的分支不提前报错
local function flow_argv(i)
  if i < 1 or i > #ARGV then flow_fail('atomic_flow_bad_argv', i) end
  return ARGV[i]
end
`.trim(),
  ],
  [
    'flow_int',
    `
-- 允许前导 0 的十进制整数。写回规范数字并保留 TTL。
-- Redis INCR 会拒绝前导 0，所以这里按内存和文件适配器自己算。
local function flow_int(key, delta)
  local cur = flow_call('GET', key)
  if cur == false then
    flow_call('SET', key, string.format('%.0f', delta))
    return delta
  end
  if string.match(cur, '^-?%d+$') == nil then flow_fail('not_integer', cur) end
  local n = tonumber(cur)
  if n == nil or n ~= n or n == math.huge or n == -math.huge then
    flow_fail('not_integer', cur)
  end
  local nxt = n + delta
  if nxt ~= nxt or nxt == math.huge or nxt == -math.huge then
    flow_fail('not_integer', cur)
  end
  if nxt == 0 then nxt = 0 end
  flow_call('SET', key, string.format('%.0f', nxt), 'KEEPTTL')
  return nxt
end
`.trim(),
  ],
  [
    'flow_num',
    `
local function flow_num(v)
  if not flow_is_num(v) then flow_fail('atomic_flow_bad_number', v) end
  return tonumber(v)
end
`.trim(),
  ],
  [
    'flow_eq',
    `
local function flow_eq(a, b)
  if a == nil and b == nil then return true end
  if flow_is_num(a) and flow_is_num(b) then return tonumber(a) == tonumber(b) end
  return a == b
end
`.trim(),
  ],
  [
    'flow_px',
    `
local function flow_px(v)
  local n = flow_num(v)
  if n <= 0 or n ~= math.floor(n) then flow_fail('atomic_flow_bad_px', v) end
  return n
end
`.trim(),
  ],
  [
    'flow_rank',
    `
-- 有序集合下标必须是整数，允许负数
local function flow_rank(v)
  local n = flow_num(v)
  if n ~= math.floor(n) then flow_fail('atomic_flow_bad_rank', v) end
  return n
end
`.trim(),
  ],
  [
    'flow_stored_eq',
    `
-- 乐观锁按规范字符串比较：数字 1 只等于 "1"，布尔 true 只等于 "true"
local function flow_stored_eq(cur, expect)
  if cur == nil and expect == nil then return true end
  if cur == nil or expect == nil then return false end
  return cur == flow_str(expect)
end
`.trim(),
  ],
  [
    'flow_json',
    `
local function flow_json(v)
  if v == nil then return cjson.null end
  return v
end
`.trim(),
  ],
  [
    'flow_ok',
    `
local function flow_ok(v)
  return v ~= false and v ~= nil
end
`.trim(),
  ],
  [
    'flow_get',
    `
local function flow_get(i)
  local v = flow_call('GET', KEYS[i])
  if v == false then return nil end
  return v
end
`.trim(),
  ],
] as const;

type LuaHelper = (typeof LUA_HELPERS)[number][0];

const LUA_HELPER_SOURCE = Object.fromEntries(LUA_HELPERS) as {
  [K in LuaHelper]: string;
};
const LUA_HELPER_NAMES = new Set<LuaHelper>(LUA_HELPERS.map(([name]) => name));

function isLuaHelper(name: string): name is LuaHelper {
  return LUA_HELPER_NAMES.has(name as LuaHelper);
}

/** 快照头总会用到 `flow_call`。`flow_restore` 写在快照里，不单列。 */
function usedHelpers(source: string): Set<LuaHelper> {
  const used = referencedHelpers(source);
  // 依赖在遍历过程中追加，数组迭代会走到新元素。
  const pending = [...used];
  for (const name of pending) {
    for (const dep of referencedHelpers(LUA_HELPER_SOURCE[name])) {
      if (used.has(dep)) continue;
      used.add(dep);
      pending.push(dep);
    }
  }
  return used;
}

function referencedHelpers(source: string): Set<LuaHelper> {
  const found = new Set<LuaHelper>();
  const len = source.length;
  let i = 0;
  while (i < len) {
    const ch = source.charAt(i);
    if (ch === '-' && source.charAt(i + 1) === '-') {
      i += 2;
      while (i < len && source.charAt(i) !== '\n') i += 1;
      continue;
    }
    if (ch === "'" || ch === '"') {
      i += 1;
      while (i < len) {
        const cur = source.charAt(i);
        if (cur === '\\') {
          i += 2;
          continue;
        }
        i += 1;
        if (cur === ch) break;
      }
      continue;
    }
    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < len && isIdentPart(source.charAt(j))) j += 1;
      const name = source.slice(i, j);
      if (isLuaHelper(name)) found.add(name);
      i = j;
      continue;
    }
    i += 1;
  }
  return found;
}

function isIdentStart(ch: string): boolean {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_';
}

function isIdentPart(ch: string): boolean {
  return isIdentStart(ch) || (ch >= '0' && ch <= '9');
}

/**
 * Redis 在脚本报错后保留已执行的写。先快照 KEYS 的值和 PTTL，
 * 步骤放进 pcall，失败时写回再抛出原错误。快照本身失败时尚未写入，不走恢复。
 */
/**
 * 用 DUMP/RESTORE 快照任意类型（string / list / zset），避免 GET 遇 zset 报 WRONGTYPE。
 */
const FLOW_LUA_GUARD_HEAD = `
local flow_snap_v = {}
local flow_snap_p = {}
for i = 1, #KEYS do
  flow_snap_p[i] = flow_call('PTTL', KEYS[i])
  flow_snap_v[i] = flow_call('DUMP', KEYS[i])
end
local function flow_restore()
  for i = 1, #KEYS do
    local val = flow_snap_v[i]
    local ttl = flow_snap_p[i]
    if val == false or ttl == -2 then
      flow_call('DEL', KEYS[i])
    else
      flow_call('DEL', KEYS[i])
      if ttl == -1 then
        flow_call('RESTORE', KEYS[i], 0, val)
      elseif ttl > 0 then
        flow_call('RESTORE', KEYS[i], ttl, val)
      end
    end
  end
end
local function flow_body()
`.trim();

const FLOW_LUA_GUARD_TAIL = `
end
local flow_ran, flow_out = pcall(flow_body)
if not flow_ran then
  flow_restore()
  if type(flow_out) == 'table' and flow_out['err'] ~= nil then
    error(flow_out['err'])
  end
  error(flow_out)
end
return flow_out
`.trim();

function collectRefNames(
  steps: readonly AtomicStep[],
  into = new Set<string>(),
): Set<string> {
  for (const step of steps) {
    if ('as' in step && step.as) into.add(step.as);
    if (step.op === 'when') {
      collectRefNames(step.then, into);
      if (step.else) collectRefNames(step.else, into);
    }
  }
  return into;
}

function compileStepsLua(steps: readonly AtomicStep[], indent: string): string {
  let out = '';
  for (const step of steps) out += compileStepLua(step, indent);
  return out;
}

function compileStepLua(step: AtomicStep, indent: string): string {
  const key = (index: number) => `KEYS[${index}]`;
  switch (step.op) {
    case 'get':
      return `${indent}${step.as} = flow_get(${step.key})\n`;
    case 'set':
      return step.px === undefined
        ? `${indent}flow_call('SET', ${key(step.key)}, flow_str(${luaExpr(step.value)}))\n`
        : `${indent}flow_call('SET', ${key(step.key)}, flow_str(${luaExpr(step.value)}), 'PX', flow_px(${luaExpr(step.px)}))\n`;
    case 'setNx':
    case 'setXx': {
      const flag = step.op === 'setNx' ? 'NX' : 'XX';
      const call =
        step.px === undefined
          ? `flow_call('SET', ${key(step.key)}, flow_str(${luaExpr(step.value)}), '${flag}')`
          : `flow_call('SET', ${key(step.key)}, flow_str(${luaExpr(step.value)}), 'PX', flow_px(${luaExpr(step.px)}), '${flag}')`;
      if (!step.as) return `${indent}${call}\n`;
      return `${indent}do local flow_tmp_ok = ${call}; ${step.as} = flow_ok(flow_tmp_ok) end\n`;
    }
    case 'del':
      return `${indent}flow_call('DEL', ${key(step.key)})\n`;
    case 'getDel':
      return `${indent}do local flow_tmp_v = flow_call('GETDEL', ${key(step.key)}); if flow_tmp_v == false then flow_tmp_v = nil end; ${step.as} = flow_tmp_v end\n`;
    case 'incr':
      return `${indent}${step.as} = flow_int(${key(step.key)}, 1)\n`;
    case 'decr':
      return `${indent}${step.as} = flow_int(${key(step.key)}, -1)\n`;
    case 'compareAndSet': {
      const write =
        step.px === undefined
          ? `flow_call('SET', ${key(step.key)}, flow_str(${luaExpr(step.value)}))`
          : `flow_call('SET', ${key(step.key)}, flow_str(${luaExpr(step.value)}), 'PX', flow_px(${luaExpr(step.px)}))`;
      const assign = step.as
        ? `${step.as} = flow_tmp_hit`
        : 'flow_tmp_hit = flow_tmp_hit';
      return `${indent}do local flow_tmp_cur = flow_get(${step.key}); local flow_tmp_hit = flow_stored_eq(flow_tmp_cur, ${luaExpr(step.expect)}); if flow_tmp_hit then ${write} end; ${assign} end\n`;
    }
    case 'compareAndDel': {
      const assign = step.as
        ? `${step.as} = flow_tmp_hit`
        : 'flow_tmp_hit = flow_tmp_hit';
      return `${indent}do local flow_tmp_cur = flow_get(${step.key}); local flow_tmp_hit = flow_stored_eq(flow_tmp_cur, ${luaExpr(step.expect)}); if flow_tmp_hit and flow_tmp_cur ~= nil then flow_call('DEL', ${key(step.key)}) end; ${assign} end\n`;
    }
    case 'pttl':
      return `${indent}${step.as} = flow_call('PTTL', ${key(step.key)})\n`;
    case 'pexpire': {
      const call = `flow_call('PEXPIRE', ${key(step.key)}, flow_px(${luaExpr(step.px)}))`;
      return step.as ? `${indent}${step.as} = ${call} == 1\n` : `${indent}${call}\n`;
    }
    case 'hGet':
      return `${indent}do local flow_tmp_h = flow_call('HGET', ${key(step.key)}, flow_str(${luaExpr(step.field)})); if flow_tmp_h == false then flow_tmp_h = nil end; ${step.as} = flow_tmp_h end\n`;
    case 'hSet':
      return `${indent}flow_call('HSET', ${key(step.key)}, flow_str(${luaExpr(step.field)}), flow_str(${luaExpr(step.value)}))\n`;
    case 'hGetDel':
      return `${indent}do local flow_tmp_f = flow_str(${luaExpr(step.field)}); local flow_tmp_h = flow_call('HGET', ${key(step.key)}, flow_tmp_f); if flow_tmp_h == false then ${step.as} = nil else flow_call('HDEL', ${key(step.key)}, flow_tmp_f); ${step.as} = flow_tmp_h end end\n`;
    case 'zRemRangeByScore':
      return `${indent}${step.as} = flow_call('ZREMRANGEBYSCORE', ${key(step.key)}, flow_num(${luaExpr(step.min)}), flow_num(${luaExpr(step.max)}))\n`;
    case 'zCard':
      return `${indent}${step.as} = flow_call('ZCARD', ${key(step.key)})\n`;
    case 'zAdd':
      return `${indent}${step.as} = flow_call('ZADD', ${key(step.key)}, flow_num(${luaExpr(step.score)}), flow_str(${luaExpr(step.member)}))\n`;
    case 'zRange':
      return `${indent}do local flow_tmp_zr = flow_call('ZRANGE', ${key(step.key)}, flow_rank(${luaExpr(step.start)}), flow_rank(${luaExpr(step.stop)})); if type(flow_tmp_zr) == 'table' and flow_tmp_zr[1] ~= nil then ${step.as} = flow_tmp_zr[1] else ${step.as} = nil end end\n`;
    case 'zRemRangeByRank':
      return `${indent}${step.as} = flow_call('ZREMRANGEBYRANK', ${key(step.key)}, flow_rank(${luaExpr(step.start)}), flow_rank(${luaExpr(step.stop)}))\n`;
    case 'assign':
      return `${indent}${step.as} = ${luaExpr(step.value)}\n`;
    case 'when': {
      let body = `${indent}if ${luaCond(step.cond)} then\n`;
      body += compileStepsLua(step.then, indent + '  ');
      if (step.else?.length) {
        body += `${indent}else\n`;
        body += compileStepsLua(step.else, indent + '  ');
      }
      body += `${indent}end\n`;
      return body;
    }
    case 'return':
      return compileReturnLua(step.value, indent);
    default: {
      const _exhaustive: never = step;
      void _exhaustive;
      return '';
    }
  }
}

function compileReturnLua(
  value: AtomicValue | Readonly<Record<string, AtomicValue>>,
  indent: string,
): string {
  if (isPlainReturnObject(value)) {
    const fields = Object.entries(value)
      .map(([k, v]) => `[${luaString(k)}]=flow_json(${luaExpr(v)})`)
      .join(', ');
    return `${indent}return cjson.encode({${fields}})\n`;
  }
  if (isScalar(value)) {
    if (typeof value === 'string') return `${indent}return ${luaString(value)}\n`;
    return `${indent}return ${luaString(JSON.stringify(value))}\n`;
  }
  return `${indent}do local flow_tmp_r = ${luaExpr(value)}; if type(flow_tmp_r) == 'string' then return flow_tmp_r else return cjson.encode(flow_json(flow_tmp_r)) end end\n`;
}

function luaExpr(value: AtomicValue): string {
  if (isScalar(value)) {
    if (value === null) return 'nil';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '0';
    return luaString(value);
  }
  if ('argv' in value) return `flow_argv(${value.argv})`;
  if ('ref' in value) return value.ref;
  if ('num' in value) return `flow_num(${luaExpr(value.num)})`;
  if ('add' in value) {
    return `(flow_num(${luaExpr(value.add[0])}) + flow_num(${luaExpr(value.add[1])}))`;
  }
  if ('sub' in value) {
    return `(flow_num(${luaExpr(value.sub[0])}) - flow_num(${luaExpr(value.sub[1])}))`;
  }
  const _exhaustive: never = value;
  return _exhaustive;
}

function luaCond(cond: AtomicCondition): string {
  if ('and' in cond) return `(${cond.and.map((item) => luaCond(item)).join(' and ')})`;
  if ('or' in cond) return `(${cond.or.map((item) => luaCond(item)).join(' or ')})`;
  if ('eq' in cond) return `flow_eq(${luaExpr(cond.eq[0])}, ${luaExpr(cond.eq[1])})`;
  if ('ne' in cond)
    return `(not flow_eq(${luaExpr(cond.ne[0])}, ${luaExpr(cond.ne[1])}))`;
  if ('gt' in cond) {
    return `(flow_num(${luaExpr(cond.gt[0])}) > flow_num(${luaExpr(cond.gt[1])}))`;
  }
  if ('lt' in cond) {
    return `(flow_num(${luaExpr(cond.lt[0])}) < flow_num(${luaExpr(cond.lt[1])}))`;
  }
  if ('gte' in cond) {
    return `(flow_num(${luaExpr(cond.gte[0])}) >= flow_num(${luaExpr(cond.gte[1])}))`;
  }
  return `(flow_num(${luaExpr(cond.lte[0])}) <= flow_num(${luaExpr(cond.lte[1])}))`;
}

function luaString(value: string): string {
  let out = "'";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (ch === '\\') out += '\\\\';
    else if (ch === "'") out += "\\'";
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (code < 32 || code === 127) out += `\\${code.toString().padStart(3, '0')}`;
    else out += ch;
  }
  return `${out}'`;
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

/** 与流程执行器一致：只有单独一个表达式键才不是返回对象。 */
function isPlainReturnObject(
  value: AtomicValue | Readonly<Record<string, AtomicValue>>,
): value is Readonly<Record<string, AtomicValue>> {
  if (value === null || typeof value !== 'object') return false;
  const keys = Object.keys(value);
  return !(keys.length === 1 && keys[0] !== undefined && VALUE_EXPR_KEYS.has(keys[0]));
}
