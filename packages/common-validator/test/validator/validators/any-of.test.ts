import { expect, test } from 'vitest';
import {
  AllOfValidator,
  ArrayValidator,
  BigIntValidator,
  HashValidator,
  AnyOfValidator,
  LiteralValidator,
  ObjectValidator,
  StringValidator,
  toDocument,
  TupleValidator,
  UrlValidator,
  ValidateResult,
} from '../../../src';

test('匹配其中一个规则即可', async () => {
  const validator = new AnyOfValidator([new ArrayValidator(), new BigIntValidator()]);
  await expect(validator['validate'](123n)).resolves.toStrictEqual(
    ValidateResult.accept(123n),
  );
  await expect(validator['validate'](['x'])).resolves.toStrictEqual(
    ValidateResult.accept(['x']),
  );
});

test('匹配多个也不会报错', async () => {
  const validator = new AnyOfValidator([
    new HashValidator('md5'),
    new StringValidator(),
    new UrlValidator(),
  ]);
  await expect(validator['validate']('x')).resolves.toStrictEqual(
    ValidateResult.accept('x'),
  );
  await expect(validator['validate']('http://www.example.com')).resolves.toStrictEqual(
    ValidateResult.accept('http://www.example.com'),
  );
});

test('管道', async () => {
  const validator = new AnyOfValidator([
    new StringValidator().transform((data) => data + 'abc'),
    new StringValidator().transform((data) => data + 'def'),
  ]);
  await expect(validator['validate']('x')).resolves.toStrictEqual(
    ValidateResult.accept('xabcdef'),
  );
});

test('匹配不上则报错', async () => {
  const validator = new AnyOfValidator([new ArrayValidator(), new BigIntValidator()]);
  await expect(validator['validate']({}, '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);
});

test('空值也由子验证器处理', async () => {
  const validator = new AnyOfValidator([
    new ArrayValidator(),
    new BigIntValidator().optional().transform(() => 'OK'),
  ]);
  await expect(validator['validate'](undefined)).resolves.toStrictEqual(
    ValidateResult.accept('OK'),
  );
  await expect(validator.optional()['validate'](undefined)).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
});

test('optional / default 接受空值', async () => {
  const validator = new AnyOfValidator([new ArrayValidator(), new BigIntValidator()]);
  for (const value of [undefined, null]) {
    await expect(validator.optional()['validate'](value)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    await expect(validator['default'](['ok'])['validate'](value)).resolves.toStrictEqual(
      ValidateResult.accept(['ok']),
    );
  }
  await expect(validator.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合规则",
        ],
      }
    `);
  await expect(validator['default'](['ok'])['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);
  await expect(validator.nullable()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(validator.nullable()['validate'](undefined, '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合规则",
        ],
      }
    `);
  await expect(
    validator.optional().nullable()['validate'](undefined),
  ).resolves.toStrictEqual(ValidateResult.accept(undefined));
  await expect(validator.optional().nullable()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(
    validator['default'](() => ['ok'])['validate'](undefined),
  ).resolves.toStrictEqual(ValidateResult.accept(['ok']));
  await expect(
    validator['default'](['ok'])['required']()['validate'](undefined),
  ).resolves.toStrictEqual(ValidateResult.accept(['ok']));
  await expect(validator['default'](['ok'])['required']()['validate']('', '', 'LABEL'))
    .resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);
  await expect(validator['validate'](undefined, '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);
  await expect(validator.optional().required()['validate'](undefined, '', 'LABEL'))
    .resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);
});

test('deepStrict 下字符串分支接受空串', async () => {
  const validator = new AnyOfValidator([
    new StringValidator(),
    new LiteralValidator('x'),
  ]).deepStrict();
  await expect(validator['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
});

test('子规则接受的空串和 null 不会被 optional / default 吞掉', async () => {
  const emptyOrUrl = new AnyOfValidator([new LiteralValidator(''), new UrlValidator()]);
  await expect(emptyOrUrl['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(emptyOrUrl.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(
    emptyOrUrl['default']('http://www.example.com')['validate'](''),
  ).resolves.toStrictEqual(ValidateResult.accept(''));
  await expect(
    emptyOrUrl
      .optional()
      .transform((value) => `[${value}]`)
      ['validate'](''),
  ).resolves.toStrictEqual(ValidateResult.accept('[]'));

  const nullableOrBigInt = new AnyOfValidator([
    new StringValidator().nullable(),
    new BigIntValidator(),
  ]);
  await expect(nullableOrBigInt.optional()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(nullableOrBigInt['default'](1n)['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(
    new AnyOfValidator([new LiteralValidator(null), new StringValidator()])
      .optional()
      ['validate'](null),
  ).resolves.toStrictEqual(ValidateResult.accept(null));

  const nestedAccept = new AnyOfValidator([
    new AllOfValidator([new StringValidator().allowEmptyString()]),
  ]);
  await expect(nestedAccept.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );

  const nestedReject = new AnyOfValidator([
    new AllOfValidator([new StringValidator(), new UrlValidator()]),
  ]);
  await expect(nestedReject.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
  await expect(
    nestedReject['default']('http://www.example.com')['validate'](''),
  ).resolves.toStrictEqual(ValidateResult.accept('http://www.example.com'));
  await expect(
    nestedReject
      .optional()
      .transform((value) => value ?? 'EMPTY')
      ['validate'](''),
  ).resolves.toStrictEqual(ValidateResult.accept('EMPTY'));
});

test('可选的对象或数组组合拒绝空串', async () => {
  const validator = new AnyOfValidator([new ObjectValidator(), new ArrayValidator()]);
  await expect(validator.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合规则",
        ],
      }
    `);
  await expect(validator.optional()['validate'](undefined)).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
  await expect(validator.optional()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
  await expect(validator.optional()['validate']({ id: 1 })).resolves.toStrictEqual(
    ValidateResult.accept({ id: 1 }),
  );
  await expect(validator['default']({ id: 0 })['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);
});

test('可选的元组组合拒绝空串', async () => {
  const validator = new AnyOfValidator([
    new TupleValidator([new StringValidator()]),
    new BigIntValidator(),
  ]);
  await expect(validator.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合规则",
        ],
      }
    `);
  await expect(validator.optional()['validate'](undefined)).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
  await expect(validator.optional()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
  await expect(validator.optional()['validate'](['a'])).resolves.toStrictEqual(
    ValidateResult.accept(['a']),
  );
});

test('子规则已把空串或 null 看成有值时，组合失败不能回退成缺省', async () => {
  const emptyButTooShort = new AnyOfValidator([
    new StringValidator().allowEmptyString().length(1),
    new UrlValidator(),
  ]);
  await expect(emptyButTooShort.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合规则",
        ],
      }
    `);
  await expect(
    emptyButTooShort['default']('http://www.example.com')['validate']('', '', 'LABEL'),
  ).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);

  const nullButNotUrl = new AnyOfValidator([
    new AllOfValidator([new StringValidator().nullable(), new UrlValidator()]),
    new UrlValidator(),
  ]);
  await expect(nullButNotUrl.optional()['validate'](null, '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合规则",
        ],
      }
    `);
});

test('获取文档', () => {
  expect(
    new AnyOfValidator([
      new ArrayValidator(new BigIntValidator()),
      new BigIntValidator().min(10n),
    ])['toDocument'](),
  ).toMatchInlineSnapshot(`
    {
      "anyOf": [
        {
          "items": {
            "example": "922337203685475807",
            "pattern": "^-?(?:0|[1-9]\\d*)$",
            "type": "string",
          },
          "type": "array",
        },
        {
          "example": "922337203685475807",
          "pattern": "^-?(?:0|[1-9]\\d*)$",
          "type": "string",
        },
      ],
    }
  `);
});

test('nullable 文档快照', () => {
  expect(
    toDocument(new AnyOfValidator([new StringValidator(), new UrlValidator()]).nullable())
      .schema,
  ).toMatchInlineSnapshot(`
    {
      "anyOf": [
        {
          "anyOf": [
            {
              "type": "string",
            },
            {
              "example": "https://example.com/path/to?id=1",
              "format": "uri",
              "type": "string",
            },
          ],
        },
        {
          "type": "null",
        },
      ],
    }
  `);
});
