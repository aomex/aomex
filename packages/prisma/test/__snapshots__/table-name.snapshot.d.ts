/**
 * 由 aomex-prisma 自动生成，请勿修改。
 *
 * ```ts
 * import { prismaInput, prismaOutput, prismaEnum } from '../generated/aomex/prisma';
 * ```
 *
 * 如需覆盖模型 schema，请在业务侧自行派生后再使用。
 */
import { type ValidatorSchema } from '@aomex/common';

export declare const prismaEnum: {};

export declare const prismaInput: {
  lowercase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  UPPERCASE: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  camelCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  PascalCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  Titlecase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  snake_case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  Complete_Case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
};

export declare const prismaOutput: {
  lowercase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  UPPERCASE: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  camelCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  PascalCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  Titlecase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  snake_case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  Complete_Case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
};
import type { IntValidator, Validator } from '@aomex/common';
