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
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string | Validator.TOptional>;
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
     * Prisma类型：`String[]`
     *
     * 数据库默认值：
     */
    str_arr: ArrayValidator<string[], StringValidator<string>>;
    /**
     * Prisma类型：`String[]`
     *
     * 数据库默认值：`[]`
     */
    str_arr_de: ArrayValidator<string[] | Validator.TOptional, StringValidator<string>>;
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
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：
     */
    int_arr: ArrayValidator<number[], IntValidator<number>>;
    /**
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：`[]`
     */
    int_arr_de: ArrayValidator<number[] | Validator.TOptional, IntValidator<number>>;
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
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：
     */
    flo_arr: ArrayValidator<number[], NumberValidator<number>>;
    /**
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：`[100.10000000000001]`
     */
    flo_arr_de: ArrayValidator<number[] | Validator.TOptional, NumberValidator<number>>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`uuid(4)`
     */
    uu: UuidValidator<string | Validator.TOptional>;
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
    lang: EnumValidator<'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'>;
    /**
     * Prisma类型：`Language?`
     *
     * 数据库默认值：
     */
    lang_nu: EnumValidator<
      | 'Cpp'
      | 'Go'
      | 'Javascript'
      | 'Python'
      | 'Rust'
      | 'Typescript'
      | Validator.TOptional
      | null
    >;
    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：`"Typescript"`
     */
    lang_de: EnumValidator<
      'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript' | Validator.TOptional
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
    time_nu: DateValidator<Date | Validator.TOptional | null>;
    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：`now()`
     */
    time_de: DateValidator<Date | Validator.TOptional>;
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
    byt_nu: BufferValidator<Buffer<ArrayBufferLike> | Validator.TOptional | null>;
    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：`""`
     */
    byt_de: BufferValidator<Buffer<ArrayBufferLike> | Validator.TOptional>;
    /**
     * Prisma类型：`MyType`
     *
     * 数据库默认值：
     */
    custom: ObjectValidator<
      {
        id: number;
        name: string;
        other: {
          cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
        } & {
          abc?: string | null | undefined;
        };
      },
      {
        /**
         * Prisma类型：`Int`
         *
         * 数据库默认值：
         */
        id: IntValidator<number>;
        /**
         * Prisma类型：`String`
         *
         * 数据库默认值：
         */
        name: StringValidator<string>;
        /**
         * Prisma类型：`YourType`
         *
         * 数据库默认值：
         */
        other: ObjectValidator<
          {
            cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
          } & {
            abc?: string | null | undefined;
          },
          {
            /**
             * Prisma类型：`String?`
             *
             * 数据库默认值：
             */
            abc: StringValidator<string | Validator.TOptional | null>;
            /**
             * Prisma类型：`Language`
             *
             * 数据库默认值：
             */
            cde: EnumValidator<
              'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'
            >;
          },
          undefined
        >;
      },
      undefined
    >;
    /**
     * Prisma类型：`MyType?`
     *
     * 数据库默认值：
     */
    custom_nu: ObjectValidator<
      | Validator.TOptional
      | {
          id: number;
          name: string;
          other: {
            cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
          } & {
            abc?: string | null | undefined;
          };
        }
      | null,
      {
        /**
         * Prisma类型：`Int`
         *
         * 数据库默认值：
         */
        id: IntValidator<number>;
        /**
         * Prisma类型：`String`
         *
         * 数据库默认值：
         */
        name: StringValidator<string>;
        /**
         * Prisma类型：`YourType`
         *
         * 数据库默认值：
         */
        other: ObjectValidator<
          {
            cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
          } & {
            abc?: string | null | undefined;
          },
          {
            /**
             * Prisma类型：`String?`
             *
             * 数据库默认值：
             */
            abc: StringValidator<string | Validator.TOptional | null>;
            /**
             * Prisma类型：`Language`
             *
             * 数据库默认值：
             */
            cde: EnumValidator<
              'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'
            >;
          },
          undefined
        >;
      },
      undefined
    >;
    /**
     * Prisma类型：`MyType[]`
     *
     * 数据库默认值：
     */
    custom_arr: ArrayValidator<
      {
        id: number;
        name: string;
        other: {
          cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
        } & {
          abc?: string | null | undefined;
        };
      }[],
      ObjectValidator<
        {
          id: number;
          name: string;
          other: {
            cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
          } & {
            abc?: string | null | undefined;
          };
        },
        {
          /**
           * Prisma类型：`Int`
           *
           * 数据库默认值：
           */
          id: IntValidator<number>;
          /**
           * Prisma类型：`String`
           *
           * 数据库默认值：
           */
          name: StringValidator<string>;
          /**
           * Prisma类型：`YourType`
           *
           * 数据库默认值：
           */
          other: ObjectValidator<
            {
              cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
            } & {
              abc?: string | null | undefined;
            },
            {
              /**
               * Prisma类型：`String?`
               *
               * 数据库默认值：
               */
              abc: StringValidator<string | Validator.TOptional | null>;
              /**
               * Prisma类型：`Language`
               *
               * 数据库默认值：
               */
              cde: EnumValidator<
                'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'
              >;
            },
            undefined
          >;
        },
        undefined
      >
    >;
  }>;
  readonly profile: ValidatorSchema<{
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: StringValidator<string>;
  }>;
  readonly post: ValidatorSchema<{
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string | Validator.TOptional>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: StringValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: StringValidator<string>;
  }>;
  readonly AliasTableName: ValidatorSchema<{
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string | Validator.TOptional>;
  }>;
};

export declare const prismaOutput: {
  readonly user: ValidatorSchema<{
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string>;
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
     * Prisma类型：`String[]`
     *
     * 数据库默认值：
     */
    str_arr: ArrayValidator<string[], StringValidator<string>>;
    /**
     * Prisma类型：`String[]`
     *
     * 数据库默认值：`[]`
     */
    str_arr_de: ArrayValidator<string[], StringValidator<string>>;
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
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：
     */
    int_arr: ArrayValidator<number[], IntValidator<number>>;
    /**
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：`[]`
     */
    int_arr_de: ArrayValidator<number[], IntValidator<number>>;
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
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：
     */
    flo_arr: ArrayValidator<number[], NumberValidator<number>>;
    /**
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：`[100.10000000000001]`
     */
    flo_arr_de: ArrayValidator<number[], NumberValidator<number>>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`uuid(4)`
     */
    uu: UuidValidator<string>;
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
    lang: EnumValidator<'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'>;
    /**
     * Prisma类型：`Language?`
     *
     * 数据库默认值：
     */
    lang_nu: EnumValidator<
      'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript' | null
    >;
    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：`"Typescript"`
     */
    lang_de: EnumValidator<
      'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'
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
    /**
     * Prisma类型：`MyType`
     *
     * 数据库默认值：
     */
    custom: ObjectValidator<
      {
        id: number;
        name: string;
        other: {
          abc: string | null;
          cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
        };
      },
      {
        /**
         * Prisma类型：`Int`
         *
         * 数据库默认值：
         */
        id: IntValidator<number>;
        /**
         * Prisma类型：`String`
         *
         * 数据库默认值：
         */
        name: StringValidator<string>;
        /**
         * Prisma类型：`YourType`
         *
         * 数据库默认值：
         */
        other: ObjectValidator<
          {
            abc: string | null;
            cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
          },
          {
            /**
             * Prisma类型：`String?`
             *
             * 数据库默认值：
             */
            abc: StringValidator<string | null>;
            /**
             * Prisma类型：`Language`
             *
             * 数据库默认值：
             */
            cde: EnumValidator<
              'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'
            >;
          },
          undefined
        >;
      },
      undefined
    >;
    /**
     * Prisma类型：`MyType?`
     *
     * 数据库默认值：
     */
    custom_nu: ObjectValidator<
      {
        id: number;
        name: string;
        other: {
          abc: string | null;
          cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
        };
      } | null,
      {
        /**
         * Prisma类型：`Int`
         *
         * 数据库默认值：
         */
        id: IntValidator<number>;
        /**
         * Prisma类型：`String`
         *
         * 数据库默认值：
         */
        name: StringValidator<string>;
        /**
         * Prisma类型：`YourType`
         *
         * 数据库默认值：
         */
        other: ObjectValidator<
          {
            abc: string | null;
            cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
          },
          {
            /**
             * Prisma类型：`String?`
             *
             * 数据库默认值：
             */
            abc: StringValidator<string | null>;
            /**
             * Prisma类型：`Language`
             *
             * 数据库默认值：
             */
            cde: EnumValidator<
              'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'
            >;
          },
          undefined
        >;
      },
      undefined
    >;
    /**
     * Prisma类型：`MyType[]`
     *
     * 数据库默认值：
     */
    custom_arr: ArrayValidator<
      {
        id: number;
        name: string;
        other: {
          abc: string | null;
          cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
        };
      }[],
      ObjectValidator<
        {
          id: number;
          name: string;
          other: {
            abc: string | null;
            cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
          };
        },
        {
          /**
           * Prisma类型：`Int`
           *
           * 数据库默认值：
           */
          id: IntValidator<number>;
          /**
           * Prisma类型：`String`
           *
           * 数据库默认值：
           */
          name: StringValidator<string>;
          /**
           * Prisma类型：`YourType`
           *
           * 数据库默认值：
           */
          other: ObjectValidator<
            {
              abc: string | null;
              cde: 'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript';
            },
            {
              /**
               * Prisma类型：`String?`
               *
               * 数据库默认值：
               */
              abc: StringValidator<string | null>;
              /**
               * Prisma类型：`Language`
               *
               * 数据库默认值：
               */
              cde: EnumValidator<
                'Cpp' | 'Go' | 'Javascript' | 'Python' | 'Rust' | 'Typescript'
              >;
            },
            undefined
          >;
        },
        undefined
      >
    >;
  }>;
  readonly profile: ValidatorSchema<{
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: StringValidator<string>;
  }>;
  readonly post: ValidatorSchema<{
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: StringValidator<string>;
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: StringValidator<string>;
  }>;
  readonly AliasTableName: ValidatorSchema<{
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: StringValidator<string>;
  }>;
};
import type {
  AnyOfValidator,
  ArrayValidator,
  BigIntValidator,
  BooleanValidator,
  BufferValidator,
  DateValidator,
  EnumValidator,
  IntValidator,
  NumberValidator,
  ObjectValidator,
  StringValidator,
  UuidValidator,
  Validator,
} from '@aomex/common';
