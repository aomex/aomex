import { Decimal, validate } from '@aomex/common';
import { mongo } from 'mongoose';
import { expect, test } from 'vitest';
import { field, MongooseField } from '../../src';
import {
  fieldToInputValidator,
  fieldToOutputValidator,
} from '../../src/libs/field-to-validator';

class UnknownField extends MongooseField {
  constructor() {
    super('unknown');
  }
}

test('写入校验覆盖各字段形态', async () => {
  const when = new Date('2026-01-02T00:00:00.000Z');
  const input = fieldToInputValidator(
    field.object({
      email: field.string().shape('email'),
      site: field.string().shape('url'),
      code: field.string().shape('ulid'),
      ip: field.string().shape('ip', 'v4'),
      hash: field.string().shape('hash', 'sha256'),
      name: field.string().minLength(1).maxLength(8).match(/^neo$/),
      status: field.string().enum(['on', 'off']).minLength(1).match(/^on$/),
      age: field.number().min(1).max(9),
      count: field.int().enum([1, 2]),
      score: field.number().enum([1, 2]).min(1).max(2),
      flag: field.boolean(),
      when: field.date().min(new Date('2026-01-01')).max(new Date('2026-12-31')),
      payload: field.buffer(),
      big: field.bigint(),
      amount: field.decimal128(),
      owner: field.objectId(),
      uuid: field.uuid(),
      role: field.literal('admin'),
      tags: field.array(field.string()),
      pair: field.tuple([field.string(), field.number()]).rest(field.boolean()),
      bag: field.map(field.number()),
      value: field.anyOf([field.string(), field.number()]),
    }),
  );
  await expect(
    validate(
      {
        email: 'a@example.com',
        site: 'https://example.com',
        code: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
        ip: '127.0.0.1',
        hash: 'a'.repeat(64),
        name: 'neo',
        status: 'on',
        age: 2,
        count: 1,
        score: 2,
        flag: true,
        when,
        payload: Buffer.from('hi'),
        big: 2n,
        amount: '1.5',
        owner: '67e4c72dd163c5dbf922b752',
        uuid: '550e8400-e29b-41d4-a716-446655440000',
        role: 'admin',
        tags: ['a'],
        pair: ['a', 1, true],
        bag: { n: 1 },
        value: 'x',
      },
      input,
    ),
  ).resolves.toMatchObject({ name: 'neo', role: 'admin' });
  await expect(validate({ name: 'neo', age: 0 }, input)).rejects.toThrow();
  await expect(
    validate(
      {
        email: 'a@example.com',
        site: 'https://example.com',
        code: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
        ip: '127.0.0.1',
        hash: 'a'.repeat(64),
        name: 'neo',
        status: 'off',
        age: 2,
        count: 1,
        score: 2,
        flag: true,
        when,
        payload: Buffer.from('hi'),
        big: 2n,
        amount: '1.5',
        owner: '67e4c72dd163c5dbf922b752',
        uuid: '550e8400-e29b-41d4-a716-446655440000',
        role: 'admin',
        tags: ['a'],
        pair: ['a', 1, true],
        bag: { n: 1 },
        value: 'x',
      },
      input,
    ),
  ).rejects.toThrow();
  expect(fieldToInputValidator(field.int().enum([1, 2]))).toBeTruthy();
  await expect(
    validate(0, fieldToInputValidator(field.int().enum([0, 1, 2]))),
  ).resolves.toBe(0);
  await expect(
    validate(2147483647, fieldToInputValidator(field.int().enum([2147483647]))),
  ).resolves.toBe(2147483647);
  await expect(
    validate(2147483648, fieldToInputValidator(field.int().enum([2147483648]))),
  ).rejects.toThrow();
  await expect(validate(2147483647, fieldToInputValidator(field.int()))).resolves.toBe(
    2147483647,
  );
  await expect(validate(-2147483648, fieldToInputValidator(field.int()))).resolves.toBe(
    -2147483648,
  );
  await expect(
    validate(2147483648, fieldToInputValidator(field.int())),
  ).rejects.toThrow();
  await expect(
    validate(-2147483649, fieldToInputValidator(field.int())),
  ).rejects.toThrow();
  await expect(
    validate(9223372036854775807n, fieldToInputValidator(field.bigint())),
  ).resolves.toBe(9223372036854775807n);
  await expect(
    validate(9223372036854775808n, fieldToInputValidator(field.bigint())),
  ).rejects.toThrow();
  await expect(
    validate(3, fieldToInputValidator(field.number().enum([1, 2, 3]).max(2))),
  ).rejects.toThrow();
  await expect(
    validate(2, fieldToInputValidator(field.number().enum([1, 2, 3]).max(2))),
  ).resolves.toBe(2);
  await expect(
    validate(1, fieldToInputValidator(field.number().enum([1, 2, 3]).min(2))),
  ).rejects.toThrow();
  await expect(
    validate(2, fieldToInputValidator(field.number().enum([1, 2, 3]).min(2))),
  ).resolves.toBe(2);
  await expect(
    validate(1, fieldToInputValidator(field.number().enum([1, 2, 3]).min(4))),
  ).rejects.toThrow();
  await expect(
    validate('on', fieldToInputValidator(field.string().enum(['on']).minLength(3))),
  ).rejects.toThrow();
  await expect(
    validate(
      'off',
      fieldToInputValidator(field.string().enum(['on', 'off']).match(/^on$/)),
    ),
  ).rejects.toThrow();
  await expect(
    validate(
      'toolong',
      fieldToInputValidator(field.string().enum(['on', 'toolong']).maxLength(3)),
    ),
  ).rejects.toThrow();
  await expect(
    // @ts-expect-error 运行时缺省按 v4 检查
    validate('127.0.0.1', fieldToInputValidator(field.string().shape('ip'))),
  ).resolves.toBe('127.0.0.1');
  await expect(
    // @ts-expect-error 运行时缺省按 sha256 检查
    validate('a'.repeat(64), fieldToInputValidator(field.string().shape('hash'))),
  ).resolves.toBe('a'.repeat(64));
  await expect(validate('x', fieldToInputValidator(new UnknownField()))).resolves.toBe(
    'x',
  );
  await expect(validate(when, fieldToInputValidator(field.date()))).resolves.toEqual(
    when,
  );
});

test('读出校验接受 Decimal 实例，非严格模式也可从字符串还原', async () => {
  const output = fieldToOutputValidator(
    field.object({
      amount: field.decimal128(),
      score: field.decimal128(),
      count: field.int(),
      big: field.bigint(),
      flag: field.boolean(),
      tags: field.array(field.string()),
      pair: field.tuple([field.string()]).rest(field.number()),
      bag: field.map(field.string()),
      value: field.anyOf([field.string(), field.number()]),
      extra: field.object({ name: field.string() }).additional(field.number()),
    }),
  );
  const parsed = (await validate(
    {
      amount: '1.5',
      score: '2',
      count: 1,
      big: 2n,
      flag: true,
      tags: ['a'],
      pair: ['a', 1],
      bag: { name: 'neo' },
      value: 1,
      extra: { name: 'neo', n: 1 },
    },
    output,
  )) as { amount: { toString(): string }; flag: boolean };
  expect(parsed.amount.toString()).toBe('1.5');
  expect(parsed.flag).toBe(true);
  await expect(
    validate(
      {
        amount: new Decimal('1.5'),
        score: new Decimal('2'),
        count: 1,
        big: 2n,
        flag: true,
        tags: ['a'],
        pair: ['a', 1],
        bag: { name: 'neo' },
        value: 1,
        extra: { name: 'neo', n: 1 },
      },
      output.deepStrict(),
    ),
  ).resolves.toMatchObject({ flag: true });
  await expect(
    validate({ amount: '1.5', score: '2' }, output.deepStrict()),
  ).rejects.toThrow();
  await expect(validate({ amount: 'nope', score: '1' }, output)).rejects.toThrow();
  await expect(validate({ amount: 'NaN', score: '1' }, output)).rejects.toThrow();
  await expect(
    validate(
      {
        amount: mongo.Decimal128.fromString('1.5'),
        score: new Decimal('2'),
      },
      output,
    ),
  ).rejects.toThrow();
  await expect(
    validate(0, fieldToOutputValidator(field.int().enum([0, 1]))),
  ).resolves.toBe(0);
  await expect(validate(-2147483648, fieldToOutputValidator(field.int()))).resolves.toBe(
    -2147483648,
  );
  await expect(
    validate(2147483648, fieldToOutputValidator(field.int())),
  ).rejects.toThrow();
  await expect(
    validate(-9223372036854775808n, fieldToOutputValidator(field.bigint())),
  ).resolves.toBe(-9223372036854775808n);
  await expect(
    validate(9223372036854775807n, fieldToOutputValidator(field.bigint())),
  ).resolves.toBe(9223372036854775807n);
  await expect(validate(2n, fieldToOutputValidator(field.bigint()))).resolves.toBe(2n);
  await expect(validate(2, fieldToOutputValidator(field.bigint()))).resolves.toBe(2n);
  await expect(
    validate('9223372036854775808', fieldToOutputValidator(field.bigint())),
  ).rejects.toThrow();
  await expect(
    validate('-9223372036854775809', fieldToOutputValidator(field.bigint())),
  ).rejects.toThrow();
  await expect(
    validate(9223372036854775808n, fieldToOutputValidator(field.bigint())),
  ).rejects.toThrow();
  await expect(
    validate(-9223372036854775809n, fieldToOutputValidator(field.bigint())),
  ).rejects.toThrow();
  await expect(validate('1.5', fieldToOutputValidator(field.bigint()))).rejects.toThrow();
  await expect(
    validate(2n, fieldToOutputValidator(field.bigint()).deepStrict()),
  ).resolves.toBe(2n);
  await expect(
    validate('2', fieldToOutputValidator(field.bigint()).deepStrict()),
  ).rejects.toThrow();
  const payload = Buffer.from('hi');
  await expect(validate(payload, fieldToOutputValidator(field.buffer()))).resolves.toBe(
    payload,
  );
  await expect(
    validate(Buffer.alloc(0), fieldToOutputValidator(field.buffer())),
  ).resolves.toEqual(Buffer.alloc(0));
  await expect(validate('aGk=', fieldToOutputValidator(field.buffer()))).resolves.toEqual(
    payload,
  );
  await expect(
    validate(payload, fieldToOutputValidator(field.buffer()).deepStrict()),
  ).resolves.toBe(payload);
  await expect(
    validate('aGk=', fieldToOutputValidator(field.buffer()).deepStrict()),
  ).rejects.toThrow();
  await expect(validate('aGk', fieldToOutputValidator(field.buffer()))).rejects.toThrow();
  await expect(
    validate('aG k=', fieldToOutputValidator(field.buffer())),
  ).rejects.toThrow();
  const owner = mongo.ObjectId.createFromHexString('67e4c72dd163c5dbf922b752');
  await expect(validate(owner, fieldToOutputValidator(field.objectId()))).resolves.toBe(
    owner,
  );
  await expect(
    validate(owner.toHexString(), fieldToOutputValidator(field.objectId())),
  ).resolves.toEqual(owner);
  await expect(
    validate(owner, fieldToOutputValidator(field.objectId()).deepStrict()),
  ).resolves.toBe(owner);
  await expect(
    validate(owner.toHexString(), fieldToOutputValidator(field.objectId()).deepStrict()),
  ).rejects.toThrow();
  const uuid = '550e8400-e29b-41d4-a716-446655440000';
  await expect(validate(uuid, fieldToOutputValidator(field.uuid()))).resolves.toBe(uuid);
  await expect(
    validate(uuid.toUpperCase(), fieldToOutputValidator(field.uuid())),
  ).resolves.toBe(uuid.toUpperCase());
  await expect(
    validate(uuid, fieldToOutputValidator(field.uuid()).deepStrict()),
  ).resolves.toBe(uuid);
  await expect(
    validate('not-a-uuid', fieldToOutputValidator(field.uuid())),
  ).rejects.toThrow();
  await expect(
    validate(new mongo.UUID(uuid), fieldToOutputValidator(field.uuid())),
  ).rejects.toThrow();
  await expect(
    validate(new mongo.UUID(uuid), fieldToOutputValidator(field.uuid()).deepStrict()),
  ).rejects.toThrow();
  await expect(
    validate('on', fieldToOutputValidator(field.string().enum(['on']).maxLength(1))),
  ).rejects.toThrow();
  await expect(
    validate('neo', fieldToOutputValidator(field.string().minLength(1).maxLength(8))),
  ).resolves.toBe('neo');
  await expect(
    validate('neo', fieldToOutputValidator(field.string().match(/^neo$/))),
  ).resolves.toBe('neo');
  await expect(
    validate(2, fieldToOutputValidator(field.number().min(1).max(9))),
  ).resolves.toBe(2);
  await expect(
    validate(2, fieldToOutputValidator(field.number().enum([1, 2, 3]).max(2))),
  ).resolves.toBe(2);
  await expect(
    validate(3, fieldToOutputValidator(field.number().enum([1, 2, 3]).max(2))),
  ).rejects.toThrow();
  await expect(
    validate(
      new Date('2026-01-02T00:00:00.000Z'),
      fieldToOutputValidator(
        field.date().min(new Date('2026-01-01')).max(new Date('2026-12-31')),
      ),
    ),
  ).resolves.toEqual(new Date('2026-01-02T00:00:00.000Z'));
  await expect(
    validate(new Date('2026-01-02T00:00:00.000Z'), fieldToOutputValidator(field.date())),
  ).resolves.toEqual(new Date('2026-01-02T00:00:00.000Z'));
  await expect(validate(true, fieldToOutputValidator(field.boolean()))).resolves.toBe(
    true,
  );
  await expect(validate('x', fieldToOutputValidator(new UnknownField()))).resolves.toBe(
    'x',
  );
});

test('缺省形状配置时按空结构生成校验器', async () => {
  const clear = (item: MongooseField, key: 'items' | 'members' | 'properties') => {
    (item as unknown as { config: Record<string, unknown> }).config[key] = undefined;
    return item;
  };
  await expect(
    validate([], fieldToInputValidator(clear(field.tuple([field.string()]), 'items'))),
  ).resolves.toEqual([]);
  await expect(
    validate([], fieldToOutputValidator(clear(field.tuple([field.string()]), 'items'))),
  ).resolves.toEqual([]);
  expect(
    fieldToInputValidator(
      clear(field.anyOf([field.string(), field.number()]), 'members'),
    ),
  ).toBeTruthy();
  expect(
    fieldToOutputValidator(
      clear(field.anyOf([field.string(), field.number()]), 'members'),
    ),
  ).toBeTruthy();
  await expect(
    validate(
      {},
      fieldToInputValidator(clear(field.object({ name: field.string() }), 'properties')),
    ),
  ).resolves.toEqual({});
  await expect(
    validate(
      {},
      fieldToOutputValidator(clear(field.object({ name: field.string() }), 'properties')),
    ),
  ).resolves.toEqual({});
});
