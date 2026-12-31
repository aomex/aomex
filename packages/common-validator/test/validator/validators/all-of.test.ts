import { expect, test } from 'vitest';
import {
  AnyOfValidator,
  ArrayValidator,
  BigIntValidator,
  AllOfValidator,
  LiteralValidator,
  ObjectValidator,
  StringValidator,
  toDocument,
  UrlValidator,
  ValidateResult,
} from '../../../src';

test('管道', async () => {
  const validator = new AllOfValidator([
    new StringValidator().transform((data) => data + 'abc'),
    new StringValidator().transform((data) => data + 'def'),
  ]);
  await expect(validator['validate']('x')).resolves.toStrictEqual(
    ValidateResult.accept('xabcdef'),
  );
});

test('必须匹配所有规则', async () => {
  const validator = new AllOfValidator([new StringValidator(), new UrlValidator()]);
  await expect(validator['validate']('http://www.example.com')).resolves.toStrictEqual(
    ValidateResult.accept('http://www.example.com'),
  );
  await expect(validator['validate']('x', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合全部规则",
      ],
    }
  `);
});

test('获取文档', () => {
  expect(
    new AllOfValidator([
      new ArrayValidator(new BigIntValidator()),
      new BigIntValidator().min(10n),
    ])['toDocument'](),
  ).toMatchInlineSnapshot(`
    {
      "allOf": [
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

test('空值也由子验证器处理', async () => {
  const validator = new AllOfValidator([
    new StringValidator().optional().transform(() => 'OK'),
    new StringValidator(),
  ]);
  await expect(validator['validate'](undefined)).resolves.toStrictEqual(
    ValidateResult.accept('OK'),
  );
  await expect(validator.optional()['validate'](undefined)).resolves.toStrictEqual(
    ValidateResult.accept(undefined),
  );
});

test('optional / default 接受空值', async () => {
  const validator = new AllOfValidator([new StringValidator(), new UrlValidator()]);
  for (const value of [undefined, null, '']) {
    await expect(validator.optional()['validate'](value)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    await expect(
      validator['default']('http://www.example.com')['validate'](value),
    ).resolves.toStrictEqual(ValidateResult.accept('http://www.example.com'));
  }
  await expect(validator.nullable()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(validator.nullable()['validate'](undefined, '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合全部规则",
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
    validator['default'](() => 'http://www.example.com')['validate'](undefined),
  ).resolves.toStrictEqual(ValidateResult.accept('http://www.example.com'));
  await expect(
    validator['default']('http://www.example.com')['required']()['validate'](''),
  ).resolves.toStrictEqual(ValidateResult.accept('http://www.example.com'));
  await expect(validator['validate'](undefined, '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合全部规则",
      ],
    }
  `);
  await expect(validator.optional().required()['validate'](undefined, '', 'LABEL'))
    .resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合全部规则",
      ],
    }
  `);
});

test('可选的对象组合拒绝空串', async () => {
  const validator = new AllOfValidator([new ObjectValidator(), new ObjectValidator()]);
  await expect(validator.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合全部规则",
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
        "LABEL不符合全部规则",
      ],
    }
  `);
});

test('strict 不改子规则，空串仍按缺省处理', async () => {
  const validator = new AllOfValidator([new StringValidator()]).strict();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchObject({
    errors: expect.any(Array),
  });
});

test('deepStrict 下字符串规则接受空串', async () => {
  const validator = new AllOfValidator([new StringValidator()]).deepStrict();
  await expect(validator['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
});

test('子规则接受的空串和 null 不会被 optional / default 吞掉', async () => {
  const allowEmpty = new AllOfValidator([
    new StringValidator().allowEmptyString(),
    new LiteralValidator(''),
  ]);
  await expect(allowEmpty['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(allowEmpty.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(allowEmpty['default']('fallback')['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(
    allowEmpty
      .optional()
      .transform((value) => `[${value}]`)
      ['validate'](''),
  ).resolves.toStrictEqual(ValidateResult.accept('[]'));

  const nullable = new AllOfValidator([new StringValidator().nullable()]);
  await expect(nullable.optional()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(nullable['default']('fallback')['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(
    new AllOfValidator([new LiteralValidator(null)]).optional()['validate'](null),
  ).resolves.toStrictEqual(ValidateResult.accept(null));

  const nestedAccept = new AllOfValidator([
    new AnyOfValidator([new LiteralValidator(''), new StringValidator()]),
  ]);
  await expect(nestedAccept.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );

  const nestedReject = new AllOfValidator([
    new AnyOfValidator([new StringValidator(), new UrlValidator()]),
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

test('子规则已把空串或 null 看成有值时，组合失败不能回退成缺省', async () => {
  const allowEmptyAndUrl = new AllOfValidator([
    new StringValidator().allowEmptyString(),
    new UrlValidator(),
  ]);
  await expect(allowEmptyAndUrl.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合全部规则",
        ],
      }
    `);
  await expect(
    allowEmptyAndUrl['default']('http://www.example.com')['validate']('', '', 'LABEL'),
  ).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合全部规则",
      ],
    }
  `);

  const nullableAndUrl = new AllOfValidator([
    new StringValidator().nullable(),
    new UrlValidator(),
  ]);
  await expect(nullableAndUrl.optional()['validate'](null, '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不符合全部规则",
        ],
      }
    `);
  await expect(
    nullableAndUrl['default']('http://www.example.com')['validate'](null, '', 'LABEL'),
  ).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合全部规则",
      ],
    }
  `);
});

test('nullable 文档快照', () => {
  expect(
    toDocument(new AllOfValidator([new StringValidator(), new UrlValidator()]).nullable())
      .schema,
  ).toMatchInlineSnapshot(`
    {
      "anyOf": [
        {
          "allOf": [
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
