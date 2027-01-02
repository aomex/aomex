import {
  NumberValidator,
  rule,
  schema,
  StringValidator,
  type AnyValidator,
  type EnumValidator,
  type Validator,
} from '@aomex/common';
import { isIPv4, isIPv6 } from 'node:net';
import {
  Column,
  getTableColumns,
  getTableName,
  getViewName,
  getViewSelectedFields,
  is,
  isTable,
  isView,
  type Table,
  type View,
} from 'drizzle-orm';
import { parse as parseAddress } from 'ipaddr.js';
import { i18n } from './i18n';
import {
  enumRangesToValues,
  readColumnMark,
  shapeValidator,
  type ColumnMark,
} from './column-extension';
import type {
  DrizzleEnumSource,
  DrizzleEnumValue,
  DrizzleInputSchema,
  DrizzleOutputSchema,
} from './schema-types';
import './sqlite-blob';

type FlaggedValidator = Validator & {
  nullable: () => Validator;
  optional: () => Validator;
};

type NumberRange = { min: number; max: number };
type BigIntRange = { min: bigint; max: bigint };

const NUMERIC_STRING_COLUMN_TYPES = new Set([
  'PgNumeric',
  'MySqlDecimal',
  'SingleStoreDecimal',
  'SQLiteNumeric',
]);

const MYSQL_DECIMAL_COLUMN_TYPES = new Set([
  'MySqlDecimal',
  'MySqlDecimalNumber',
  'MySqlDecimalBigInt',
  'SingleStoreDecimal',
  'SingleStoreDecimalNumber',
  'SingleStoreDecimalBigInt',
]);

/** 只有 numeric / decimal 的 number 模式才把 precision / scale 当成十进制位数。 */
const NUMERIC_NUMBER_COLUMN_TYPES = new Set([
  'PgNumericNumber',
  'MySqlDecimalNumber',
  'SingleStoreDecimalNumber',
  'SQLiteNumericNumber',
]);

const YEAR_COLUMN_TYPES = new Set(['MySqlYear', 'SingleStoreYear']);

const TUPLE_POINT_COLUMN_TYPES = new Set(['PgPointTuple', 'PgGeometry']);
const VECTOR_COLUMN_TYPES = new Set(['PgVector', 'PgHalfVector', 'SingleStoreVector']);
const POINT_OBJECT_COLUMN_TYPES = new Set(['PgPointObject', 'PgGeometryObject']);
const CHAR_COLUMN_TYPES = new Set(['PgChar', 'MySqlChar', 'SingleStoreChar']);
const DEFAULT_LENGTH_ONE_COLUMN_TYPES = new Set([
  'PgChar',
  'MySqlChar',
  'SingleStoreChar',
  'MySqlBinary',
  'SingleStoreBinary',
]);
const TEXT_COLUMN_TYPES = new Set(['MySqlText', 'SingleStoreText']);
/** MySQL / SingleStore TEXT 族按字节计上限。 */
const TEXT_BYTE_LIMITS: Record<string, number> = {
  tinytext: 255,
  text: 65_535,
  mediumtext: 16_777_215,
  longtext: 4_294_967_295,
};

const INT8: NumberRange = { min: -128, max: 127 };
const UINT8: NumberRange = { min: 0, max: 255 };
const INT16: NumberRange = { min: -32768, max: 32767 };
const UINT16: NumberRange = { min: 0, max: 65535 };
const INT24: NumberRange = { min: -8388608, max: 8388607 };
const UINT24: NumberRange = { min: 0, max: 16777215 };
const INT32: NumberRange = { min: -2147483648, max: 2147483647 };
const UINT32: NumberRange = { min: 0, max: 4294967295 };
const SAFE_INT: NumberRange = {
  min: Number.MIN_SAFE_INTEGER,
  max: Number.MAX_SAFE_INTEGER,
};
const SAFE_UINT: NumberRange = { min: 0, max: Number.MAX_SAFE_INTEGER };
/** IEEE 754 binary32 最大有限值，对应 PG real 与 MySQL / SingleStore FLOAT。 */
const FLOAT32_MAX = 3.4028234663852886e38;
const MYSQL_DATE_MIN = new Date(Date.UTC(1000, 0, 1));
const MYSQL_DATE_MAX = new Date(Date.UTC(9999, 11, 31, 23, 59, 59, 999));
const MYSQL_TIMESTAMP_MIN = new Date(Date.UTC(1970, 0, 1, 0, 0, 1));
const MYSQL_TIMESTAMP_MAX = new Date(Date.UTC(2038, 0, 19, 3, 14, 7, 499));
const SS_TIMESTAMP_MAX = new Date(Date.UTC(2038, 0, 19, 3, 14, 7, 999));
const MYSQL_TIMESTAMP_MIN_US = 1_000_000;
const MYSQL_TIMESTAMP_MAX_US = Date.UTC(2038, 0, 19, 3, 14, 7) * 1000 + 499_999;
const SS_TIMESTAMP_MAX_US = Date.UTC(2038, 0, 19, 3, 14, 7) * 1000 + 999_999;

const SIGNED_INTEGER_RANGES: Record<string, NumberRange> = {
  PgSmallInt: INT16,
  PgSmallSerial: INT16,
  PgInteger: INT32,
  PgSerial: INT32,
  PgBigInt53: SAFE_INT,
  PgBigSerial53: SAFE_INT,
  MySqlTinyInt: INT8,
  MySqlSmallInt: INT16,
  MySqlMediumInt: INT24,
  MySqlInt: INT32,
  MySqlSerial: SAFE_UINT,
  MySqlBigInt53: SAFE_INT,
  SingleStoreTinyInt: INT8,
  SingleStoreSmallInt: INT16,
  SingleStoreMediumInt: INT24,
  SingleStoreInt: INT32,
  SingleStoreSerial: SAFE_UINT,
  SingleStoreBigInt53: SAFE_INT,
  SQLiteInteger: SAFE_INT,
};

const UNSIGNED_INTEGER_RANGES: Record<string, NumberRange> = {
  MySqlTinyInt: UINT8,
  MySqlSmallInt: UINT16,
  MySqlMediumInt: UINT24,
  MySqlInt: UINT32,
  MySqlBigInt53: SAFE_UINT,
  SingleStoreTinyInt: UINT8,
  SingleStoreSmallInt: UINT16,
  SingleStoreMediumInt: UINT24,
  SingleStoreInt: UINT32,
  SingleStoreBigInt53: SAFE_UINT,
};

const INT64: BigIntRange = {
  min: -9223372036854775808n,
  max: 9223372036854775807n,
};
const UINT64: BigIntRange = { min: 0n, max: 18446744073709551615n };

/** 数值列在 JS 侧是字符串，允许符号、小数和科学计数法。 */
const NUMERIC_STRING_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
/** PostgreSQL `numeric` 另外接受 `NaN`。 */
const PG_NUMERIC_STRING_PATTERN = /^(?:[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|NaN)$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PG_TIME_PATTERN =
  /^(?:(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?|24:00:00(?:\.0{1,6})?)$/;
const PG_TIME_TZ_PATTERN =
  /^(?:(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?|24:00:00(?:\.0{1,6})?)(?:Z|[+-](?:0\d|1[0-5])(?::?[0-5]\d)?)$/;
const MYSQL_TIME_PATTERN = /^-?\d{1,3}:[0-5]\d:[0-5]\d(?:\.\d{1,6})?$/;
const TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}[ T](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?(?:Z|[+-](?:0\d|1[0-5])(?::?[0-5]\d)?)?$/;
const MYSQL_TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}[ T](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?(?:[+-]\d{2}:\d{2})?$/;
const TIMESTAMP_CAPTURE =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,6}))?)?(Z|[+-]\d{2}(?::?\d{2})?)?$/;
const MYSQL_TIME_CAPTURE = /^(-?)(\d{1,3}):([0-5]\d):([0-5]\d)(?:\.(\d{1,6}))?$/;
const MACADDR_PATTERN =
  /^(?:[0-9A-Fa-f]{2}([:-]))(?:[0-9A-Fa-f]{2}\1){4}[0-9A-Fa-f]{2}$|^[0-9A-Fa-f]{4}([:.])[0-9A-Fa-f]{4}\2[0-9A-Fa-f]{4}$|^[0-9A-Fa-f]{12}$/;
const MACADDR8_PATTERN =
  /^(?:[0-9A-Fa-f]{2}([:-]))(?:[0-9A-Fa-f]{2}\1){6}[0-9A-Fa-f]{2}$|^[0-9A-Fa-f]{4}([:.])(?:[0-9A-Fa-f]{4}\2){2}[0-9A-Fa-f]{4}$|^[0-9A-Fa-f]{16}$/;
const INTERVAL_PATTERN = /^(?:[+-]?infinity|.*\d.*)$/i;

type SchemaMode = 'input' | 'output';

type ParsedTimestamp = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  micro: number;
  zone: string | undefined;
  offsetMinutes: number | undefined;
  unixUs: number;
};

/**
 * 按表生成写入行校验 schema。
 * 有默认值或可空的列 optional；可空列 nullable；`generatedAlways` / identity always 列省略。
 */
export function drizzleInput<TTable extends Table>(
  table: TTable,
): DrizzleInputSchema<TTable> {
  return DrizzleSchema.input(table);
}

/**
 * 按表或视图生成读出行校验 schema。可空列为 nullable。
 */
export function drizzleOutput<TEntity extends Table | View>(
  entity: TEntity,
): DrizzleOutputSchema<TEntity> {
  return DrizzleSchema.output(entity);
}

/**
 * 把 Drizzle 枚举转成单字段 schema，便于直接拿去校验。
 * 接受 `pgEnum`、MySQL / SingleStore 的 enum builder，以及带 `enumValues` 的对象。
 */
export function drizzleEnum<T extends DrizzleEnumSource>(
  enumeration: T,
): EnumValidator<DrizzleEnumValue<T>> {
  return DrizzleSchema.enum(enumeration);
}

export class DrizzleSchema {
  static input<TTable extends Table>(table: TTable): DrizzleInputSchema<TTable> {
    if (!isTable(table)) {
      throw new Error(i18n.t('invalid_table'));
    }
    const fields = DrizzleSchema.tableFields(table, 'input');
    return schema(fields).asName(
      `${getTableName(table)}Input`,
    ) as unknown as DrizzleInputSchema<TTable>;
  }

  static output<TEntity extends Table | View>(
    entity: TEntity,
  ): DrizzleOutputSchema<TEntity> {
    if (isTable(entity)) {
      const fields = DrizzleSchema.tableFields(entity, 'output');
      return schema(fields).asName(
        `${getTableName(entity)}Output`,
      ) as unknown as DrizzleOutputSchema<TEntity>;
    }
    if (isView(entity)) {
      const selected = getViewSelectedFields(entity);
      const fields: Record<string, Validator> = {};
      for (const [key, field] of Object.entries(selected)) {
        fields[key] = DrizzleSchema.viewFieldValidator(field);
      }
      return schema(fields).asName(
        `${getViewName(entity)}Output`,
      ) as unknown as DrizzleOutputSchema<TEntity>;
    }
    throw new Error(i18n.t('invalid_output_entity'));
  }

  static enum<T extends DrizzleEnumSource>(
    enumeration: T,
  ): EnumValidator<DrizzleEnumValue<T>> {
    const values = DrizzleSchema.readEnumValues(enumeration);
    if (!values) {
      throw new Error(i18n.t('invalid_enum'));
    }
    return rule.enum(values) as unknown as EnumValidator<DrizzleEnumValue<T>>;
  }

  protected static tableFields(
    table: Table,
    mode: SchemaMode,
  ): Record<string, Validator> {
    const fields: Record<string, Validator> = {};
    for (const [key, column] of Object.entries(getTableColumns(table))) {
      if (mode === 'input' && DrizzleSchema.isAlwaysGenerated(column)) continue;
      fields[key] = DrizzleSchema.columnValidator(column, mode);
    }
    return fields;
  }

  protected static readEnumValues(value: unknown): [string, ...string[]] | undefined {
    if (!value || (typeof value !== 'object' && typeof value !== 'function')) {
      return undefined;
    }
    const direct = DrizzleSchema.enumValueList(
      'enumValues' in value ? value.enumValues : undefined,
    );
    if (direct) return direct;
    if (!('config' in value) || !value.config || typeof value.config !== 'object') {
      return undefined;
    }
    return DrizzleSchema.enumValueList(
      'enumValues' in value.config ? value.config.enumValues : undefined,
    );
  }

  protected static enumValueList(value: unknown): [string, ...string[]] | undefined {
    if (!Array.isArray(value) || value.length === 0) return undefined;
    if (!value.every((item) => typeof item === 'string')) return undefined;
    return value as [string, ...string[]];
  }

  protected static isAlwaysGenerated(column: Column): boolean {
    if (column.generated?.type === 'always') return true;
    return column.generatedIdentity?.type === 'always';
  }

  protected static viewFieldValidator(field: unknown): Validator {
    if (is(field, Column)) {
      return DrizzleSchema.columnValidator(field, 'output');
    }
    return rule.any() as AnyValidator;
  }

  protected static columnValidator(column: Column, mode: SchemaMode): Validator {
    let validator = DrizzleSchema.baseValidator(column, mode) as FlaggedValidator;
    if (!column.notNull) {
      validator = validator.nullable() as FlaggedValidator;
    }
    if (mode === 'input' && (column.hasDefault || !column.notNull)) {
      validator = validator.optional() as FlaggedValidator;
    }
    return validator;
  }

  protected static baseValidator(column: Column, mode?: SchemaMode): Validator {
    const mark = readColumnMark(column);
    const plainJson = DrizzleSchema.plainJsonColumn(column);
    // 普通 json 挂上结构后，由标记决定形态
    if (mark?.kind === 'json' && plainJson) {
      return mark.validator;
    }
    const inherent = DrizzleSchema.columnTypeValidator(column, mode);
    return mark ? DrizzleSchema.markedValidator(column, inherent, mark) : inherent;
  }

  protected static markedValidator(
    column: Column,
    inherent: Validator,
    mark: ColumnMark,
  ): Validator {
    if (mark.kind === 'json') {
      return rule.allOf([inherent, mark.validator]);
    }
    const leaf =
      mark.kind === 'shape'
        ? shapeValidator(mark)
        : rule.enum(enumRangesToValues(mark.values));
    return DrizzleSchema.leafMarkedValidator(column, inherent, leaf);
  }

  /** 把 shape / enum 落到最内层元素；多维数组逐层往下走。 */
  protected static leafMarkedValidator(
    column: Column,
    inherent: Validator,
    leaf: Validator,
  ): Validator {
    if (column.columnType === 'PgArray' || column.dataType === 'array') {
      const base = DrizzleSchema.arrayBaseColumn(column);
      if (!base) {
        return DrizzleSchema.arrayValidator(column, leaf);
      }
      const item = readColumnMark(base)
        ? DrizzleSchema.baseValidator(base)
        : DrizzleSchema.leafMarkedValidator(
            base,
            DrizzleSchema.columnTypeValidator(base),
            leaf,
          );
      return DrizzleSchema.arrayValidator(column, item);
    }
    return rule.allOf([inherent, leaf]);
  }

  protected static plainJsonColumn(column: Column): boolean {
    if (column.dataType !== 'json') return false;
    if (POINT_OBJECT_COLUMN_TYPES.has(column.columnType)) {
      return false;
    }
    return column.columnType !== 'PgLineABC';
  }

  protected static columnTypeValidator(column: Column, mode?: SchemaMode): Validator {
    if (column.columnType === 'PgUUID') {
      return rule.uuid();
    }
    if (TUPLE_POINT_COLUMN_TYPES.has(column.columnType)) {
      return rule.tuple([rule.number(), rule.number()]);
    }
    if (column.columnType === 'PgLine') {
      return rule.tuple([rule.number(), rule.number(), rule.number()]);
    }
    if (VECTOR_COLUMN_TYPES.has(column.columnType)) {
      return DrizzleSchema.vectorValidator(column);
    }
    if (column.columnType === 'PgArray' || column.dataType === 'array') {
      return DrizzleSchema.arrayValidator(column);
    }
    if (column.enumValues && column.enumValues.length > 0) {
      return rule.enum([...column.enumValues]);
    }

    switch (column.dataType) {
      case 'string': {
        if (NUMERIC_STRING_COLUMN_TYPES.has(column.columnType)) {
          return DrizzleSchema.numericStringValidator(column);
        }
        const formatted = DrizzleSchema.formattedStringValidator(column);
        if (formatted) return formatted;
        // 对齐 Prisma：仅 input 且默认值是字面量 '' 时接受空串
        const allowEmpty = mode === 'input' && DrizzleSchema.allowsEmptyDefault(column);
        let validator = rule.string();
        if (allowEmpty) {
          validator = validator.allowEmptyString();
        }
        const length = DrizzleSchema.stringLength(column);
        if (length !== undefined) {
          validator = CHAR_COLUMN_TYPES.has(column.columnType)
            ? validator.length(length)
            : validator.length({ max: length });
        }
        const textMax = DrizzleSchema.textByteLimit(column);
        if (textMax !== undefined) {
          let checked: StringValidator = DrizzleSchema.checkedString(
            (value) => Buffer.byteLength(value, 'utf8') <= textMax,
            undefined,
          );
          if (allowEmpty) {
            checked = checked.allowEmptyString();
          }
          return checked;
        }
        return validator;
      }
      case 'number':
        return DrizzleSchema.numberValidator(column);
      case 'boolean':
        return rule.boolean();
      case 'bigint':
        return DrizzleSchema.bigintValidator(column);
      case 'date':
        return DrizzleSchema.dateValidator(column);
      case 'buffer':
        return rule.buffer();
      default:
        return DrizzleSchema.jsonValidator(column);
    }
  }

  protected static jsonValidator(column: Column): Validator {
    if (POINT_OBJECT_COLUMN_TYPES.has(column.columnType)) {
      return rule
        .object({
          x: rule.number(),
          y: rule.number(),
        })
        .strict();
    }
    if (column.columnType === 'PgLineABC') {
      return rule
        .object({
          a: rule.number(),
          b: rule.number(),
          c: rule.number(),
        })
        .strict();
    }
    if (column.dataType === 'json') {
      // 未挂校验器时只接受 object / array；严格模式拒绝把字符串收成数组或从 JSON 文本解析
      return rule.anyOf([rule.object().strict(), rule.array().strict()]);
    }
    // custom 等未知形态走 any
    return rule.any();
  }

  protected static allowsEmptyDefault(column: Column): boolean {
    return column.hasDefault && column.default === '';
  }

  protected static vectorValidator(column: Column): Validator {
    let validator = rule.array(rule.number()).strict();
    const dimensions = DrizzleSchema.vectorDimensions(column);
    if (dimensions !== undefined) {
      validator = validator.length(dimensions);
    }
    return validator;
  }

  protected static arrayValidator(column: Column, itemValidator?: Validator): Validator {
    const base = DrizzleSchema.arrayBaseColumn(column);
    const item = itemValidator ?? (base ? DrizzleSchema.baseValidator(base) : rule.any());
    let validator = rule.array(item).strict();
    const size = DrizzleSchema.arraySize(column);
    if (size !== undefined) {
      validator = validator.length(size);
    }
    return validator;
  }

  protected static arrayBaseColumn(column: Column): Column | undefined {
    const base = DrizzleSchema.columnFlag(column, 'baseColumn');
    return is(base, Column) ? base : undefined;
  }

  protected static arraySize(column: Column): number | undefined {
    const size = DrizzleSchema.columnFlag(column, 'size');
    return typeof size === 'number' ? size : undefined;
  }

  protected static vectorDimensions(column: Column): number | undefined {
    const dimensions = DrizzleSchema.columnFlag(column, 'dimensions');
    return typeof dimensions === 'number' ? dimensions : undefined;
  }

  protected static stringLength(column: Column): number | undefined {
    if ('length' in column && typeof column.length === 'number') {
      return column.length;
    }
    // PostgreSQL `char`、MySQL / SingleStore `char` / `binary` 不写长度时等于 1
    if (DEFAULT_LENGTH_ONE_COLUMN_TYPES.has(column.columnType)) return 1;
    return undefined;
  }

  protected static textByteLimit(column: Column): number | undefined {
    if (!TEXT_COLUMN_TYPES.has(column.columnType)) return undefined;
    const textType = DrizzleSchema.columnFlag(column, 'textType');
    return typeof textType === 'string' ? TEXT_BYTE_LIMITS[textType] : undefined;
  }

  protected static numberValidator(column: Column): Validator {
    if (YEAR_COLUMN_TYPES.has(column.columnType)) {
      return rule.int().refine(
        (value) => DrizzleSchema.isYear(value),
        () => i18n.t('invalid_column_value'),
      );
    }
    if (Object.hasOwn(SIGNED_INTEGER_RANGES, column.columnType)) {
      const range = DrizzleSchema.integerRange(column)!;
      return rule.int().min(range.min).max(range.max);
    }
    const decimalNumber = NUMERIC_NUMBER_COLUMN_TYPES.has(column.columnType);
    const precision = decimalNumber
      ? DrizzleSchema.numericMeta(column, 'precision')
      : undefined;
    const scale = decimalNumber ? DrizzleSchema.numericMeta(column, 'scale') : undefined;
    const unsigned = DrizzleSchema.isUnsigned(column);
    const float32 = DrizzleSchema.isFloat32Column(column);
    let validator: NumberValidator = rule.number();
    if (precision !== undefined || scale !== undefined) {
      validator = rule.number().refine(
        (value) =>
          DrizzleSchema.numericStringFits(String(value), precision, scale, unsigned),
        () => i18n.t('invalid_column_value'),
      );
    }
    if (unsigned) {
      validator = validator.min(0);
    } else if (float32) {
      validator = validator.min(-FLOAT32_MAX);
    }
    if (float32) {
      validator = validator.max(FLOAT32_MAX);
    }
    return validator;
  }

  protected static dateValidator(column: Column): Validator {
    switch (column.columnType) {
      case 'MySqlDate':
      case 'MySqlDateTime':
      case 'SingleStoreDate':
      case 'SingleStoreDateTime':
        return rule
          .date()
          .min(() => MYSQL_DATE_MIN)
          .max(() => MYSQL_DATE_MAX);
      case 'MySqlTimestamp':
        return rule
          .date()
          .min(() => MYSQL_TIMESTAMP_MIN)
          .max(() => MYSQL_TIMESTAMP_MAX);
      case 'SingleStoreTimestamp':
        return rule
          .date()
          .min(() => MYSQL_TIMESTAMP_MIN)
          .max(() => SS_TIMESTAMP_MAX);
      default:
        return rule.date();
    }
  }

  protected static bigintValidator(column: Column): Validator {
    let validator = rule.bigint();
    const range = DrizzleSchema.bigintRange(column);
    if (range) {
      validator = validator.min(range.min).max(range.max);
    }
    const precision = DrizzleSchema.numericMeta(column, 'precision');
    if (precision !== undefined) {
      // bigint 只能表示整数，上限按 precision - scale 的整数位计算
      const scale = DrizzleSchema.numericMeta(column, 'scale') ?? 0;
      const integerDigits = Math.max(0, precision - scale);
      const max = 10n ** BigInt(integerDigits) - 1n;
      const min = DrizzleSchema.isUnsigned(column) ? 0n : -max;
      validator = validator.min(min).max(max);
    }
    return validator;
  }

  protected static integerRange(column: Column): NumberRange | undefined {
    if (DrizzleSchema.isUnsigned(column)) {
      return UNSIGNED_INTEGER_RANGES[column.columnType];
    }
    return SIGNED_INTEGER_RANGES[column.columnType];
  }

  protected static bigintRange(column: Column): BigIntRange | undefined {
    if (
      column.columnType === 'PgBigInt64' ||
      column.columnType === 'PgBigSerial64' ||
      column.columnType === 'SQLiteBigInt'
    ) {
      return INT64;
    }
    if (
      column.columnType === 'MySqlBigInt64' ||
      column.columnType === 'SingleStoreBigInt64'
    ) {
      return DrizzleSchema.isUnsigned(column) ? UINT64 : INT64;
    }
    if (DrizzleSchema.isUnsigned(column)) {
      return { min: 0n, max: UINT64.max };
    }
    return undefined;
  }

  protected static numericStringValidator(column: Column): Validator {
    const allowNaN = column.columnType === 'PgNumeric';
    return DrizzleSchema.checkedString(
      (value) =>
        DrizzleSchema.numericStringFits(
          value,
          DrizzleSchema.numericMeta(column, 'precision'),
          DrizzleSchema.numericMeta(column, 'scale'),
          DrizzleSchema.isUnsigned(column),
          allowNaN,
        ),
      allowNaN ? PG_NUMERIC_STRING_PATTERN : NUMERIC_STRING_PATTERN,
    );
  }

  /** 字符串列在正则之外再做日历、地址或精度检查。 */
  protected static checkedString(
    check: (value: string) => boolean,
    pattern: RegExp | undefined,
  ): StringValidator {
    const validator = pattern ? rule.string().match(pattern) : rule.string();
    return validator.refine(check, () => i18n.t('invalid_column_value'));
  }

  protected static formattedStringValidator(column: Column): Validator | undefined {
    switch (column.columnType) {
      case 'PgDateString':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isIsoDate(value),
          DATE_PATTERN,
        );
      case 'MySqlDateString':
      case 'SingleStoreDateString':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isMysqlDate(value),
          DATE_PATTERN,
        );
      case 'PgTimestampString':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isIsoDate(value.slice(0, 10)),
          TIMESTAMP_PATTERN,
        );
      case 'MySqlDateTimeString':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isMysqlDateTime(value),
          MYSQL_TIMESTAMP_PATTERN,
        );
      case 'SingleStoreDateTimeString':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isMysqlDate(value.slice(0, 10)),
          TIMESTAMP_PATTERN,
        );
      case 'MySqlTimestampString':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isMysqlTimestamp(value),
          MYSQL_TIMESTAMP_PATTERN,
        );
      case 'SingleStoreTimestampString':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isSingleStoreTimestamp(value),
          TIMESTAMP_PATTERN,
        );
      case 'PgTime':
        return rule
          .string()
          .match(
            DrizzleSchema.columnFlag(column, 'withTimezone') === true
              ? PG_TIME_TZ_PATTERN
              : PG_TIME_PATTERN,
          );
      case 'MySqlTime':
      case 'SingleStoreTime':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isMysqlTime(value),
          MYSQL_TIME_PATTERN,
        );
      case 'PgInterval':
        return rule.string().match(INTERVAL_PATTERN);
      case 'PgInet':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isInet(value),
          undefined,
        );
      case 'PgCidr':
        return DrizzleSchema.checkedString(
          (value) => DrizzleSchema.isCidr(value),
          undefined,
        );
      case 'PgMacaddr':
        return rule.string().match(MACADDR_PATTERN);
      case 'PgMacaddr8':
        return rule.string().match(MACADDR8_PATTERN);
      case 'PgBinaryVector': {
        const dimensions = DrizzleSchema.vectorDimensions(column);
        const pattern =
          dimensions === undefined ? /^[01]+$/ : new RegExp(`^[01]{${dimensions}}$`);
        return rule.string().match(pattern);
      }
      case 'PgSparseVector':
        return DrizzleSchema.checkedString(
          (value) =>
            DrizzleSchema.isSparseVector(value, DrizzleSchema.vectorDimensions(column)),
          undefined,
        );
      default:
        return undefined;
    }
  }

  protected static isUnsigned(column: Column): boolean {
    return DrizzleSchema.columnFlag(column, 'unsigned') === true;
  }

  protected static numericMeta(
    column: Column,
    key: 'precision' | 'scale',
  ): number | undefined {
    const value = DrizzleSchema.columnFlag(column, key);
    if (typeof value === 'number') return value;
    // MySQL / SingleStore 省略 precision / scale 时等于 DECIMAL(10, 0)
    if (!MYSQL_DECIMAL_COLUMN_TYPES.has(column.columnType)) return undefined;
    return key === 'precision' ? 10 : 0;
  }

  protected static isFloat32Column(column: Column): boolean {
    if (column.columnType === 'PgReal' || column.columnType === 'SingleStoreFloat') {
      return true;
    }
    if (column.columnType !== 'MySqlFloat') return false;
    // FLOAT(M, D) 仍是单精度；仅 FLOAT(p) 且 p>=25 时 MySQL 改用 DOUBLE
    if (DrizzleSchema.numericMeta(column, 'scale') !== undefined) return true;
    const precision = DrizzleSchema.columnFlag(column, 'precision');
    return !(typeof precision === 'number' && precision >= 25);
  }

  protected static columnFlag(column: Column, key: string): unknown {
    if (key in column) {
      return (column as Column & Record<string, unknown>)[key];
    }
    const config = (column as unknown as { config?: unknown }).config;
    if (!config || typeof config !== 'object') {
      return undefined;
    }
    return key in config ? (config as Record<string, unknown>)[key] : undefined;
  }

  protected static isIsoDate(value: string): boolean {
    if (!DATE_PATTERN.test(value)) return false;
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(5, 7));
    const day = Number(value.slice(8, 10));
    // PostgreSQL 没有 year 0；Date.UTC 会把 0–99 映射到 1900–1999，必须用 setUTCFullYear
    if (year < 1) return false;
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  protected static isMysqlDate(value: string): boolean {
    return DrizzleSchema.isIsoDate(value) && Number(value.slice(0, 4)) >= 1000;
  }

  protected static isMysqlDateTime(value: string): boolean {
    if (!DrizzleSchema.isMysqlDate(value.slice(0, 10))) return false;
    const parsed = DrizzleSchema.parseTimestamp(value);
    if (!parsed) return false;
    return DrizzleSchema.isMysqlOffset(parsed.zone);
  }

  protected static isMysqlOffset(zone: string | undefined): boolean {
    if (zone === undefined) return true;
    const matched = /^([+-])(\d{2}):(\d{2})$/.exec(zone);
    if (!matched) return false;
    const sign = matched[1] === '-' ? -1 : 1;
    const hours = Number(matched[2]);
    const minutes = Number(matched[3]);
    const total = hours * 60 + minutes;
    // MySQL 源码允许 ±14:00；SQL 标准禁止 -00:00
    if (sign < 0 && total === 0) return false;
    return total <= 14 * 60;
  }

  protected static isYear(value: number): boolean {
    return value === 0 || (value >= 1901 && value <= 2155);
  }

  protected static isMysqlTime(value: string): boolean {
    const matched = MYSQL_TIME_CAPTURE.exec(value);
    if (!matched) return false;
    const hours = Number(matched[2]);
    if (hours > 838) return false;
    if (hours < 838) return true;
    const minutes = Number(matched[3]);
    const seconds = Number(matched[4]);
    if (minutes < 59 || seconds < 59) return true;
    const fraction = matched[5] ?? '';
    return fraction === '' || /^0+$/.test(fraction);
  }

  protected static isMysqlTimestamp(value: string): boolean {
    if (!DrizzleSchema.isIsoDate(value.slice(0, 10))) return false;
    const parsed = DrizzleSchema.parseTimestamp(value);
    if (!parsed) return false;
    if (!DrizzleSchema.isMysqlOffset(parsed.zone)) return false;
    if (parsed.offsetMinutes === undefined) {
      // 无时区时按会话时区解释，只能排除任何时区都不可能落入的年份
      return parsed.year >= 1970 && parsed.year <= 2038;
    }
    return (
      parsed.unixUs >= MYSQL_TIMESTAMP_MIN_US && parsed.unixUs <= MYSQL_TIMESTAMP_MAX_US
    );
  }

  protected static isSingleStoreTimestamp(value: string): boolean {
    if (!DrizzleSchema.isIsoDate(value.slice(0, 10))) return false;
    const parsed = DrizzleSchema.parseTimestamp(value);
    if (!parsed) return false;
    // SingleStore 写入时忽略 offset，按 UTC 解释字面时间
    const unixUs =
      Date.UTC(
        parsed.year,
        parsed.month - 1,
        parsed.day,
        parsed.hour,
        parsed.minute,
        parsed.second,
      ) *
        1000 +
      parsed.micro;
    return unixUs >= MYSQL_TIMESTAMP_MIN_US && unixUs <= SS_TIMESTAMP_MAX_US;
  }

  protected static parseTimestamp(value: string): ParsedTimestamp | undefined {
    const matched = TIMESTAMP_CAPTURE.exec(value);
    if (!matched) return undefined;
    const year = Number(matched[1]);
    const month = Number(matched[2]);
    const day = Number(matched[3]);
    const hour = Number(matched[4]);
    const minute = Number(matched[5]);
    const second = matched[6] === undefined ? 0 : Number(matched[6]);
    const micro = Number((matched[7] ?? '').padEnd(6, '0'));
    const zone = matched[8];
    let offsetMinutes: number | undefined;
    if (zone === 'Z') {
      offsetMinutes = 0;
    } else if (zone !== undefined) {
      const sign = zone.startsWith('-') ? -1 : 1;
      const digits = zone.slice(1).replace(':', '');
      const offsetHour = Number(digits.slice(0, 2));
      const offsetMinute = digits.length > 2 ? Number(digits.slice(2)) : 0;
      offsetMinutes = sign * (offsetHour * 60 + offsetMinute);
    }
    const utcMs = Date.UTC(year, month - 1, day, hour, minute, second);
    const unixUs = utcMs * 1000 + micro - (offsetMinutes ?? 0) * 60 * 1_000_000;
    return {
      year,
      month,
      day,
      hour,
      minute,
      second,
      micro,
      zone,
      offsetMinutes,
      unixUs,
    };
  }

  protected static isInet(value: string): boolean {
    const slash = value.indexOf('/');
    const address = slash === -1 ? value : value.slice(0, slash);
    const prefix = slash === -1 ? undefined : value.slice(slash + 1);
    const version = isIPv4(address) ? 4 : isIPv6(address) ? 6 : 0;
    if (version === 0) return false;
    if (prefix === undefined) return true;
    if (!/^\d{1,3}$/.test(prefix)) return false;
    const bits = Number(prefix);
    return bits >= 0 && bits <= (version === 4 ? 32 : 128);
  }

  protected static isCidr(value: string): boolean {
    // cidr 可以省略掩码；完整地址按 /32 或 /128 处理
    if (!DrizzleSchema.isInet(value)) return false;
    const slash = value.indexOf('/');
    const address = slash === -1 ? value : value.slice(0, slash);
    const version = isIPv4(address) ? 4 : 6;
    const prefix =
      slash === -1 ? (version === 4 ? 32 : 128) : Number(value.slice(slash + 1));
    return DrizzleSchema.cidrHostBitsClear(address, prefix);
  }

  protected static cidrHostBitsClear(address: string, prefix: number): boolean {
    const bytes = DrizzleSchema.addressBytes(address);
    if (!bytes) return false;
    for (let bit = prefix; bit < bytes.length * 8; bit++) {
      const current = bytes[bit >> 3]!;
      if ((current & (0x80 >> (bit & 7))) !== 0) return false;
    }
    return true;
  }

  /** 地址合法性由 Node 内置保证；`ipaddr.js` 只负责拆字节。 */
  protected static addressBytes(address: string): Uint8Array | undefined {
    if (!isIPv4(address) && !isIPv6(address)) return undefined;
    return Uint8Array.from(parseAddress(address).toByteArray());
  }

  protected static isSparseVector(
    value: string,
    dimensions: number | undefined,
  ): boolean {
    const matched = /^\{(.*)\}\/(\d+)$/.exec(value);
    if (!matched) return false;
    const size = Number(matched[2]);
    if (dimensions !== undefined && size !== dimensions) return false;
    const body = matched[1]!;
    if (body === '') return true;
    const seen = new Set<number>();
    for (const item of body.split(',')) {
      const pair = /^(\d+):([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)$/.exec(item);
      if (!pair) return false;
      const index = Number(pair[1]);
      if (index < 1 || index > size || seen.has(index)) return false;
      seen.add(index);
    }
    return true;
  }

  protected static numericStringFits(
    value: string,
    precision: number | undefined,
    scale: number | undefined,
    unsigned: boolean,
    allowNaN = false,
  ): boolean {
    if (value === 'NaN') return allowNaN;
    if (!NUMERIC_STRING_PATTERN.test(value)) return false;
    if (unsigned && value.startsWith('-')) return false;
    if (precision === undefined && scale === undefined) return true;
    const digits = DrizzleSchema.numericDigits(value)!;
    const effectiveScale = scale ?? 0;
    if (digits.fraction > effectiveScale) {
      return false;
    }
    if (precision !== undefined) {
      const integerLimit = precision - (scale ?? 0);
      if (digits.integer > integerLimit) return false;
    }
    return true;
  }

  /**
   * 统计十进制整数位与小数位。前导零不计入整数位，尾随零不计入小数位。
   */
  protected static numericDigits(
    value: string,
  ): { integer: number; fraction: number } | undefined {
    const matched = /^[+-]?(\d+\.?\d*|\.\d+)(?:[eE]([+-]?\d+))?$/.exec(value);
    if (!matched) return undefined;
    const raw = matched[1]!;
    const exponent = matched[2] === undefined ? 0 : Number(matched[2]);
    const [whole = '', frac = ''] = raw.split('.');
    const allDigits = `${whole}${frac}`;
    // 必须先按原始整数位定位小数点，再去掉前导零并回退；反过来会把 0.5 算成整数
    const leadingZeros = /^0*/.exec(allDigits)![0].length;
    const digits = allDigits.slice(leadingZeros);
    if (digits === '') return { integer: 1, fraction: 0 };
    const point = whole.length + exponent - leadingZeros;
    if (point <= 0) {
      return {
        integer: 1,
        fraction: -point + digits.replace(/0+$/, '').length,
      };
    }
    if (point >= digits.length) {
      return { integer: point, fraction: 0 };
    }
    return {
      integer: point,
      fraction: digits.slice(point).replace(/0+$/, '').length,
    };
  }
}
