import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { describe, expect, test } from 'vitest';
import { DateValidator, toDocument, ValidateResult } from '../../../src';

const execFileAsync = promisify(execFile);
const validatorRoot = join(dirname(import.meta.dirname), '..', '..');
/** Windows 上 ESM import() 不接受 `D:\...`，必须用 file:// URL */
const dateValidatorModule = pathToFileURL(
  join(validatorRoot, 'src/validators/date.ts'),
).href;

const runInChild = async (source: string) => {
  const { stdout } = await execFileAsync(
    process.execPath,
    ['--import', 'tsx', '--input-type=module', '-e', source],
    { cwd: validatorRoot },
  );
  return stdout.trim();
};

/** luxon 走 ESM 入口，不能靠 require.cache 判断是否已加载 */
const luxonLoadCheck = `
  import { registerHooks } from 'node:module';
  const loadedUrls = [];
  registerHooks({
    load(url, context, nextLoad) {
      loadedUrls.push(url);
      return nextLoad(url, context);
    },
  });
  const luxonLoaded = () =>
    loadedUrls.some((url) => url.replaceAll('\\\\', '/').includes('/luxon/'));
`;

describe('链式调用返回新的实例', () => {
  const validator = new DateValidator();

  test('parseFromTimestamp', () => {
    const v1 = validator.parseFromTimestamp();
    expect(v1).toBeInstanceOf(DateValidator);
    expect(v1).not.toBe(validator);
  });

  test('min', () => {
    const v1 = validator.min(() => new Date());
    expect(v1).toBeInstanceOf(DateValidator);
    expect(v1).not.toBe(validator);
  });

  test('max', () => {
    const v1 = validator.max(() => new Date());
    expect(v1).toBeInstanceOf(DateValidator);
    expect(v1).not.toBe(validator);
  });
});

test('严格模式只接受 Date 实例', async () => {
  const validator = new DateValidator().strict();
  const now = new Date('2020-01-02T03:04:05.000Z');
  await expect(validator['validate'](now)).resolves.toStrictEqual(
    ValidateResult.accept(now),
  );
  await expect(
    validator['validate'](now.toISOString(), '', 'LABEL'),
  ).resolves.toMatchObject({
    errors: ['LABEL必须为日期'],
  });
  await expect(validator['validate'](1711257956199, '', 'LABEL')).resolves.toMatchObject({
    errors: ['LABEL必须为日期'],
  });
  await expect(
    validator['validate'](new Date('invalid'), '', 'LABEL'),
  ).resolves.toMatchObject({
    errors: ['LABEL必须为日期'],
  });
});

test('解析普通Date对象', async () => {
  const validator = new DateValidator();
  const now = new Date();
  const result = await validator['validate'](now);
  expect(result).toStrictEqual(ValidateResult.accept(now));
});

test('解析TZ字符串', async () => {
  const validator = new DateValidator();
  const now = new Date();
  const result = await validator['validate'](now.toISOString());
  expect(result).toStrictEqual(ValidateResult.accept(now));
});

test('字符串带时区', async () => {
  const validator = new DateValidator();
  const now = new Date('2022-02-02T00:00:00+05:00');
  const result = await validator['validate']('2022-02-02T00:00:00+05:00');
  expect(result).toStrictEqual(ValidateResult.accept(now));
});

test('字符串带时区和毫秒', async () => {
  const validator = new DateValidator();
  const now = new Date('2022-02-02T00:00:00.020+05:00');
  const result = await validator['validate']('2022-02-02T00:00:00.020+05:00');
  expect(result).toStrictEqual(ValidateResult.accept(now));

  expect((result as ValidateResult.Accepted<Date>).data.toISOString()).toBe(
    '2022-02-01T19:00:00.020Z',
  );
});

test('解析格式', async () => {
  const validator = new DateValidator(['yyyy---MM----dd', 'yyyy---MM-ddZZ']);
  await expect(validator['validate']('2024---10-01', '', 'LABEL')).resolves
    .toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须为日期",
      ],
    }
  `);
  await expect(validator['validate']('2024---10----01')).resolves.toMatchInlineSnapshot(`
    {
      "data": 2024-09-30T16:00:00.000Z,
    }
  `);
  await expect(validator['validate']('2024---10-01+02:00')).resolves
    .toMatchInlineSnapshot(`
    {
      "data": 2024-09-30T22:00:00.000Z,
    }
  `);
});

describe('时间戳', () => {
  test('默认解析时间戳', async () => {
    const validator = new DateValidator();
    const now = new Date(1711257956199);
    const result = await validator['validate'](1711257956199);
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test('从unix时间戳恢复', async () => {
    const validator = new DateValidator();
    const now = new Date(1711257956000);
    const result = await validator['validate'](1711257956);
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test('从带毫秒的unix时间戳恢复', async () => {
    const validator = new DateValidator();
    const now = new Date(1711257956123);
    const result = await validator['validate'](1711257956.123);
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test('从字符串 unix 时间戳恢复', async () => {
    const validator = new DateValidator();
    const now = new Date(1711257956000);
    const result = await validator['validate']('1711257956');
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test('从字符串带毫秒的 unix 时间戳恢复', async () => {
    const validator = new DateValidator();
    const now = new Date(1711257956123);
    const result = await validator['validate']('1711257956.123');
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test('关闭解析时间戳', async () => {
    const validator = new DateValidator().parseFromTimestamp(false);
    const result = await validator['validate'](1711257956199, '', 'LABEL');
    expect(result).toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为日期",
        ],
      }
    `);
  });
});

describe('范围', () => {
  test('最小时间（包含）', async () => {
    const validator = new DateValidator().min(() => new Date(1711257_956_000));
    await expect(validator['validate'](new Date(1711257_956_001))).resolves.toStrictEqual(
      ValidateResult.accept(new Date(1711257_956_001)),
    );
    await expect(validator['validate'](new Date(1711257_956_000))).resolves.toStrictEqual(
      ValidateResult.accept(new Date(1711257_956_000)),
    );
    await expect(validator['validate'](new Date(1711257_955_999), '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不在允许的时间范围内",
        ],
      }
    `);
  });

  test('最小时间（不包含）', async () => {
    const validator = new DateValidator().min(() => new Date(1711257_956_000), false);
    await expect(validator['validate'](new Date(1711257_956_000), '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不在允许的时间范围内",
        ],
      }
    `);
  });

  test('最大时间（包含）', async () => {
    const validator = new DateValidator().max(() => new Date(1711257_956_000));
    await expect(validator['validate'](new Date(1711257_955_999))).resolves.toStrictEqual(
      ValidateResult.accept(new Date(1711257_955_999)),
    );
    await expect(validator['validate'](new Date(1711257_956_000))).resolves.toStrictEqual(
      ValidateResult.accept(new Date(1711257_956_000)),
    );
    await expect(validator['validate'](new Date(1711257_956_001), '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不在允许的时间范围内",
        ],
      }
    `);
  });

  test('最大时间（不包含）', async () => {
    const validator = new DateValidator().max(() => new Date(1711257_956_000), false);
    await expect(validator['validate'](new Date(1711257_956_000), '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL不在允许的时间范围内",
        ],
      }
    `);
  });
});

test('获取文档', () => {
  expect(new DateValidator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "default": undefined,
      "format": "date-time",
      "type": "string",
    }
  `);

  expect(new DateValidator().default(new Date(1711257_956_000))['toDocument']())
    .toMatchInlineSnapshot(`
    {
      "default": "2024-03-24T05:25:56.000Z",
      "format": "date-time",
      "type": "string",
    }
  `);
});

test('nullable 文档快照', () => {
  expect(toDocument(new DateValidator().nullable()).schema).toMatchInlineSnapshot(`
    {
      "format": "date-time",
      "type": [
        "string",
        "null",
      ],
    }
  `);
});

describe('ISO 字符串', () => {
  test('纯日期按本地时区解释', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022-02-02');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 1, 2)));
  });

  test('无偏移的日期时间按本地时区解释', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022-02-02T03:04:05');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 1, 2, 3, 4, 5)));
  });

  test('紧凑 ISO 日期可解析', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('20220202');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 1, 2)));
  });

  test('周日期可解析', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022-W05-3');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 1, 2)));
  });

  test('年积日可解析', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022-033');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 1, 2)));
  });

  test('年月按当月一日解释', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022-02');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 1, 1)));
  });

  test('仅年份按当年元旦解释', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 0, 1)));
  });

  test('24:00 解释为次日零点', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022-02-02T24:00:00');
    expect(result).toStrictEqual(ValidateResult.accept(new Date(2022, 1, 3)));
  });

  test('带时区标注的 ISO 可解析', async () => {
    const validator = new DateValidator();
    const result = await validator['validate']('2022-02-02T00:00:00.000Z[UTC]');
    expect(result).toStrictEqual(
      ValidateResult.accept(new Date('2022-02-02T00:00:00.000Z')),
    );
  });

  test('空 formats 数组仍走 ISO', async () => {
    const validator = new DateValidator([]);
    const now = new Date('2022-02-02T00:00:00Z');
    const result = await validator['validate'](now.toISOString());
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test.each([
    'not-a-date',
    '2024-13-01',
    '2024-02-30',
    '2022-02-02T25:00:00',
    '2022-02-02 03:04:05',
    '2022-02-02T23:59:60Z',
  ])('非法 ISO：%s', async (value) => {
    const validator = new DateValidator();
    await expect(validator['validate'](value, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL必须为日期'],
    });
  });
});

describe('非法输入', () => {
  test('Invalid Date 对象', async () => {
    const validator = new DateValidator();
    await expect(validator['validate'](new Date('invalid'), '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为日期",
        ],
      }
    `);
  });

  test.each([true, {}, [], 'abc', 123])('无法解析的值：%j', async (value) => {
    const validator = new DateValidator();
    await expect(validator['validate'](value, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL必须为日期'],
    });
  });

  test('关闭时间戳解析后，字符串时间戳失败', async () => {
    const validator = new DateValidator().parseFromTimestamp(false);
    await expect(validator['validate']('1711257956199', '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为日期",
        ],
      }
    `);
  });

  test('关闭时间戳解析后仍解析 ISO 字符串', async () => {
    const validator = new DateValidator().parseFromTimestamp(false);
    const now = new Date('2022-02-02T00:00:00.000Z');
    const result = await validator['validate']('2022-02-02T00:00:00.000Z');
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test('字符串时间戳可解析', async () => {
    const validator = new DateValidator();
    const now = new Date(1711257956199);
    const result = await validator['validate']('1711257956199');
    expect(result).toStrictEqual(ValidateResult.accept(now));
  });

  test('14 位但不是 unix.毫秒 形态时失败', async () => {
    const validator = new DateValidator();
    await expect(validator['validate']('17112579561234', '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为日期",
        ],
      }
    `);
  });
});

describe('自定义格式', () => {
  test('指定格式后不再回退 ISO', async () => {
    const validator = new DateValidator(['yyyy-MM-dd']);
    await expect(validator['validate']('2024-10-01T00:00:00.000Z', '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为日期",
        ],
      }
    `);
  });

  test('全部格式都不匹配时失败', async () => {
    const validator = new DateValidator(['yyyy-MM-dd', 'yyyy/MM/dd']);
    await expect(validator['validate']('01-10-2024', '', 'LABEL')).resolves
      .toMatchInlineSnapshot(`
      {
        "errors": [
          "LABEL必须为日期",
        ],
      }
    `);
  });

  test('重复解析自定义格式仍成功', async () => {
    const validator = new DateValidator(['yyyy-MM-dd']);
    const expected = ValidateResult.accept(new Date(2024, 9, 1));
    await expect(validator['validate']('2024-10-01')).resolves.toStrictEqual(expected);
    await expect(validator['validate']('2024-10-01')).resolves.toStrictEqual(expected);
  });
});

describe('luxon 懒加载', () => {
  test('导入 DateValidator 时不加载 luxon', async () => {
    const stdout = await runInChild(`
      ${luxonLoadCheck}
      await import(${JSON.stringify(dateValidatorModule)});
      console.log(luxonLoaded() ? 'loaded' : 'lazy');
    `);
    expect(stdout).toBe('lazy');
  });

  test('解析时间戳时不加载 luxon', async () => {
    const stdout = await runInChild(`
      ${luxonLoadCheck}
      const { DateValidator } = await import(${JSON.stringify(dateValidatorModule)});
      const result = await new DateValidator()['validate'](1711257956199);
      console.log(result.data instanceof Date && !luxonLoaded() ? 'lazy' : 'loaded');
    `);
    expect(stdout).toBe('lazy');
  });

  test('解析 ISO 字符串时才加载 luxon', async () => {
    const stdout = await runInChild(`
      ${luxonLoadCheck}
      const { DateValidator } = await import(${JSON.stringify(dateValidatorModule)});
      const result = await new DateValidator()['validate']('2022-02-02T00:00:00.000Z');
      console.log(result.data instanceof Date && luxonLoaded() ? 'loaded' : 'lazy');
    `);
    expect(stdout).toBe('loaded');
  });
});
