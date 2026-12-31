import { describe, expect, test } from 'vitest';
import { MockValidator } from '../../mock/mock-validator';
import {
  AllOfValidator,
  AnyOfValidator,
  LiteralValidator,
  OneOfValidator,
  StringValidator,
  UrlValidator,
  ValidateResult,
  rule,
  validate,
} from '../../../src';
import sleep from 'sleep-promise';

describe('refine()', () => {
  test('链式调用返回新实例', () => {
    const validator = new MockValidator();
    const refined = validator.refine(() => true);
    expect(refined).toBeInstanceOf(MockValidator);
    expect(refined).not.toBe(validator);
  });

  test('断言通过则保留原值', async () => {
    const validator = new StringValidator().refine((value) => value.length > 1);
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
  });

  test('断言失败使用默认文案', async () => {
    const validator = new StringValidator().refine((value) => value.length > 1);
    await expect(validator['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('断言失败使用自定义文案', async () => {
    const validator = new StringValidator().refine((value) => value.length > 1, '太短');
    await expect(validator['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['太短'],
    });
  });

  test('失败文案函数按当前值生成', async () => {
    const validator = new StringValidator().refine(
      (value) => value.length > 1,
      (value) => `${value}太短`,
    );
    await expect(validator['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['a太短'],
    });
  });

  test('失败文案函数可在校验当下再计算', async () => {
    let locale = 'zh';
    const validator = new StringValidator().refine(
      (value) => value.length > 1,
      () => (locale === 'zh' ? '太短' : 'too short'),
    );
    await expect(validator['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['太短'],
    });
    locale = 'en';
    await expect(validator['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['too short'],
    });
  });

  test('断言通过时不执行文案函数', async () => {
    let called = false;
    const validator = new StringValidator().refine(
      (value) => value.length > 1,
      () => {
        called = true;
        return '太短';
      },
    );
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
    expect(called).toBe(false);
  });

  test('支持异步断言', async () => {
    const validator = new StringValidator().refine(async (value) => {
      await sleep(10);
      return value === 'ok';
    });
    await expect(validator['validate']('ok')).resolves.toStrictEqual(
      ValidateResult.accept('ok'),
    );
    await expect(validator['validate']('no', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('多个 refine 按追加顺序执行', async () => {
    const seen: string[] = [];
    const validator = new StringValidator()
      .refine((value) => {
        seen.push('first');
        return value.length > 0;
      })
      .refine((value) => {
        seen.push('second');
        return value.startsWith('a');
      });
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
    expect(seen).toEqual(['first', 'second']);
    await expect(validator['validate']('b', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('前一条规则失败时不执行 refine', async () => {
    let called = false;
    const validator = new StringValidator().refine(() => {
      called = true;
      return true;
    });
    await expect(validator['validate'](1, '', 'LABEL')).resolves.toMatchObject({
      errors: ['LABEL必须为字符串'],
    });
    expect(called).toBe(false);
  });

  test('optional 之后的 refine 会看到空值', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator().optional().refine((value) => {
      seen.push(value);
      return value === undefined;
    });
    for (const value of [undefined, null, '']) {
      await expect(validator['validate'](value)).resolves.toStrictEqual(
        ValidateResult.accept(undefined),
      );
    }
    expect(seen).toEqual([undefined, undefined, undefined]);
    await expect(validator['validate']('ok', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('refine 之后再 optional，空值不进入先前的 refine', async () => {
    let called = false;
    const validator = new StringValidator()
      .refine((value) => {
        called = true;
        return value === 'ok';
      })
      .optional();
    for (const value of [undefined, null, '']) {
      await expect(validator['validate'](value)).resolves.toStrictEqual(
        ValidateResult.accept(undefined),
      );
    }
    expect(called).toBe(false);
    await expect(validator['validate']('ok')).resolves.toStrictEqual(
      ValidateResult.accept('ok'),
    );
  });

  test('default 补上的值要经过 refine', async () => {
    const validator = new StringValidator()
      ['default']('ab')
      .refine((value) => value.length > 1);
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
    const rejected = new StringValidator()
      ['default']('a')
      .refine((value) => value.length > 1);
    await expect(rejected['validate']('', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('nullable 的 null 会进入 refine', async () => {
    const accepted = new StringValidator().nullable().refine((value) => value === null);
    await expect(accepted['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    const rejected = new StringValidator()
      .nullable()
      .refine((value) => value !== null && value.length > 1);
    await expect(rejected['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
    await expect(rejected['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
    await expect(rejected['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('refine 之后再 nullable，null 不进入先前的 refine', async () => {
    let called = false;
    const validator = new StringValidator()
      .refine((value) => {
        called = true;
        return value.length > 1;
      })
      .nullable();
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(called).toBe(false);
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
    expect(called).toBe(true);
  });

  test('refine 之后 transform 仍执行', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator()
      .refine((value) => {
        seen.push(value);
        return value.length > 1;
      })
      .transform((value) => value.length);
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept(2),
    );
    expect(seen).toEqual(['ab']);
    await expect(validator['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('copy / optional 后仍保留 refine', async () => {
    const validator = new StringValidator().refine((value) => value === 'ok').optional();
    await expect(validator['validate']('ok')).resolves.toStrictEqual(
      ValidateResult.accept('ok'),
    );
    await expect(validator['validate']('no', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
  });

  test('后一次 copy 不会改到前一份 refine 列表', async () => {
    const first = new StringValidator().refine((value) => value.startsWith('a'));
    const second = first.refine((value) => value.startsWith('b'));
    await expect(first['validate']('a')).resolves.toStrictEqual(
      ValidateResult.accept('a'),
    );
    await expect(second['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('组合器 optional 时子规则接受的空串仍走 refine', async () => {
    const validator = new AnyOfValidator([new LiteralValidator(''), new UrlValidator()])
      .optional()
      .refine((value) => value === '');
    await expect(validator['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    await expect(
      validator['validate']('http://www.example.com', '', 'LABEL'),
    ).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('optional 之后的 refine 与 transform 都会看到空值', async () => {
    let called = false;
    const validator = new StringValidator()
      .optional()
      .refine((value) => {
        called = true;
        return value === undefined;
      })
      .transform(() => 'EMPTY');
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('EMPTY'),
    );
    expect(called).toBe(true);
  });

  test('refine / transform 之后再 optional，空值不进入先前的后处理', async () => {
    let refined = false;
    const validator = new MockValidator()
      .refine((value) => {
        refined = true;
        return String(value).length > 0;
      })
      .transform(() => 'CHANGED')
      ['optional']();
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(refined).toBe(false);
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('CHANGED'),
    );
  });

  test('optional refine required refine optional：空值两次都不进，有值两次都进', async () => {
    const seen: string[] = [];
    const validator = new StringValidator()
      .optional()
      .refine((value) => {
        seen.push(`r1:${String(value)}`);
        return true;
      })
      .required()
      .refine((value) => {
        seen.push(`r2:${String(value)}`);
        return true;
      })
      .optional();
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(seen).toEqual([]);
    await expect(validator['validate']('ok')).resolves.toStrictEqual(
      ValidateResult.accept('ok'),
    );
    expect(seen).toEqual(['r1:ok', 'r2:ok']);
  });

  test('停在 required 时，空值仍拒绝', async () => {
    const validator = new StringValidator()
      .optional()
      .refine(() => true)
      .required();
    await expect(validator['validate'](undefined, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL为必填项'],
    });
  });

  test('optional 后 refine 再 nullable：undefined 进 refine，null 不进', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator()
      .optional()
      .refine((value) => {
        seen.push(value);
        return true;
      })
      .nullable();
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(seen).toEqual([undefined]);
  });

  test('连续两次 transform 按顺序执行，后一次看到前一次的结果', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator()
      .transform((value) => {
        seen.push(value);
        return value.length;
      })
      .transform((value) => {
        seen.push(value);
        return `n=${value}`;
      });
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('n=2'),
    );
    expect(seen).toEqual(['ab', 2]);
  });

  test('transform 之后 refine 看到转换结果', async () => {
    const validator = new StringValidator()
      .transform((value) => value.length)
      .refine((value) => value > 1);
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept(2),
    );
    await expect(validator['validate']('a', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('组合器子规则接受的 null 会进入 refine', async () => {
    const cases = [
      new AnyOfValidator([new LiteralValidator(null), new StringValidator()]),
      new OneOfValidator([new LiteralValidator(null), new StringValidator()]),
      new AllOfValidator([new LiteralValidator(null)]),
      new AnyOfValidator([new StringValidator().nullable(), new LiteralValidator(1)]),
      new AnyOfValidator([
        new AllOfValidator([new LiteralValidator(null)]),
        new StringValidator(),
      ]),
    ];
    for (const validator of cases) {
      let seen: unknown;
      const refined = validator.refine((value) => {
        seen = value;
        return value !== null;
      });
      await expect(refined['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
        errors: ['LABEL不符合自定义规则'],
      });
      expect(seen).toBe(null);
    }
  });

  test('组合器先 nullable 再 refine 时，null 会进入断言', async () => {
    const validator = rule
      .anyOf([rule.string(), rule.url()])
      .nullable()
      .refine((value) => value !== null);
    await expect(validator['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('组合器先 refine 再 nullable 时，null 不进入先前的断言', async () => {
    let called = false;
    const validator = rule
      .anyOf([rule.string(), rule.url()])
      .refine((value) => {
        called = true;
        return value.length > 0;
      })
      .nullable();
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(called).toBe(false);
  });

  test('nullable 后先 refine 再 transform', async () => {
    let seen: unknown;
    const validator = new StringValidator()
      .nullable()
      .refine((value) => {
        seen = value;
        return value !== null;
      })
      .transform((value) => value ?? 'x');
    await expect(validator['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
    expect(seen).toBe(null);
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
  });

  test('allOf 两侧都可空时，refine 能看到 null', async () => {
    const validator = rule
      .allOf([rule.string().nullable(), rule.string().nullable()])
      .refine((value) => value !== null);
    await expect(validator['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('子规则 transform 消掉 null 后，组合器 refine 看到转换结果', async () => {
    let seen: unknown;
    const validator = rule
      .anyOf([
        rule
          .string()
          .nullable()
          .transform((value) => value ?? 'x'),
        rule.int(),
      ])
      .refine((value) => {
        seen = value;
        return typeof value === 'string' ? value.length > 0 : value > 0;
      });
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept('x'),
    );
    expect(seen).toBe('x');
  });

  test('组合器先 refine 再 transform', async () => {
    const validator = rule
      .anyOf([rule.literal(null), rule.string()])
      .refine((value) => value !== null)
      .transform((value) => (value === null ? 0 : value.length));
    await expect(validator['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
    await expect(validator['validate']('ab')).resolves.toStrictEqual(
      ValidateResult.accept(2),
    );
  });

  test('子规则 transform 产出 null 时，组合器 refine 能看到该 null', async () => {
    const validator = rule
      .anyOf([rule.string().transform(() => null), rule.int()])
      .refine((value) => value !== null);
    await expect(validator['validate']('ab', '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('literal(null) 的 refine 能看到 null', async () => {
    const validator = new LiteralValidator(null).refine((value) => value === null);
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    const rejected = new LiteralValidator(null).refine((value) => value !== null);
    await expect(rejected['validate'](null, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL不符合自定义规则'],
    });
  });

  test('未记录缺省水位时，空值仍从第一个 post 跑起', async () => {
    let called = false;
    const validator = new StringValidator().optional().refine((value) => {
      called = true;
      return value === undefined;
    });
    delete validator['config'].emptyPostFrom;
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(called).toBe(true);
  });

  test('未记录 null 水位时，null 仍从第一个 post 跑起', async () => {
    let called = false;
    const validator = new StringValidator().nullable().refine((value) => {
      called = true;
      return value === null;
    });
    delete validator['config'].nullPostFrom;
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(called).toBe(true);
  });

  test('refine 之后再 default，补上的值仍经过先前的 refine', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator()
      .refine((value) => {
        seen.push(value);
        return value.length > 1;
      })
      .default('ab');
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
    expect(seen).toEqual(['ab']);
  });

  test('default 函数补值后仍经过 refine', async () => {
    const validator = new StringValidator()
      .default(() => 'ab')
      .refine((value) => value.length > 1);
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('ab'),
    );
  });

  test('refine 后 optional 再 refine：空值只进后一次', async () => {
    const seen: string[] = [];
    const validator = new StringValidator()
      .refine((value) => {
        seen.push(`r1:${value}`);
        return true;
      })
      .optional()
      .refine((value) => {
        seen.push(`r2:${String(value)}`);
        return true;
      });
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(seen).toEqual(['r2:undefined']);
    await expect(validator['validate']('ok')).resolves.toStrictEqual(
      ValidateResult.accept('ok'),
    );
    expect(seen).toEqual(['r2:undefined', 'r1:ok', 'r2:ok']);
  });

  test('refine 后 nullable 再 refine：null 只进后一次', async () => {
    const seen: string[] = [];
    const validator = new StringValidator()
      .refine((value) => {
        seen.push(`r1:${value}`);
        return true;
      })
      .nullable()
      .refine((value) => {
        seen.push(`r2:${String(value)}`);
        return true;
      });
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(seen).toEqual(['r2:null']);
    await expect(validator['validate']('ok')).resolves.toStrictEqual(
      ValidateResult.accept('ok'),
    );
    expect(seen).toEqual(['r2:null', 'r1:ok', 'r2:ok']);
  });

  test('optional 后 refine 再 nullable 再 refine：undefined 两次都进，null 只进后一次', async () => {
    const seen: string[] = [];
    const validator = new StringValidator()
      .optional()
      .refine((value) => {
        seen.push(`r1:${String(value)}`);
        return true;
      })
      .nullable()
      .refine((value) => {
        seen.push(`r2:${String(value)}`);
        return true;
      });
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(seen).toEqual(['r1:undefined', 'r2:undefined']);
    seen.length = 0;
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(seen).toEqual(['r2:null']);
  });

  test('nullable 后 refine 再 optional 再 refine：null 两次都进，undefined 只进后一次', async () => {
    const seen: string[] = [];
    const validator = new StringValidator()
      .nullable()
      .refine((value) => {
        seen.push(`r1:${String(value)}`);
        return true;
      })
      .optional()
      .refine((value) => {
        seen.push(`r2:${String(value)}`);
        return true;
      });
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(seen).toEqual(['r1:null', 'r2:null']);
    seen.length = 0;
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(seen).toEqual(['r2:undefined']);
  });

  test('再次 optional / nullable 会把水位推到当前末尾', async () => {
    const emptySeen: string[] = [];
    const optionalTwice = new StringValidator()
      .refine((value) => {
        emptySeen.push(`r1:${value}`);
        return true;
      })
      .optional()
      .refine((value) => {
        emptySeen.push(`r2:${String(value)}`);
        return true;
      })
      .optional();
    await expect(optionalTwice['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(emptySeen).toEqual([]);

    const nullSeen: string[] = [];
    const nullableTwice = new StringValidator()
      .refine((value) => {
        nullSeen.push(`r1:${value}`);
        return true;
      })
      .nullable()
      .refine((value) => {
        nullSeen.push(`r2:${String(value)}`);
        return true;
      })
      .nullable();
    await expect(nullableTwice['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(nullSeen).toEqual([]);
  });

  test('strict 后 refine 能看到空串', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator().strict().refine((value) => {
      seen.push(value);
      return value === '';
    });
    await expect(validator['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    expect(seen).toEqual(['']);
  });

  test('allowEmptyString 后 refine 能看到空串', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator().allowEmptyString().refine((value) => {
      seen.push(value);
      return value === '';
    });
    await expect(validator['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    expect(seen).toEqual(['']);
  });

  test('refine 后再 allowEmptyString，空串仍进入先前的 refine', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator()
      .refine((value) => {
        seen.push(value);
        return value === '';
      })
      .allowEmptyString();
    await expect(validator['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    expect(seen).toEqual(['']);
  });

  test('literal 空串的 refine 能看到空串', async () => {
    const seen: unknown[] = [];
    const validator = new LiteralValidator('').refine((value) => {
      seen.push(value);
      return value === '';
    });
    await expect(validator['validate']('')).resolves.toStrictEqual(
      ValidateResult.accept(''),
    );
    expect(seen).toEqual(['']);
  });

  test('literal(null) 的 transform 能看到 null', async () => {
    let seen: unknown;
    const validator = new LiteralValidator(null).transform((value) => {
      seen = value;
      return 'n';
    });
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept('n'),
    );
    expect(seen).toBe(null);
  });

  test('oneOf / allOf 先 refine 再 nullable 时，null 不进入先前的断言', async () => {
    const cases = [
      rule.anyOf([rule.string(), rule.url()]),
      rule.oneOf([rule.string(), rule.url()]),
      rule.allOf([rule.string(), rule.url()]),
    ];
    for (const base of cases) {
      let called = false;
      const validator = base
        .refine((value) => {
          called = true;
          return value.length > 0;
        })
        .nullable();
      await expect(validator['validate'](null)).resolves.toStrictEqual(
        ValidateResult.accept(null),
      );
      expect(called).toBe(false);
    }
  });

  test('copy 保留 optional / nullable 水位', async () => {
    let emptyCalled = false;
    const optional = new StringValidator()
      .refine((value) => {
        emptyCalled = true;
        return value.length > 0;
      })
      .optional();
    await expect(optional['copy']()['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept(undefined),
    );
    expect(emptyCalled).toBe(false);

    let nullCalled = false;
    const nullable = new StringValidator()
      .refine((value) => {
        nullCalled = true;
        return value.length > 0;
      })
      .nullable();
    await expect(nullable['copy']()['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(nullCalled).toBe(false);
  });

  test('transform 后 optional 再 transform：空值只跑后一次', async () => {
    const seen: string[] = [];
    const validator = new StringValidator()
      .transform((value) => {
        seen.push(`t1:${value}`);
        return `${value}!`;
      })
      .optional()
      .transform((value) => {
        seen.push(`t2:${String(value)}`);
        return `${String(value)}?`;
      });
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('undefined?'),
    );
    expect(seen).toEqual(['t2:undefined']);
    await expect(validator['validate']('a')).resolves.toStrictEqual(
      ValidateResult.accept('a!?'),
    );
    expect(seen).toEqual(['t2:undefined', 't1:a', 't2:a!']);
  });

  test('optional 后 transform 再 nullable：undefined 会转换，null 不转换', async () => {
    const seen: unknown[] = [];
    const validator = new StringValidator()
      .optional()
      .transform((value) => {
        seen.push(value);
        return value ?? 'x';
      })
      .nullable();
    await expect(validator['validate'](undefined)).resolves.toStrictEqual(
      ValidateResult.accept('x'),
    );
    expect(seen).toEqual([undefined]);
    await expect(validator['validate'](null)).resolves.toStrictEqual(
      ValidateResult.accept(null),
    );
    expect(seen).toEqual([undefined]);
  });

  test('validate() API 同样执行 refine', async () => {
    await expect(
      validate(
        'ab',
        rule.string().refine((value) => value.length > 1),
      ),
    ).resolves.toBe('ab');
    await expect(
      validate(
        'a',
        rule.string().refine((value) => value.length > 1),
      ),
    ).rejects.toThrow('不符合自定义规则');
  });
});
