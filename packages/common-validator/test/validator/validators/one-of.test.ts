import { expect, test } from 'vitest';
import {
  AllOfValidator,
  ArrayValidator,
  BigIntValidator,
  HashValidator,
  IntValidator,
  LiteralValidator,
  OneOfValidator,
  StringValidator,
  toDocument,
  UrlValidator,
  ValidateResult,
} from '../../../src';

test('匹配其中一个规则即可', async () => {
  const validator = new OneOfValidator([new ArrayValidator(), new BigIntValidator()]);
  await expect(validator['validate'](123n)).resolves.toStrictEqual(
    ValidateResult.accept(123n),
  );
  await expect(validator['validate'](['x'])).resolves.toStrictEqual(
    ValidateResult.accept(['x']),
  );
});

test('匹配多个则报错', async () => {
  const validator = new OneOfValidator([
    new StringValidator(),
    new UrlValidator(),
    new HashValidator('md5'),
  ]);
  await expect(validator['validate']('x')).resolves.toStrictEqual(
    ValidateResult.accept('x'),
  );
  await expect(validator['validate']('http://www.example.com', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL符合了多条规则",
      ],
    }
  `);
});

test('匹配不上则报错', async () => {
  const validator = new OneOfValidator([new ArrayValidator(), new BigIntValidator()]);
  await expect(validator['validate']({}, '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL不符合规则",
      ],
    }
  `);
});

test('空值也由子验证器处理', async () => {
  const validator = new OneOfValidator([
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
  const validator = new OneOfValidator([new ArrayValidator(), new BigIntValidator()]);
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
  const validator = new OneOfValidator([
    new StringValidator(),
    new IntValidator(),
  ]).deepStrict();
  await expect(validator['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(validator.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
});

test('子规则接受的空串和 null 不会被 optional / default 吞掉', async () => {
  const emptyOrInt = new OneOfValidator([new LiteralValidator(''), new IntValidator()]);
  await expect(emptyOrInt['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(emptyOrInt.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(emptyOrInt['default'](1)['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );
  await expect(
    emptyOrInt
      .optional()
      .transform((value) => `[${value}]`)
      ['validate'](''),
  ).resolves.toStrictEqual(ValidateResult.accept('[]'));

  const nullableOrInt = new OneOfValidator([
    new StringValidator().nullable(),
    new IntValidator(),
  ]);
  await expect(nullableOrInt.optional()['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(nullableOrInt['default'](1)['validate'](null)).resolves.toStrictEqual(
    ValidateResult.accept(null),
  );
  await expect(
    new OneOfValidator([new LiteralValidator(null), new IntValidator()])
      .optional()
      ['validate'](null),
  ).resolves.toStrictEqual(ValidateResult.accept(null));

  const nestedAccept = new OneOfValidator([
    new AllOfValidator([new StringValidator().allowEmptyString()]),
    new IntValidator(),
  ]);
  await expect(nestedAccept.optional()['validate']('')).resolves.toStrictEqual(
    ValidateResult.accept(''),
  );

  const nestedReject = new OneOfValidator([
    new AllOfValidator([new StringValidator(), new UrlValidator()]),
    new IntValidator(),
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
  const bothAcceptEmpty = new OneOfValidator([
    new LiteralValidator(''),
    new StringValidator().allowEmptyString(),
  ]);
  await expect(bothAcceptEmpty.optional()['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL符合了多条规则",
        ],
      }
    `);
  await expect(bothAcceptEmpty['default']('ok')['validate']('', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL符合了多条规则",
        ],
      }
    `);

  const bothAcceptNull = new OneOfValidator([
    new LiteralValidator(null),
    new StringValidator().nullable(),
  ]);
  await expect(bothAcceptNull.optional()['validate'](null, '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL符合了多条规则",
        ],
      }
    `);
});

test('获取文档', () => {
  expect(
    new OneOfValidator([
      new ArrayValidator(new BigIntValidator()),
      new BigIntValidator().min(10n),
    ])['toDocument'](),
  ).toMatchInlineSnapshot(`
    {
      "oneOf": [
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
    toDocument(new OneOfValidator([new StringValidator(), new UrlValidator()]).nullable())
      .schema,
  ).toMatchInlineSnapshot(`
    {
      "anyOf": [
        {
          "oneOf": [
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
