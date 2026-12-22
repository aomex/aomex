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
  readonly lowercase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  readonly UPPERCASE: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  readonly camelCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  readonly PascalCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  readonly Titlecase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  readonly snake_case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
  readonly Complete_Case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
};

export declare const prismaOutput: {
  readonly lowercase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  readonly UPPERCASE: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  readonly camelCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  readonly PascalCase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  readonly Titlecase: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  readonly snake_case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
  readonly Complete_Case: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
};
import type { IntValidator, Validator } from '@aomex/common';
