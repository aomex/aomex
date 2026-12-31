import { expect, test } from 'vitest';
import { EmailValidator, toDocument, ValidateResult } from '../../../src';

test('必须是邮箱格式', async () => {
  const validator = new EmailValidator();
  await expect(validator['validate']('test@example.com')).resolves.toStrictEqual(
    ValidateResult.accept('test@example.com'),
  );
});

test('一些不合法的邮箱格式', async () => {
  const validator = new EmailValidator();
  for (const data of ['@gmail.com', 'notemail', 'a@gmail', 'b@', 'cc@g_mail.com']) {
    await expect(validator['validate'](data, '', 'LABEL')).resolves.toStrictEqual({
      errors: ['LABEL必须是电子邮件格式'],
    });
  }
});

test('非严格模式下空字符串是空值', async () => {
  const validator = new EmailValidator();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL为必填项",
      ],
    }
  `);
});

test('strict 下空字符串按邮箱格式拒绝', async () => {
  const validator = new EmailValidator().strict();
  await expect(validator['validate']('', '', 'LABEL')).resolves.toMatchInlineSnapshot(`
    {
      "errors": [
        "LABEL必须是电子邮件格式",
      ],
    }
  `);
});

test('获取文档', () => {
  expect(new EmailValidator()['toDocument']()).toMatchInlineSnapshot(`
    {
      "format": "email",
      "maxLength": undefined,
      "minLength": undefined,
      "pattern": undefined,
      "type": "string",
    }
  `);
  expect(new EmailValidator().match(/\.com$/)['toDocument']()).toMatchInlineSnapshot(`
    {
      "format": "email",
      "maxLength": undefined,
      "minLength": undefined,
      "pattern": "\\.com$",
      "type": "string",
    }
  `);
});

test('nullable 文档快照', () => {
  expect(toDocument(new EmailValidator().nullable()).schema).toMatchInlineSnapshot(`
    {
      "format": "email",
      "type": [
        "string",
        "null",
      ],
    }
  `);
});
