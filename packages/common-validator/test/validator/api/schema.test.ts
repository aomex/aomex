import { expect, test } from 'vitest';
import {
  ObjectValidator,
  ValidateDeniedError,
  ValidatorSchema,
  rule,
  schema,
  validate,
} from '../../../src';

const userSchema = schema({
  id: rule.int(),
  name: rule.string(),
  age: rule.int().optional(),
  email: rule.email(),
});

test('创建 ValidatorSchema', () => {
  expect(userSchema).toBeInstanceOf(ValidatorSchema);
  expect(userSchema['name']).toBeUndefined();
});

test('asName 设置名称，不改变字段', async () => {
  const named = userSchema.asName('User');
  expect(named).toBeInstanceOf(ValidatorSchema);
  expect(named).not.toBe(userSchema);
  expect(named['name']).toBe('User');
  expect(userSchema['name']).toBeUndefined();

  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, named),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: undefined,
  });
});

test('派生操作不继承 name', () => {
  const named = userSchema.asName('User');
  expect(named.pick('id')['name']).toBeUndefined();
  expect(named.omit('id')['name']).toBeUndefined();
  expect(named.extend({ tag: rule.string() })['name']).toBeUndefined();
  expect(named.extend(schema({ tag: rule.string() }))['name']).toBeUndefined();
  expect(named.extend('name', (v) => v.trim())['name']).toBeUndefined();
  expect(named.partial()['name']).toBeUndefined();
  expect(named.partial('name')['name']).toBeUndefined();
  expect(named.required()['name']).toBeUndefined();
  expect(named.required('age')['name']).toBeUndefined();
  expect(named.strict()['name']).toBeUndefined();
  expect(named.strict(false)['name']).toBeUndefined();
  expect(named.deepStrict()['name']).toBeUndefined();
  expect(named.deepStrict(false)['name']).toBeUndefined();
});

test('rule.object(schema) 转为 ObjectValidator 并可校验', async () => {
  const validator = rule.object(userSchema);
  expect(validator).toBeInstanceOf(ObjectValidator);
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com', age: '18' }, validator),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: 18,
  });
});

test('可直接交给 validate', async () => {
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, userSchema),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: undefined,
  });

  await expect(
    validate({ id: 'x', name: 'a', email: 'a@b.com' }, userSchema),
  ).rejects.toThrow(ValidateDeniedError);
});

test('pick：剩余参数与数组形式等价', async () => {
  const byRest = userSchema.pick('id', 'name');
  const byArr = userSchema.pick(['id', 'name']);

  const data = { id: '1', name: 'a', email: 'a@b.com', age: '9' };
  await expect(validate(data, byRest)).resolves.toStrictEqual({ id: 1, name: 'a' });
  await expect(validate(data, byArr)).resolves.toStrictEqual({ id: 1, name: 'a' });
});

test('omit：剩余参数与数组形式等价', async () => {
  const byRest = userSchema.omit('id', 'age');
  const byArr = userSchema.omit(['id', 'age']);

  const data = { id: '1', name: 'a', email: 'a@b.com', age: '9' };
  await expect(validate(data, byRest)).resolves.toStrictEqual({
    name: 'a',
    email: 'a@b.com',
  });
  await expect(validate(data, byArr)).resolves.toStrictEqual({
    name: 'a',
    email: 'a@b.com',
  });
});

test('extend：追加与同名覆盖', async () => {
  const extended = userSchema.extend({
    phone: rule.string(),
    name: rule.string().optional(),
  });

  await expect(
    validate({ id: '1', email: 'a@b.com', phone: '123' }, extended),
  ).resolves.toStrictEqual({
    id: 1,
    email: 'a@b.com',
    phone: '123',
    name: undefined,
    age: undefined,
  });

  await expect(
    validate({ id: '1', email: 'a@b.com', phone: '123', name: 'tom' }, extended),
  ).resolves.toStrictEqual({
    id: 1,
    email: 'a@b.com',
    phone: '123',
    name: 'tom',
    age: undefined,
  });
});

test('extend(schema)：同名键以传入 schema 为准', async () => {
  const extended = userSchema.extend(
    schema({
      name: rule.string().optional(),
      role: rule.enum(['admin', 'user']),
    }),
  );

  await expect(
    validate({ id: '1', email: 'a@b.com', role: 'admin' }, extended),
  ).resolves.toStrictEqual({
    id: 1,
    email: 'a@b.com',
    role: 'admin',
    name: undefined,
    age: undefined,
  });
});

test('extend(key, map)：基于已有字段改写', async () => {
  const trimmed = userSchema.extend('name', (v) => v.trim());
  await expect(
    validate({ id: '1', name: '  tom  ', email: 'a@b.com' }, trimmed),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'tom',
    email: 'a@b.com',
    age: undefined,
  });

  const replaced = userSchema.extend('name', () => rule.int());
  await expect(
    validate({ id: '1', name: '42', email: 'a@b.com' }, replaced),
  ).resolves.toStrictEqual({
    id: 1,
    name: 42,
    email: 'a@b.com',
    age: undefined,
  });

  const optionalized = userSchema.extend('name', (v) => v.optional());
  await expect(
    validate({ id: '1', email: 'a@b.com' }, optionalized),
  ).resolves.toStrictEqual({
    id: 1,
    email: 'a@b.com',
    name: undefined,
    age: undefined,
  });
});

test('partial：全部字段可选', async () => {
  const patched = userSchema.partial();
  await expect(validate({}, patched)).resolves.toStrictEqual({
    id: undefined,
    name: undefined,
    age: undefined,
    email: undefined,
  });
  await expect(validate({ name: 'a' }, patched)).resolves.toStrictEqual({
    id: undefined,
    name: 'a',
    age: undefined,
    email: undefined,
  });
});

test('partial：指定字段，剩余参数与数组形式等价', async () => {
  const byRest = userSchema.partial('name', 'email');
  const byArr = userSchema.partial(['name', 'email']);

  await expect(validate({ id: '1' }, byRest)).resolves.toStrictEqual({
    id: 1,
    name: undefined,
    age: undefined,
    email: undefined,
  });
  await expect(validate({ id: '1' }, byArr)).resolves.toStrictEqual({
    id: 1,
    name: undefined,
    age: undefined,
    email: undefined,
  });

  await expect(validate({}, byRest)).rejects.toThrow(ValidateDeniedError);
});

test('required：全部字段必填', async () => {
  const allRequired = userSchema.required();
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, allRequired),
  ).rejects.toThrow(ValidateDeniedError);
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com', age: '18' }, allRequired),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: 18,
  });
});

test('required：指定字段，剩余参数与数组形式等价', async () => {
  const byRest = userSchema.required('age');
  const byArr = userSchema.required(['age']);

  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, byRest),
  ).rejects.toThrow(ValidateDeniedError);
  await expect(validate({ id: '1', name: 'a', email: 'a@b.com' }, byArr)).rejects.toThrow(
    ValidateDeniedError,
  );

  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com', age: '9' }, byRest),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: 9,
  });
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com', age: '9' }, byArr),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: 9,
  });
});

test('required：有 default 时可调用，字段保持 default（no-op）', async () => {
  const withDefault = schema({
    name: rule.string().optional(),
    page: rule.int().default(1),
  });
  const tightened = withDefault.required();
  expect(tightened['rules'].page['config'].required).toBe(false);
  expect(tightened['rules'].page['config'].defaultValue).toBe(1);
  expect(tightened['rules'].name['config'].required).toBe(true);

  await expect(validate({}, tightened)).rejects.toThrow(ValidateDeniedError);
  await expect(validate({ name: 'a' }, tightened)).resolves.toStrictEqual({
    name: 'a',
    page: 1,
  });
});

test('required：与 partial 互逆', async () => {
  const roundtrip = userSchema.partial().required();
  await expect(validate({ name: 'a' }, roundtrip)).rejects.toThrow(ValidateDeniedError);
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com', age: '2' }, roundtrip),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: 2,
  });
});

test('partial/required：空数组不等于无参全量', async () => {
  // 绕过类型：[] 解包后应 no-op，不能退化成全量 optional/required
  const partialEmpty = userSchema.partial([] as any) as unknown as typeof userSchema;
  expect(partialEmpty['rules'].id['config'].required).toBe(true);
  expect(partialEmpty['rules'].age['config'].required).toBe(false);

  const requiredEmpty = userSchema.required([] as any) as unknown as typeof userSchema;
  expect(requiredEmpty['rules'].age['config'].required).toBe(false);

  const partialAll = userSchema.partial();
  expect(partialAll['rules'].id['config'].required).toBe(false);
});

test('required：指定已必填键为 no-op；required 后再 partial', async () => {
  const same = userSchema.required('name');
  expect(same['rules'].name['config'].required).toBe(true);
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, same),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: undefined,
  });

  const againPartial = userSchema.required().partial('age');
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, againPartial),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: undefined,
  });
  await expect(validate({ id: '1', name: 'a' }, againPartial)).rejects.toThrow(
    ValidateDeniedError,
  );
});

test('嵌套 object 与 array', async () => {
  const nested = schema({
    user: rule.object(userSchema.pick('id', 'name')),
    list: rule.array(userSchema.pick('id')),
  });

  await expect(
    validate(
      {
        user: { id: '1', name: 'a', email: 'ignored' },
        list: [{ id: '2' }, { id: '3' }],
      },
      nested,
    ),
  ).resolves.toStrictEqual({
    user: { id: 1, name: 'a' },
    list: [{ id: 2 }, { id: 3 }],
  });
});

test('嵌套裸对象入库前转为 ObjectValidator', async () => {
  const nested = schema({
    profile: {
      bio: rule.string(),
      meta: {
        level: rule.int(),
      },
    },
  });
  expect(nested['rules'].profile).toBeInstanceOf(ObjectValidator);
  expect(
    (nested['rules'].profile as unknown as ObjectValidator)['config'].properties!['meta'],
  ).toBeInstanceOf(ObjectValidator);

  await expect(
    validate({ profile: { bio: 'hi', meta: { level: '2' } } }, nested),
  ).resolves.toStrictEqual({
    profile: { bio: 'hi', meta: { level: 2 } },
  });
});

test('schema 对象→数组→对象', async () => {
  const nested = schema({
    list: rule.array({
      profile: {
        bio: rule.string(),
      },
    }),
  });
  await expect(
    validate({ list: [{ profile: { bio: 'x' } }] }, nested),
  ).resolves.toStrictEqual({
    list: [{ profile: { bio: 'x' } }],
  });
});

test('extend 嵌套裸对象同样规范化', async () => {
  const extended = userSchema.extend({
    address: {
      city: rule.string(),
    },
  });
  expect(extended['rules'].address).toBeInstanceOf(ObjectValidator);
  await expect(
    validate(
      {
        id: 1,
        name: 'a',
        email: 'a@b.com',
        address: { city: 'SH' },
      },
      extended,
    ),
  ).resolves.toMatchObject({
    address: { city: 'SH' },
  });
});

test('partial / required：含 transform 的字段也可改缺省', async () => {
  const withTransform = schema({
    id: rule.int(),
    name: rule.string().transform((s) => s.length),
  });
  const patched = withTransform.partial();
  await expect(validate({}, patched)).resolves.toStrictEqual({
    id: undefined,
    name: undefined,
  });
  await expect(validate({ id: '1', name: 'ab' }, patched)).resolves.toStrictEqual({
    id: 1,
    name: 2,
  });
  const requiredName = patched.required('name');
  await expect(validate({ name: 'ab' }, requiredName)).resolves.toStrictEqual({
    id: undefined,
    name: 2,
  });
});

test('strict：只改顶层字段，不改动原 schema 与子规则', async () => {
  const nested = schema({
    id: rule.int(),
    profile: { age: rule.int() },
  });
  const strictSchema = nested.strict();
  expect(strictSchema).toBeInstanceOf(ValidatorSchema);
  expect(strictSchema).not.toBe(nested);
  expect(nested['rules'].id['config'].strict).toBe(false);
  expect(strictSchema['rules'].id['config'].strict).toBe(true);
  expect(strictSchema['rules'].profile['config'].strict).toBe(true);
  expect(
    strictSchema['rules'].profile['config'].properties!['age']!['config'].strict,
  ).toBe(false);

  await expect(
    validate({ id: 1, profile: { age: '18' } }, strictSchema),
  ).resolves.toStrictEqual({
    id: 1,
    profile: { age: 18 },
  });
  await expect(validate({ id: '1', profile: { age: 18 } }, strictSchema)).rejects.toThrow(
    ValidateDeniedError,
  );
});

test('deepStrict：统一打开严格模式，不改动原 schema', async () => {
  const strictSchema = userSchema.deepStrict();
  expect(strictSchema).toBeInstanceOf(ValidatorSchema);
  expect(strictSchema).not.toBe(userSchema);
  expect(userSchema['rules'].id['config'].strict).toBe(false);
  expect(strictSchema['rules'].id['config'].strict).toBe(true);
  expect(strictSchema['rules'].name['config'].strict).toBe(true);

  await expect(
    validate({ id: 1, name: 'a', email: 'a@b.com' }, strictSchema),
  ).resolves.toStrictEqual({
    id: 1,
    name: 'a',
    email: 'a@b.com',
    age: undefined,
  });
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, strictSchema),
  ).rejects.toThrow(ValidateDeniedError);
  await expect(
    validate({ id: '1', name: 'a', email: 'a@b.com' }, userSchema),
  ).resolves.toMatchObject({ id: 1 });
});

test('strict(false) / deepStrict(false)：字段严格模式关闭', async () => {
  const loose = schema({ id: rule.int() }).strict().strict(false);
  expect(loose['rules'].id['config'].strict).toBe(false);
  await expect(validate({ id: '1' }, loose)).resolves.toStrictEqual({ id: 1 });

  const deepLoose = schema({
    profile: { age: rule.int() },
  })
    .deepStrict()
    .deepStrict(false);
  expect(deepLoose['rules'].profile['config'].strict).toBe(false);
  expect(deepLoose['rules'].profile['config'].properties!['age']!['config'].strict).toBe(
    false,
  );
  await expect(validate({ profile: { age: '18' } }, deepLoose)).resolves.toStrictEqual({
    profile: { age: 18 },
  });
});

test('deepStrict：覆盖字段上已有的严格状态', async () => {
  const kept = schema({ id: rule.int().strict() }).deepStrict(false);
  expect(kept['rules'].id['config'].strict).toBe(false);
  await expect(validate({ id: '1' }, kept)).resolves.toStrictEqual({ id: 1 });
});

test('deepStrict：嵌套对象、数组、元组、组合器与附加字段一并生效', async () => {
  const nested = schema({
    profile: { age: rule.int() },
    ids: rule.array(rule.int()),
    pos: rule.tuple([rule.int()]),
    choice: rule.oneOf([rule.int(), rule.literal('x')]),
    both: rule.allOf([rule.int(), rule.int().min(0)]),
    either: rule.anyOf([rule.int(), rule.literal('x')]),
    rest: rule.tuple([rule.string()]).rest(rule.int()),
    bag: rule.object({}).additional({ value: rule.int() }),
  });
  const strictNested = nested.deepStrict();

  expect(strictNested['rules'].profile['config'].strict).toBe(true);
  expect(
    strictNested['rules'].profile['config'].properties!['age']!['config'].strict,
  ).toBe(true);
  expect(nested['rules'].profile['config'].properties!['age']!['config'].strict).toBe(
    false,
  );
  expect(strictNested['rules'].ids['config'].itemValidator!['config'].strict).toBe(true);
  expect(strictNested['rules'].pos['config'].tupleValidators[0]!['config'].strict).toBe(
    true,
  );
  expect(strictNested['rules'].choice['config'].validators[0]!['config'].strict).toBe(
    true,
  );
  expect(strictNested['rules'].both['config'].validators[0]!['config'].strict).toBe(true);
  expect(strictNested['rules'].either['config'].validators[0]!['config'].strict).toBe(
    true,
  );
  expect(strictNested['rules'].rest['config'].restValidator!['config'].strict).toBe(true);
  const additional = strictNested['rules'].bag['config'].keepAdditional;
  expect(typeof additional === 'object' && additional.value!['config'].strict).toBe(true);

  await expect(
    validate(
      {
        profile: { age: 1 },
        ids: [1],
        pos: [1],
        choice: 1,
        both: 1,
        either: 1,
        rest: ['x', 1],
        bag: { n: 1 },
      },
      strictNested,
    ),
  ).resolves.toStrictEqual({
    profile: { age: 1 },
    ids: [1],
    pos: [1],
    choice: 1,
    both: 1,
    either: 1,
    rest: ['x', 1],
    bag: { n: 1 },
  });

  const validNested = {
    profile: { age: 1 },
    ids: [1],
    pos: [1],
    choice: 1,
    both: 1,
    either: 1,
    rest: ['x', 1],
    bag: { n: 1 },
  };

  await expect(
    validate({ ...validNested, profile: { age: '1' } }, strictNested),
  ).rejects.toThrow(ValidateDeniedError);
  await expect(validate({ ...validNested, ids: ['1'] }, strictNested)).rejects.toThrow(
    ValidateDeniedError,
  );
  await expect(validate({ ...validNested, pos: ['1'] }, strictNested)).rejects.toThrow(
    ValidateDeniedError,
  );
  await expect(validate({ ...validNested, choice: '1' }, strictNested)).rejects.toThrow(
    ValidateDeniedError,
  );
  await expect(validate({ ...validNested, both: '1' }, strictNested)).rejects.toThrow(
    ValidateDeniedError,
  );
  await expect(validate({ ...validNested, either: '1' }, strictNested)).rejects.toThrow(
    ValidateDeniedError,
  );
  await expect(
    validate({ ...validNested, rest: ['x', '1'] }, strictNested),
  ).rejects.toThrow(ValidateDeniedError);
  await expect(
    validate({ ...validNested, bag: { n: '1' } }, strictNested),
  ).resolves.toMatchObject({ bag: {} });
});

test('deepStrict：嵌套字符串接受空串', async () => {
  const strictSchema = schema({
    name: rule.string(),
    nick: rule.string().optional(),
  }).deepStrict();
  await expect(validate({ name: '', nick: '' }, strictSchema)).resolves.toStrictEqual({
    name: '',
    nick: '',
  });
  await expect(
    validate({ id: 1, name: '', email: 'a@b.com' }, userSchema),
  ).rejects.toThrow(ValidateDeniedError);
});

test('strict / deepStrict：空 schema 仍返回新实例', () => {
  const empty = schema({});
  const strictEmpty = empty.strict();
  const deepEmpty = empty.deepStrict();
  expect(strictEmpty).toBeInstanceOf(ValidatorSchema);
  expect(strictEmpty).not.toBe(empty);
  expect(deepEmpty).toBeInstanceOf(ValidatorSchema);
  expect(deepEmpty).not.toBe(empty);
});

test('链式派生后仍可校验', async () => {
  const createUser = userSchema
    .omit('id')
    .extend({ password: rule.string() })
    .partial('age');

  await expect(
    validate({ name: 'a', email: 'a@b.com', password: 'secret' }, createUser),
  ).resolves.toStrictEqual({
    name: 'a',
    email: 'a@b.com',
    password: 'secret',
    age: undefined,
  });
});
