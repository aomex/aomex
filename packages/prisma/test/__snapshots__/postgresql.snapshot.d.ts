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

export declare const prismaEnum: {
  Language: readonly ['Typescript', 'Javascript', 'Rust', 'Go', 'Python', 'Cpp'];
};

export declare const prismaInput: {
  readonly user: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: StringValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：
     */
    name_nu: StringValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`"abc"`
     */
    name_de: StringValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`""`
     */
    name_de_empty: StringValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`""`
     */
    name_nu_de_empty: StringValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    age: IntValidator<number>;
    /**
     * Prisma类型：`Int?`
     *
     * 数据库默认值：
     */
    age_nu: IntValidator<number | Validator.TOptional | null>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`100`
     */
    age_de: IntValidator<number | Validator.TOptional>;
    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：
     */
    obj: AnyOfValidator<
      | unknown[]
      | {
          [K: string]: unknown;
        },
      [
        ObjectValidator<Validator.TObject, undefined, undefined>,
        ArrayValidator<unknown[], undefined>,
      ]
    >;
    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"{}"`
     */
    obj_de_obj: AnyOfValidator<
      | unknown[]
      | Validator.TOptional
      | {
          [K: string]: unknown;
        },
      [
        ObjectValidator<Validator.TObject, undefined, undefined>,
        ArrayValidator<unknown[], undefined>,
      ]
    >;
    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"[]"`
     */
    obj_de_arr: AnyOfValidator<
      | unknown[]
      | Validator.TOptional
      | {
          [K: string]: unknown;
        },
      [
        ObjectValidator<Validator.TObject, undefined, undefined>,
        ArrayValidator<unknown[], undefined>,
      ]
    >;
    /**
     * Prisma类型：`Decimal`
     *
     * 数据库默认值：
     */
    deci: DecimalValidator<Decimal>;
    /**
     * Prisma类型：`Decimal?`
     *
     * 数据库默认值：
     */
    deci_nu: DecimalValidator<Validator.TOptional | Decimal | null>;
    /**
     * Prisma类型：`Decimal`
     *
     * 数据库默认值：`100`
     */
    deci_de: DecimalValidator<Validator.TOptional | Decimal>;
    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：
     */
    flo: NumberValidator<number>;
    /**
     * Prisma类型：`Float?`
     *
     * 数据库默认值：
     */
    flo_nu: NumberValidator<number | Validator.TOptional | null>;
    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：`100.10000000000001`
     */
    flo_de: NumberValidator<number | Validator.TOptional>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`uuid(4)`
     */
    uu: UuidValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v1())`
     */
    uu_1: UuidValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v1())`
     */
    uu_1_nu: UuidValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v2())`
     */
    uu_2: UuidValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v2())`
     */
    uu_2_nu: UuidValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v3())`
     */
    uu_3: UuidValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v3())`
     */
    uu_3_nu: UuidValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v4())`
     */
    uu_4: UuidValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v4())`
     */
    uu_4_nu: UuidValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v5())`
     */
    uu_5: UuidValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v5())`
     */
    uu_5_nu: UuidValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v6())`
     */
    uu_6: StringValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v6())`
     */
    uu_6_nu: StringValidator<string | Validator.TOptional | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     *
     * I am the comments
     * line two of comments
     */
    comme_ok: StringValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    comme_fail: StringValidator<string>;
    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：
     */
    lang: EnumValidator<'Typescript' | 'Javascript' | 'Rust' | 'Go' | 'Python' | 'Cpp'>;
    /**
     * Prisma类型：`Language?`
     *
     * 数据库默认值：
     */
    lang_nu: EnumValidator<
      | Validator.TOptional
      | 'Typescript'
      | 'Javascript'
      | 'Rust'
      | 'Go'
      | 'Python'
      | 'Cpp'
      | null
    >;
    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：`"Typescript"`
     */
    lang_de: EnumValidator<
      Validator.TOptional | 'Typescript' | 'Javascript' | 'Rust' | 'Go' | 'Python' | 'Cpp'
    >;
    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：
     */
    time: DateValidator<Date>;
    /**
     * Prisma类型：`DateTime?`
     *
     * 数据库默认值：
     */
    time_nu: DateValidator<Validator.TOptional | Date | null>;
    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：`now()`
     */
    time_de: DateValidator<Validator.TOptional | Date>;
    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：
     */
    boo: BooleanValidator<boolean>;
    /**
     * Prisma类型：`Boolean?`
     *
     * 数据库默认值：
     */
    boo_nu: BooleanValidator<boolean | Validator.TOptional | null>;
    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：`true`
     */
    boo_de: BooleanValidator<boolean | Validator.TOptional>;
    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：
     */
    big: BigIntValidator<bigint>;
    /**
     * Prisma类型：`BigInt?`
     *
     * 数据库默认值：
     */
    big_nu: BigIntValidator<bigint | Validator.TOptional | null>;
    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：`"30"`
     */
    big_de: BigIntValidator<bigint | Validator.TOptional>;
    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：
     */
    byt: BufferValidator<Buffer<ArrayBufferLike>>;
    /**
     * Prisma类型：`Bytes?`
     *
     * 数据库默认值：
     */
    byt_nu: BufferValidator<Validator.TOptional | Buffer<ArrayBufferLike> | null>;
    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：`""`
     */
    byt_de: BufferValidator<Validator.TOptional | Buffer<ArrayBufferLike>>;
  }>;
  readonly profile: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    user_id: IntValidator<number>;
  }>;
  readonly post: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    user_id: IntValidator<number>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: StringValidator<string>;
  }>;
  readonly AliasTableName: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number | Validator.TOptional>;
  }>;
};

export declare const prismaOutput: {
  readonly user: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: StringValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：
     */
    name_nu: StringValidator<string | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`"abc"`
     */
    name_de: StringValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`""`
     */
    name_de_empty: StringValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`""`
     */
    name_nu_de_empty: StringValidator<string | null>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    age: IntValidator<number>;
    /**
     * Prisma类型：`Int?`
     *
     * 数据库默认值：
     */
    age_nu: IntValidator<number | null>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`100`
     */
    age_de: IntValidator<number>;
    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：
     */
    obj: AnyOfValidator<
      | unknown[]
      | {
          [K: string]: unknown;
        },
      [
        ObjectValidator<Validator.TObject, undefined, undefined>,
        ArrayValidator<unknown[], undefined>,
      ]
    >;
    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"{}"`
     */
    obj_de_obj: AnyOfValidator<
      | unknown[]
      | {
          [K: string]: unknown;
        },
      [
        ObjectValidator<Validator.TObject, undefined, undefined>,
        ArrayValidator<unknown[], undefined>,
      ]
    >;
    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"[]"`
     */
    obj_de_arr: AnyOfValidator<
      | unknown[]
      | {
          [K: string]: unknown;
        },
      [
        ObjectValidator<Validator.TObject, undefined, undefined>,
        ArrayValidator<unknown[], undefined>,
      ]
    >;
    /**
     * Prisma类型：`Decimal`
     *
     * 数据库默认值：
     */
    deci: DecimalValidator<Decimal>;
    /**
     * Prisma类型：`Decimal?`
     *
     * 数据库默认值：
     */
    deci_nu: DecimalValidator<Decimal | null>;
    /**
     * Prisma类型：`Decimal`
     *
     * 数据库默认值：`100`
     */
    deci_de: DecimalValidator<Decimal>;
    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：
     */
    flo: NumberValidator<number>;
    /**
     * Prisma类型：`Float?`
     *
     * 数据库默认值：
     */
    flo_nu: NumberValidator<number | null>;
    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：`100.10000000000001`
     */
    flo_de: NumberValidator<number>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`uuid(4)`
     */
    uu: UuidValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v1())`
     */
    uu_1: UuidValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v1())`
     */
    uu_1_nu: UuidValidator<string | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v2())`
     */
    uu_2: UuidValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v2())`
     */
    uu_2_nu: UuidValidator<string | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v3())`
     */
    uu_3: UuidValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v3())`
     */
    uu_3_nu: UuidValidator<string | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v4())`
     */
    uu_4: UuidValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v4())`
     */
    uu_4_nu: UuidValidator<string | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v5())`
     */
    uu_5: UuidValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v5())`
     */
    uu_5_nu: UuidValidator<string | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v6())`
     */
    uu_6: StringValidator<string>;
    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`dbgenerated(uuid_generate_v6())`
     */
    uu_6_nu: StringValidator<string | null>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     *
     * I am the comments
     * line two of comments
     */
    comme_ok: StringValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    comme_fail: StringValidator<string>;
    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：
     */
    lang: EnumValidator<'Typescript' | 'Javascript' | 'Rust' | 'Go' | 'Python' | 'Cpp'>;
    /**
     * Prisma类型：`Language?`
     *
     * 数据库默认值：
     */
    lang_nu: EnumValidator<
      'Typescript' | 'Javascript' | 'Rust' | 'Go' | 'Python' | 'Cpp' | null
    >;
    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：`"Typescript"`
     */
    lang_de: EnumValidator<
      'Typescript' | 'Javascript' | 'Rust' | 'Go' | 'Python' | 'Cpp'
    >;
    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：
     */
    time: DateValidator<Date>;
    /**
     * Prisma类型：`DateTime?`
     *
     * 数据库默认值：
     */
    time_nu: DateValidator<Date | null>;
    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：`now()`
     */
    time_de: DateValidator<Date>;
    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：
     */
    boo: BooleanValidator<boolean>;
    /**
     * Prisma类型：`Boolean?`
     *
     * 数据库默认值：
     */
    boo_nu: BooleanValidator<boolean | null>;
    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：`true`
     */
    boo_de: BooleanValidator<boolean>;
    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：
     */
    big: BigIntValidator<bigint>;
    /**
     * Prisma类型：`BigInt?`
     *
     * 数据库默认值：
     */
    big_nu: BigIntValidator<bigint | null>;
    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：`"30"`
     */
    big_de: BigIntValidator<bigint>;
    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：
     */
    byt: BufferValidator<Buffer<ArrayBufferLike>>;
    /**
     * Prisma类型：`Bytes?`
     *
     * 数据库默认值：
     */
    byt_nu: BufferValidator<Buffer<ArrayBufferLike> | null>;
    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：`""`
     */
    byt_de: BufferValidator<Buffer<ArrayBufferLike>>;
  }>;
  readonly profile: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    user_id: IntValidator<number>;
  }>;
  readonly post: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    user_id: IntValidator<number>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: StringValidator<string>;
  }>;
  readonly AliasTableName: ValidatorSchema<{
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: IntValidator<number>;
  }>;
};
import type {
  AnyOfValidator,
  ArrayValidator,
  BigIntValidator,
  BooleanValidator,
  BufferValidator,
  DateValidator,
  Decimal,
  DecimalValidator,
  EnumValidator,
  IntValidator,
  NumberValidator,
  ObjectValidator,
  StringValidator,
  UuidValidator,
  Validator,
} from '@aomex/common';
