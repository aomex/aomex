import {
  rule,
  type DateValidator,
  type IntValidator,
  type NumberValidator,
  type Validator,
} from '@aomex/common';
import {
  AnyOfField,
  ArrayField,
  MongooseField,
  MapField,
  ObjectField,
  TupleField,
  type FieldConfig,
} from '../field/field';
import '../validators';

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
    return stringValidator(config);
  }
  if (field.kind === 'number') {
    return numberValidator(rule.number(), config);
  }
  if (field.kind === 'int') {
    return applyInt32Range(numberValidator(rule.int(), config));
  }
  if (field.kind === 'boolean') {
    return rule.boolean();
  }
  if (field.kind === 'date') {
    return dateValidator(config);
  }
  if (field.kind === 'buffer') {
    return rule.buffer();
  }
  if (field.kind === 'bigint') {
    return bigintValidator();
  }
  if (field.kind === 'decimal128') {
    return rule.mongoDecimal128();
  }
  if (field.kind === 'objectId') {
    return rule.mongoObjectId();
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
    const tuple = rule.tuple(items as [Validator, ...Validator[]]);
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
    return rule.anyOf(members as [Validator, Validator, ...Validator[]]);
  }
  return rule.string();
};

const baseOutputValidator = (field: MongooseField): Validator<any> => {
  const config = field.read();
  if (field.kind === 'string') {
    return stringValidator(config);
  }
  if (field.kind === 'number' || field.kind === 'int') {
    const numbered = numberValidator(
      field.kind === 'int' ? rule.int() : rule.number(),
      config,
    );
    return field.kind === 'int' ? applyInt32Range(numbered) : numbered;
  }
  if (field.kind === 'boolean') {
    return rule.boolean();
  }
  if (field.kind === 'date') {
    return dateValidator(config);
  }
  if (field.kind === 'buffer') {
    return rule.buffer();
  }
  if (field.kind === 'bigint') {
    return bigintValidator();
  }
  if (field.kind === 'decimal128') {
    return rule.decimal();
  }
  if (field.kind === 'objectId') {
    return rule.mongoObjectId();
  }
  if (field.kind === 'uuid') {
    return rule.uuid();
  }
  if (field.kind === 'literal') {
    return rule.literal(config.literal as never);
  }
  if (field instanceof ArrayField) {
    return rule.array(fieldToOutputValidator(config.item!));
  }
  if (field instanceof TupleField) {
    const items = (config.items ?? []).map((item) => fieldToOutputValidator(item));
    const tuple = rule.tuple(items as [Validator, ...Validator[]]);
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
    return rule.anyOf(members as [Validator, Validator, ...Validator[]]);
  }
  return rule.string();
};

const stringValidator = (config: FieldConfig): Validator<any> => {
  if (config.enumValues) {
    let next: Validator<any> = rule.enum([...config.enumValues] as [string, ...string[]]);
    if (config.minLength !== undefined || config.maxLength !== undefined) {
      const min = config.minLength;
      const max = config.maxLength;
      next = next.refine(
        (value) =>
          typeof value === 'string' &&
          (min === undefined || value.length >= min) &&
          (max === undefined || value.length <= max),
      );
    }
    if (config.match) {
      const pattern = config.match;
      next = next.refine((value) => typeof value === 'string' && pattern.test(value));
    }
    return next;
  }
  let next =
    config.shape === 'email'
      ? rule.email()
      : config.shape === 'url'
        ? rule.url()
        : config.shape === 'ulid'
          ? rule.ulid()
          : config.shape === 'ip'
            ? rule.ip(config.ipVersion ?? 'v4')
            : config.shape === 'hash'
              ? rule.hash(config.hashAlgorithm ?? 'sha256')
              : rule.string();
  if (config.minLength !== undefined || config.maxLength !== undefined) {
    next = next.length({
      min: config.minLength,
      max: config.maxLength,
    });
  }
  if (config.match) {
    next = next.match(config.match);
  }
  return next;
};

const numberValidator = (
  validator: NumberValidator | IntValidator,
  config: FieldConfig,
): Validator<any> => {
  if (config.enumValues) {
    const ranges = (config.enumValues as readonly number[]).filter(
      (value) =>
        (typeof config.min !== 'number' || value >= config.min) &&
        (typeof config.max !== 'number' || value <= config.max),
    );
    return rule.enum([...ranges]);
  }
  let next: NumberValidator | IntValidator = validator;
  if (typeof config.min === 'number') {
    next = next.min(config.min);
  }
  if (typeof config.max === 'number') {
    next = next.max(config.max);
  }
  return next;
};

const dateValidator = (config: FieldConfig): Validator<any> => {
  let next: DateValidator = rule.date();
  if (config.min instanceof Date) {
    const min = config.min;
    next = next.min(() => min);
  }
  if (config.max instanceof Date) {
    const max = config.max;
    next = next.max(() => max);
  }
  return next;
};

/** 枚举会换掉底层校验器，Int32 范围放在最后用 refine 保住。 */
const applyInt32Range = (validator: Validator<any>): Validator<any> =>
  validator.refine(
    (value) =>
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= INT32_MIN &&
      value <= INT32_MAX,
  );

const bigintValidator = (): Validator<any> => rule.bigint().min(INT64_MIN).max(INT64_MAX);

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
  properties: Record<string, Validator>,
): Record<string, Validator> => {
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
