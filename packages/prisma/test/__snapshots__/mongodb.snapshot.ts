// @ts-nocheck
/**
 * 由 aomex-prisma 自动生成，请勿修改。
 *
 * ```ts
 * import { prismaInput, prismaOutput, prismaEnum } from '../generated/aomex/prisma';
 * ```
 *
 * 如需覆盖模型 schema，请在业务侧自行派生后再使用。
 */
import { rule, schema, type ValidatorSchema } from '@aomex/common';

const LanguageEnum = <const>['Typescript', 'Javascript', 'Rust', 'Go', 'Python', 'Cpp'];

export const prismaEnum = {
  Language: LanguageEnum,
};

const _YourTypeOutputType = {
  /**
   * Prisma类型：`String?`
   *
   * 数据库默认值：
   */
  abc: rule.string().nullable(),

  /**
   * Prisma类型：`Language`
   *
   * 数据库默认值：
   */
  cde: rule.enum(LanguageEnum),
};
const YourTypeOutputType: ValidatorSchema<typeof _YourTypeOutputType> =
  schema(_YourTypeOutputType).asName('YourTypeOutput');

const _YourTypeInputType = {
  /**
   * Prisma类型：`String?`
   *
   * 数据库默认值：
   */
  abc: rule.string().optional().nullable(),

  /**
   * Prisma类型：`Language`
   *
   * 数据库默认值：
   */
  cde: rule.enum(LanguageEnum),
};
const YourTypeInputType: ValidatorSchema<typeof _YourTypeInputType> =
  schema(_YourTypeInputType).asName('YourTypeInput');

const _MyTypeOutputType = {
  /**
   * Prisma类型：`Int`
   *
   * 数据库默认值：
   */
  id: rule.int(),

  /**
   * Prisma类型：`String`
   *
   * 数据库默认值：
   */
  name: rule.string(),

  /**
   * Prisma类型：`YourType`
   *
   * 数据库默认值：
   */
  other: rule.object(YourTypeOutputType),
};
const MyTypeOutputType: ValidatorSchema<typeof _MyTypeOutputType> =
  schema(_MyTypeOutputType).asName('MyTypeOutput');

const _MyTypeInputType = {
  /**
   * Prisma类型：`Int`
   *
   * 数据库默认值：
   */
  id: rule.int(),

  /**
   * Prisma类型：`String`
   *
   * 数据库默认值：
   */
  name: rule.string(),

  /**
   * Prisma类型：`YourType`
   *
   * 数据库默认值：
   */
  other: rule.object(YourTypeInputType),
};
const MyTypeInputType: ValidatorSchema<typeof _MyTypeInputType> =
  schema(_MyTypeInputType).asName('MyTypeInput');

const _IAmAloseNotUsedOutputType = {
  /**
   * Prisma类型：`String`
   *
   * 数据库默认值：
   */
  id: rule.string(),
};
const IAmAloseNotUsedOutputType: ValidatorSchema<typeof _IAmAloseNotUsedOutputType> =
  schema(_IAmAloseNotUsedOutputType).asName('IAmAloseNotUsedOutput');

const _IAmAloseNotUsedInputType = {
  /**
   * Prisma类型：`String`
   *
   * 数据库默认值：
   */
  id: rule.string(),
};
const IAmAloseNotUsedInputType: ValidatorSchema<typeof _IAmAloseNotUsedInputType> =
  schema(_IAmAloseNotUsedInputType).asName('IAmAloseNotUsedInput');

const _IAmNotUsedOutputType = {
  /**
   * Prisma类型：`String`
   *
   * 数据库默认值：
   */
  id: rule.string(),
};
const IAmNotUsedOutputType: ValidatorSchema<typeof _IAmNotUsedOutputType> =
  schema(_IAmNotUsedOutputType).asName('IAmNotUsedOutput');

const _IAmNotUsedInputType = {
  /**
   * Prisma类型：`String`
   *
   * 数据库默认值：
   */
  id: rule.string(),
};
const IAmNotUsedInputType: ValidatorSchema<typeof _IAmNotUsedInputType> =
  schema(_IAmNotUsedInputType).asName('IAmNotUsedInput');

function userInputSchema() {
  const userInputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string().optional(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: rule.string(),

    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：
     */
    name_nu: rule.string().optional().nullable(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`"abc"`
     */
    name_de: rule.string().optional(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`""`
     */
    name_de_empty: rule.string().allowEmptyString().optional(),

    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`""`
     */
    name_nu_de_empty: rule.string().allowEmptyString().optional().nullable(),

    /**
     * Prisma类型：`String[]`
     *
     * 数据库默认值：
     */
    str_arr: rule.array(rule.string()),

    /**
     * Prisma类型：`String[]`
     *
     * 数据库默认值：`[]`
     */
    str_arr_de: rule.array(rule.string()).optional(),

    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    age: rule.int(),

    /**
     * Prisma类型：`Int?`
     *
     * 数据库默认值：
     */
    age_nu: rule.int().optional().nullable(),

    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`100`
     */
    age_de: rule.int().optional(),

    /**
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：
     */
    int_arr: rule.array(rule.int()),

    /**
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：`[]`
     */
    int_arr_de: rule.array(rule.int()).optional(),

    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：
     */
    obj: rule.anyOf([rule.object(), rule.array()]),

    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"{}"`
     */
    obj_de_obj: rule.anyOf([rule.object(), rule.array()]).optional(),

    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"[]"`
     */
    obj_de_arr: rule.anyOf([rule.object(), rule.array()]).optional(),

    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：
     */
    flo: rule.number(),

    /**
     * Prisma类型：`Float?`
     *
     * 数据库默认值：
     */
    flo_nu: rule.number().optional().nullable(),

    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：`100.10000000000001`
     */
    flo_de: rule.number().optional(),

    /**
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：
     */
    flo_arr: rule.array(rule.number()),

    /**
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：`[100.10000000000001]`
     */
    flo_arr_de: rule.array(rule.number()).optional(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`uuid(4)`
     */
    uu: rule.uuid(['v4']).optional(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     *
     * I am the comments
     * line two of comments
     */
    comme_ok: rule
      .string()
      .docs({ description: 'I am the comments\nline two of comments' }),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    comme_fail: rule.string(),

    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：
     */
    lang: rule.enum(LanguageEnum),

    /**
     * Prisma类型：`Language?`
     *
     * 数据库默认值：
     */
    lang_nu: rule.enum(LanguageEnum).optional().nullable(),

    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：`"Typescript"`
     */
    lang_de: rule.enum(LanguageEnum).optional(),

    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：
     */
    time: rule.date(),

    /**
     * Prisma类型：`DateTime?`
     *
     * 数据库默认值：
     */
    time_nu: rule.date().optional().nullable(),

    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：`now()`
     */
    time_de: rule.date().optional(),

    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：
     */
    boo: rule.boolean(),

    /**
     * Prisma类型：`Boolean?`
     *
     * 数据库默认值：
     */
    boo_nu: rule.boolean().optional().nullable(),

    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：`true`
     */
    boo_de: rule.boolean().optional(),

    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：
     */
    big: rule.bigint(),

    /**
     * Prisma类型：`BigInt?`
     *
     * 数据库默认值：
     */
    big_nu: rule.bigint().optional().nullable(),

    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：`"30"`
     */
    big_de: rule.bigint().optional(),

    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：
     */
    byt: rule.buffer(),

    /**
     * Prisma类型：`Bytes?`
     *
     * 数据库默认值：
     */
    byt_nu: rule.buffer().optional().nullable(),

    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：`""`
     */
    byt_de: rule.buffer().optional(),

    /**
     * Prisma类型：`MyType`
     *
     * 数据库默认值：
     */
    custom: rule.object(MyTypeInputType),

    /**
     * Prisma类型：`MyType?`
     *
     * 数据库默认值：
     */
    custom_nu: rule.object(MyTypeInputType).optional().nullable(),

    /**
     * Prisma类型：`MyType[]`
     *
     * 数据库默认值：
     */
    custom_arr: rule.array(rule.object(MyTypeInputType)),
  };
  return schema(userInputColumns).asName('userInput') as ValidatorSchema<
    typeof userInputColumns
  >;
}

let userInputSchemaCache: ReturnType<typeof userInputSchema> | undefined;

function userOutputSchema() {
  const userOutputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: rule.string(),

    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：
     */
    name_nu: rule.string().nullable(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`"abc"`
     */
    name_de: rule.string(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`""`
     */
    name_de_empty: rule.string(),

    /**
     * Prisma类型：`String?`
     *
     * 数据库默认值：`""`
     */
    name_nu_de_empty: rule.string().nullable(),

    /**
     * Prisma类型：`String[]`
     *
     * 数据库默认值：
     */
    str_arr: rule.array(rule.string()),

    /**
     * Prisma类型：`String[]`
     *
     * 数据库默认值：`[]`
     */
    str_arr_de: rule.array(rule.string()),

    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：
     */
    age: rule.int(),

    /**
     * Prisma类型：`Int?`
     *
     * 数据库默认值：
     */
    age_nu: rule.int().nullable(),

    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`100`
     */
    age_de: rule.int(),

    /**
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：
     */
    int_arr: rule.array(rule.int()),

    /**
     * Prisma类型：`Int[]`
     *
     * 数据库默认值：`[]`
     */
    int_arr_de: rule.array(rule.int()),

    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：
     */
    obj: rule.anyOf([rule.object(), rule.array()]),

    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"{}"`
     */
    obj_de_obj: rule.anyOf([rule.object(), rule.array()]),

    /**
     * Prisma类型：`Json`
     *
     * 数据库默认值：`"[]"`
     */
    obj_de_arr: rule.anyOf([rule.object(), rule.array()]),

    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：
     */
    flo: rule.number(),

    /**
     * Prisma类型：`Float?`
     *
     * 数据库默认值：
     */
    flo_nu: rule.number().nullable(),

    /**
     * Prisma类型：`Float`
     *
     * 数据库默认值：`100.10000000000001`
     */
    flo_de: rule.number(),

    /**
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：
     */
    flo_arr: rule.array(rule.number()),

    /**
     * Prisma类型：`Float[]`
     *
     * 数据库默认值：`[100.10000000000001]`
     */
    flo_arr_de: rule.array(rule.number()),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`uuid(4)`
     */
    uu: rule.uuid(['v4']),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     *
     * I am the comments
     * line two of comments
     */
    comme_ok: rule
      .string()
      .docs({ description: 'I am the comments\nline two of comments' }),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    comme_fail: rule.string(),

    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：
     */
    lang: rule.enum(LanguageEnum),

    /**
     * Prisma类型：`Language?`
     *
     * 数据库默认值：
     */
    lang_nu: rule.enum(LanguageEnum).nullable(),

    /**
     * Prisma类型：`Language`
     *
     * 数据库默认值：`"Typescript"`
     */
    lang_de: rule.enum(LanguageEnum),

    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：
     */
    time: rule.date(),

    /**
     * Prisma类型：`DateTime?`
     *
     * 数据库默认值：
     */
    time_nu: rule.date().nullable(),

    /**
     * Prisma类型：`DateTime`
     *
     * 数据库默认值：`now()`
     */
    time_de: rule.date(),

    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：
     */
    boo: rule.boolean(),

    /**
     * Prisma类型：`Boolean?`
     *
     * 数据库默认值：
     */
    boo_nu: rule.boolean().nullable(),

    /**
     * Prisma类型：`Boolean`
     *
     * 数据库默认值：`true`
     */
    boo_de: rule.boolean(),

    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：
     */
    big: rule.bigint(),

    /**
     * Prisma类型：`BigInt?`
     *
     * 数据库默认值：
     */
    big_nu: rule.bigint().nullable(),

    /**
     * Prisma类型：`BigInt`
     *
     * 数据库默认值：`"30"`
     */
    big_de: rule.bigint(),

    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：
     */
    byt: rule.buffer(),

    /**
     * Prisma类型：`Bytes?`
     *
     * 数据库默认值：
     */
    byt_nu: rule.buffer().nullable(),

    /**
     * Prisma类型：`Bytes`
     *
     * 数据库默认值：`""`
     */
    byt_de: rule.buffer(),

    /**
     * Prisma类型：`MyType`
     *
     * 数据库默认值：
     */
    custom: rule.object(MyTypeOutputType),

    /**
     * Prisma类型：`MyType?`
     *
     * 数据库默认值：
     */
    custom_nu: rule.object(MyTypeOutputType).nullable(),

    /**
     * Prisma类型：`MyType[]`
     *
     * 数据库默认值：
     */
    custom_arr: rule.array(rule.object(MyTypeOutputType)),
  };
  return schema(userOutputColumns).asName('userOutput') as ValidatorSchema<
    typeof userOutputColumns
  >;
}

let userOutputSchemaCache: ReturnType<typeof userOutputSchema> | undefined;

function profileInputSchema() {
  const profileInputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string().optional(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: rule.string(),
  };
  return schema(profileInputColumns).asName('profileInput') as ValidatorSchema<
    typeof profileInputColumns
  >;
}

let profileInputSchemaCache: ReturnType<typeof profileInputSchema> | undefined;

function profileOutputSchema() {
  const profileOutputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: rule.string(),
  };
  return schema(profileOutputColumns).asName('profileOutput') as ValidatorSchema<
    typeof profileOutputColumns
  >;
}

let profileOutputSchemaCache: ReturnType<typeof profileOutputSchema> | undefined;

function postInputSchema() {
  const postInputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string().optional(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: rule.string(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: rule.string(),
  };
  return schema(postInputColumns).asName('postInput') as ValidatorSchema<
    typeof postInputColumns
  >;
}

let postInputSchemaCache: ReturnType<typeof postInputSchema> | undefined;

function postOutputSchema() {
  const postOutputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    user_id: rule.string(),

    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：
     */
    name: rule.string(),
  };
  return schema(postOutputColumns).asName('postOutput') as ValidatorSchema<
    typeof postOutputColumns
  >;
}

let postOutputSchemaCache: ReturnType<typeof postOutputSchema> | undefined;

function AliasTableNameInputSchema() {
  const AliasTableNameInputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string().optional(),
  };
  return schema(AliasTableNameInputColumns).asName(
    'AliasTableNameInput',
  ) as ValidatorSchema<typeof AliasTableNameInputColumns>;
}

let AliasTableNameInputSchemaCache:
  ReturnType<typeof AliasTableNameInputSchema> | undefined;

function AliasTableNameOutputSchema() {
  const AliasTableNameOutputColumns = {
    /**
     * Prisma类型：`String`
     *
     * 数据库默认值：`auto()`
     */
    id: rule.string(),
  };
  return schema(AliasTableNameOutputColumns).asName(
    'AliasTableNameOutput',
  ) as ValidatorSchema<typeof AliasTableNameOutputColumns>;
}

let AliasTableNameOutputSchemaCache:
  ReturnType<typeof AliasTableNameOutputSchema> | undefined;

export const prismaInput = {
  get user() {
    return (userInputSchemaCache ||= userInputSchema());
  },
  get profile() {
    return (profileInputSchemaCache ||= profileInputSchema());
  },
  get post() {
    return (postInputSchemaCache ||= postInputSchema());
  },
  get AliasTableName() {
    return (AliasTableNameInputSchemaCache ||= AliasTableNameInputSchema());
  },
};

export const prismaOutput = {
  get user() {
    return (userOutputSchemaCache ||= userOutputSchema());
  },
  get profile() {
    return (profileOutputSchemaCache ||= profileOutputSchema());
  },
  get post() {
    return (postOutputSchemaCache ||= postOutputSchema());
  },
  get AliasTableName() {
    return (AliasTableNameOutputSchemaCache ||= AliasTableNameOutputSchema());
  },
};
