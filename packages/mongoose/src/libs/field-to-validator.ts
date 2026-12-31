import { Buffer } from 'node:buffer';
import { rule, type StringValidator, type Validator } from '@aomex/common';
import {
  AnyOfField,
  ArrayField,
  MongooseField,
  MapField,
  ObjectField,
  TupleField,
  type FieldConfig,
} from '../field/field';
import { mongo } from 'mongoose';
import { MongoDecimal128Validator, MongoObjectIdValidator } from '../validators';

/** MongoDB Int32 可存储范围。 */
const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;
/** MongoDB Long / mongoose BigInt 可存储范围。 */
const INT64_MIN = -9223372036854775808n;
const INT64_MAX = 9223372036854775807n;

type FlaggedValidator = Validator<any> & {
  optional: () => Validator<any>;
  nullable: () => Validator<any>;
  default: (value: unknown) => Validator<any>;
};

/** 按字段生成写入校验器，供 `mongooseInput` 使用。 */
export const fieldToInputValidator = (field: MongooseField): Validator<any> => {
  const validator = applyInputFlags(baseInputValidator(field), field);
  return validator;
};

/** 按字段生成读出校验器，供 `mongooseOutput` 使用。读出类型与 `toMongooseOutput` 对齐。 */
export const fieldToOutputValidator = (field: MongooseField): Validator<any> => {
  return applyOutputFlags(baseOutputValidator(field), field);
};

const applyInputFlags = (
  validator: Validator<any>,
  field: MongooseField,
): Validator<any> => {
  const config = field.read();
  let next = validator;
  if (config.nullable) {
    next = (next as FlaggedValidator).nullable();
  }
  // 可空、可选、带默认值的键都可以省略；校验结果不填默认值
  if (!config.required || config.nullable || config.hasDefault) {
    next = (next as FlaggedValidator).optional();
  }
  return next;
};

const applyOutputFlags = (
  validator: Validator<any>,
  field: MongooseField,
): Validator<any> => {
  const config = field.read();
  let next = validator;
  if (config.nullable) {
    next = (next as FlaggedValidator).nullable();
  }
  if (!config.required && !config.hasDefault) {
    next = (next as FlaggedValidator).optional();
  }
  return next;
};

const baseInputValidator = (field: MongooseField): Validator<any> => {
  const config = field.read();
  if (field.kind === 'string') {
    return stringInputValidator(config);
  }
  if (field.kind === 'number') {
    return numberInputValidator(rule.number(), config);
  }
  if (field.kind === 'int') {
    return applyInt32Range(numberInputValidator(rule.int(), config));
  }
  if (field.kind === 'boolean') {
    return rule.boolean();
  }
  if (field.kind === 'date') {
    return dateInputValidator(config);
  }
  if (field.kind === 'buffer') {
    return rule.buffer();
  }
  if (field.kind === 'bigint') {
    return bigintValidator();
  }
  if (field.kind === 'decimal128') {
    return new MongoDecimal128Validator();
  }
  if (field.kind === 'objectId') {
    return new MongoObjectIdValidator();
  }
  if (field.kind === 'uuid') {
    return rule.uuid();
  }
  if (field.kind === 'literal') {
    return rule.literal(config.literal as never);
  }
  if (field instanceof ArrayField) {
    return rule.array(fieldToInputValidator(config.item!));
  }
  if (field instanceof TupleField) {
    const items = (config.items ?? []).map((item) => fieldToInputValidator(item));
    const tuple = rule.tuple(items as [Validator<any>, ...Validator<any>[]]);
    return config.rest ? tuple.rest(fieldToInputValidator(config.rest)) : tuple;
  }
  if (field instanceof ObjectField) {
    return objectInputValidator(field);
  }
  if (field instanceof MapField) {
    return rule.record(fieldToInputValidator(config.mapValue!));
  }
  if (field instanceof AnyOfField) {
    const members = (config.members ?? []).map((item) => fieldToInputValidator(item));
    return rule.anyOf(members as [Validator<any>, Validator<any>, ...Validator<any>[]]);
  }
  return rule.string();
};

const baseOutputValidator = (field: MongooseField): Validator<any> => {
  const config = field.read();
  if (field.kind === 'string') {
    return stringInputValidator(config);
  }
  if (field.kind === 'number' || field.kind === 'int') {
    const numbered = numberInputValidator(
      field.kind === 'int' ? rule.int() : rule.number(),
      config,
    );
    return field.kind === 'int' ? applyInt32Range(numbered) : numbered;
  }
  if (field.kind === 'boolean') {
    return rule.boolean();
  }
  if (field.kind === 'date') {
    return dateInputValidator(config);
  }
  if (field.kind === 'buffer') {
    return bufferOutputValidator();
  }
  if (field.kind === 'bigint') {
    return bigintOutputValidator();
  }
  if (field.kind === 'decimal128') {
    return decimal128OutputValidator();
  }
  if (field.kind === 'objectId' || field.kind === 'uuid') {
    return rule.string();
  }
  if (field.kind === 'literal') {
    return rule.literal(config.literal as never);
  }
  if (field instanceof ArrayField) {
    return rule.array(fieldToOutputValidator(config.item!));
  }
  if (field instanceof TupleField) {
    const items = (config.items ?? []).map((item) => fieldToOutputValidator(item));
    const tuple = rule.tuple(items as [Validator<any>, ...Validator<any>[]]);
    return config.rest ? tuple.rest(fieldToOutputValidator(config.rest)) : tuple;
  }
  if (field instanceof ObjectField) {
    return objectOutputValidator(field);
  }
  if (field instanceof MapField) {
    return rule.record(fieldToOutputValidator(config.mapValue!));
  }
  if (field instanceof AnyOfField) {
    const members = (config.members ?? []).map((item) => fieldToOutputValidator(item));
    return rule.anyOf(members as [Validator<any>, Validator<any>, ...Validator<any>[]]);
  }
  return rule.string();
};

type RefinableValidator = Validator & {
  refine: (check: (value: unknown) => boolean) => Validator<any>;
  min?: (value: number) => Validator<any>;
  max?: (value: number) => Validator<any>;
  length?: (range: { min?: number; max?: number }) => Validator<any>;
  match?: (pattern: RegExp) => Validator<any>;
};

const stringInputValidator = (config: FieldConfig): Validator<any> => {
  let next: Validator;
  if (config.enumValues) {
    next = rule.enum([...config.enumValues] as [string, ...string[]]);
  } else if (config.shape === 'email') {
    next = rule.email();
  } else if (config.shape === 'url') {
    next = rule.url();
  } else if (config.shape === 'ulid') {
    next = rule.ulid();
  } else if (config.shape === 'ip') {
    next = rule.ip(config.ipVersion ?? 'v4');
  } else if (config.shape === 'hash') {
    next = rule.hash(config.hashAlgorithm ?? 'sha256');
  } else {
    next = rule.string();
  }
  const ranged = next as RefinableValidator;
  if (config.minLength !== undefined || config.maxLength !== undefined) {
    if (typeof ranged.length === 'function') {
      next = ranged.length({
        min: config.minLength,
        max: config.maxLength,
      });
    } else {
      const min = config.minLength;
      const max = config.maxLength;
      next = ranged.refine(
        (value) =>
          typeof value === 'string' &&
          (min === undefined || value.length >= min) &&
          (max === undefined || value.length <= max),
      );
    }
  }
  if (config.match) {
    const pattern = config.match;
    const matched = next as RefinableValidator;
    next =
      typeof matched.match === 'function'
        ? matched.match(pattern)
        : matched.refine((value) => typeof value === 'string' && pattern.test(value));
  }
  return next;
};

const numberInputValidator = (
  validator: Validator<any>,
  config: FieldConfig,
): Validator<any> => {
  let next = validator;
  if (config.enumValues) {
    next = rule.enum([...config.enumValues] as [number, ...number[]]);
  }
  if (typeof config.min === 'number') {
    const min = config.min;
    const numbered = next as RefinableValidator;
    next =
      typeof numbered.min === 'function'
        ? numbered.min(min)
        : numbered.refine((value) => typeof value === 'number' && value >= min);
  }
  if (typeof config.max === 'number') {
    const max = config.max;
    const numbered = next as RefinableValidator;
    next =
      typeof numbered.max === 'function'
        ? numbered.max(max)
        : numbered.refine((value) => typeof value === 'number' && value <= max);
  }
  return next;
};

const dateInputValidator = (config: FieldConfig): Validator<any> => {
  let next: Validator<any> = rule.date();
  if (config.min instanceof Date) {
    const min = config.min;
    next = (next as Validator & { min: (fresh: () => Date) => Validator }).min(() => min);
  }
  if (config.max instanceof Date) {
    const max = config.max;
    next = (next as Validator & { max: (fresh: () => Date) => Validator }).max(() => max);
  }
  return next;
};

/** 枚举会换掉底层校验器，Int32 范围放在最后用 refine 保住。 */
const applyInt32Range = (validator: Validator<any>): Validator<any> =>
  (validator as RefinableValidator).refine(
    (value) =>
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= INT32_MIN &&
      value <= INT32_MAX,
  );

const bigintValidator = (): Validator<any> => rule.bigint().min(INT64_MIN).max(INT64_MAX);

const isInt64String = (value: string): boolean => {
  if (!/^-?(0|[1-9]\d*)$/.test(value)) return false;
  const parsed = BigInt(value);
  return parsed >= INT64_MIN && parsed <= INT64_MAX;
};

/** 读出侧 bigint 已收成字符串，只接受 `toMongooseOutput` 后的 int64 十进制字符串。 */
const bigintOutputValidator = (): Validator<any> =>
  (rule.string() as StringValidator).refine((value) => isInt64String(value));

const isCanonicalBase64 = (value: string): boolean =>
  Buffer.from(value, 'base64').toString('base64') === value;

/** 读出侧 Buffer 已收成标准 Base64，空 Buffer 对应空字符串。 */
const bufferOutputValidator = (): Validator<any> =>
  rule
    .string()
    .allowEmptyString()
    .refine((value) => isCanonicalBase64(value));

const isDecimal128String = (value: string): boolean => {
  try {
    mongo.Decimal128.fromString(value);
    return true;
  } catch {
    return false;
  }
};

/** 读出侧 Decimal128 已收成字符串，只接受 `toMongooseOutput` 后的十进制字符串。 */
const decimal128OutputValidator = (): Validator<any> =>
  (rule.string() as StringValidator).refine((value) => isDecimal128String(value));

const objectInputValidator = (field: ObjectField): Validator<any> => {
  const config = field.read();
  const properties = Object.fromEntries(
    Object.entries(config.properties ?? {}).map(([key, item]) => [
      key,
      fieldToInputValidator(item),
    ]),
  );
  let next = rule.object(properties);
  if (config.additional) {
    next = next.additional({ value: fieldToInputValidator(config.additional) });
  }
  return next;
};

const remapRouteIdProperties = (
  properties: Record<string, Validator<any>>,
): Record<string, Validator<any>> => {
  if ('id' in properties || !('_id' in properties)) {
    return properties;
  }
  const next = { ...properties };
  next['id'] = next['_id']!;
  delete next['_id'];
  return next;
};

const objectOutputValidator = (field: ObjectField): Validator<any> => {
  const config = field.read();
  const properties = remapRouteIdProperties(
    Object.fromEntries(
      Object.entries(config.properties ?? {}).map(([key, item]) => [
        key,
        fieldToOutputValidator(item),
      ]),
    ),
  );
  let next = rule.object(properties);
  if (config.additional) {
    next = next.additional({ value: fieldToOutputValidator(config.additional) });
  }
  return next;
};
