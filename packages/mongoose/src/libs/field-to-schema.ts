import { mongo, Schema, SchemaTypes } from 'mongoose';
import { i18n } from '../i18n';
import {
  ArrayField,
  type AnyField,
  MapField,
  ObjectField,
  TupleField,
  type FieldConfig,
} from '../field/field';

const nestedSchemaDefinitions = new WeakMap<Schema, Record<string, SchemaField>>();

export type SchemaField = {
  type?: unknown;
  required?: unknown;
  default?: unknown;
  enum?: unknown;
  min?: unknown;
  max?: unknown;
  minlength?: unknown;
  maxlength?: unknown;
  match?: unknown;
  of?: unknown;
};

/** 把字段链映射成 mongoose Schema 定义。 */
export const fieldToSchema = (field: AnyField): SchemaField => {
  const config = field.read();
  const defaultValue =
    config.defaultValue !== undefined
      ? config.defaultValue
      : config.nullable
        ? null
        : undefined;
  const schema: SchemaField = {
    required: defaultValue === undefined && isRuntimeRequired(field),
    ...(defaultValue !== undefined ? { default: defaultValue } : {}),
  };

  if (field.kind === 'string') {
    schema.type = SchemaTypes.String;
    applyStringOptions(schema, config);
  } else if (field.kind === 'number') {
    schema.type = SchemaTypes.Number;
    applyNumberOptions(schema, config);
  } else if (field.kind === 'int') {
    schema.type = SchemaTypes.Int32;
  } else if (field.kind === 'boolean') {
    schema.type = SchemaTypes.Boolean;
  } else if (field.kind === 'date') {
    schema.type = SchemaTypes.Date;
    if (config.min !== undefined) schema.min = config.min;
    if (config.max !== undefined) schema.max = config.max;
  } else if (field.kind === 'buffer') {
    schema.type = SchemaTypes.Buffer;
  } else if (field.kind === 'bigint') {
    schema.type = SchemaTypes.BigInt;
  } else if (field.kind === 'decimal128') {
    schema.type = SchemaTypes.Decimal128;
  } else if (field.kind === 'objectId') {
    schema.type = SchemaTypes.ObjectId;
  } else if (field.kind === 'uuid') {
    schema.type = SchemaTypes.UUID;
  } else if (field.kind === 'literal') {
    applyLiteralSchema(schema, config.literal);
  } else if (field instanceof ArrayField) {
    schema.type = [fieldToSchema(config.item!)];
  } else if (field instanceof TupleField) {
    schema.type = [tupleItemSchema(field)];
  } else if (field instanceof ObjectField) {
    schema.type = objectSchema(field);
  } else if (field instanceof MapField) {
    schema.type = SchemaTypes.Map;
    schema.of = fieldToSchema(config.mapValue!);
  } else if (field.kind === 'anyOf') {
    schema.type = SchemaTypes.Union;
    schema.of = (config.members ?? []).map((member) => fieldToSchema(member));
  } else {
    throw new Error(i18n.t('mongoose.unsupported_field', { field: field.kind }));
  }

  return schema;
};

const isRuntimeRequired = (field: AnyField): boolean => {
  const config = field.read();
  if (!config.required || config.nullable || config.hasDefault) {
    return false;
  }
  // Mixed / Union 的 required 把 `null` 当成空值，含 `null` 的字段不能在 Schema 上标必填。
  if (field.kind === 'literal' && config.literal === null) {
    return false;
  }
  if (field.kind === 'anyOf') {
    return (config.members ?? []).every((member) => isRuntimeRequired(member));
  }
  return true;
};

const applyStringOptions = (schema: SchemaField, config: FieldConfig) => {
  if (config.enumValues) {
    schema.enum = [...config.enumValues];
  }
  if (config.minLength !== undefined) {
    schema.minlength = config.minLength;
  }
  if (config.maxLength !== undefined) {
    schema.maxlength = config.maxLength;
  }
  if (config.match) {
    schema.match = config.match;
  }
};

const applyNumberOptions = (schema: SchemaField, config: FieldConfig) => {
  if (config.enumValues) {
    schema.enum = [...config.enumValues];
  }
  if (config.min !== undefined) {
    schema.min = config.min;
  }
  if (config.max !== undefined) {
    schema.max = config.max;
  }
};

const schemaTypeForLiteral = (value: unknown) => {
  if (typeof value === 'string') return SchemaTypes.String;
  if (typeof value === 'number') return SchemaTypes.Number;
  if (typeof value === 'boolean') return SchemaTypes.Boolean;
  return SchemaTypes.Mixed;
};

/** 字面量只映射存储类型；Boolean / Mixed 没有可用 enum，取值交给 input。 */
const applyLiteralSchema = (schema: SchemaField, literal: unknown) => {
  schema.type = schemaTypeForLiteral(literal);
  if (typeof literal === 'string' || typeof literal === 'number') {
    schema.enum = [literal];
  }
};

const objectSchema = (field: ObjectField) => {
  const config = field.read();
  const properties = config.properties ?? {};
  const definition = Object.fromEntries(
    Object.entries(properties).map(([key, value]) => [key, fieldToSchema(value)]),
  ) as Record<string, SchemaField>;
  return createNestedSchema(definition, config.additional === undefined);
};

const createNestedSchema = (definition: Record<string, SchemaField>, strict: boolean) => {
  const schema = new Schema(definition, {
    _id: false,
    timestamps: false,
    versionKey: false,
    minimize: false,
    strict,
  });
  nestedSchemaDefinitions.set(schema, definition);
  return schema;
};

/** mongoose Array 只有一种元素类型；各项 Schema 不完全相同时落到 Mixed。 */
const tupleItemSchema = (field: TupleField) => {
  const config = field.read();
  const items = [...(config.items ?? [])];
  if (config.rest) {
    items.push(config.rest);
  }
  if (items.length === 0) {
    return { type: SchemaTypes.Mixed };
  }
  const fields = items.map((item) => fieldToSchema(item) as SchemaField);
  const first = fields[0]!;
  return fields.every((item) => sameSchemaField(item, first))
    ? first
    : { type: SchemaTypes.Mixed };
};

const sameSchemaField = (left: SchemaField, right: SchemaField): boolean => {
  if (!sameSchemaType(left.type, right.type)) return false;
  if (Boolean(left.required) !== Boolean(right.required)) return false;
  if (!sameSchemaConstraint(left.default, right.default)) return false;
  return sameSchemaConstraints(left, right);
};

const sameSchemaConstraints = (left: SchemaField, right: SchemaField): boolean => {
  if (!sameSchemaConstraint(left.enum, right.enum)) return false;
  if (!sameSchemaConstraint(left.min, right.min)) return false;
  if (!sameSchemaConstraint(left.max, right.max)) return false;
  if (!sameSchemaConstraint(left.minlength, right.minlength)) return false;
  if (!sameSchemaConstraint(left.maxlength, right.maxlength)) return false;
  if (!sameSchemaConstraint(left.match, right.match)) return false;
  if (left.of !== undefined || right.of !== undefined) {
    return sameSchemaOf(left.of, right.of);
  }
  return true;
};

const sameSchemaConstraint = (left: unknown, right: unknown): boolean => {
  if (Object.is(left, right)) return true;
  if (left instanceof Date && right instanceof Date) {
    return left.getTime() === right.getTime();
  }
  if (left instanceof RegExp && right instanceof RegExp) {
    return left.source === right.source && left.flags === right.flags;
  }
  if (left instanceof mongo.Decimal128 && right instanceof mongo.Decimal128) {
    return left.toString() === right.toString();
  }
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((item, index) => sameSchemaConstraint(item, right[index]))
    );
  }
  if (left && right && typeof left === 'object' && typeof right === 'object') {
    const leftKeys = Object.keys(left).sort();
    const rightKeys = Object.keys(right).sort();
    if (leftKeys.length !== rightKeys.length) return false;
    return leftKeys.every(
      (key, index) =>
        key === rightKeys[index] &&
        sameSchemaConstraint(
          (left as Record<string, unknown>)[key],
          (right as Record<string, unknown>)[key],
        ),
    );
  }
  return false;
};

const sameSchemaOf = (left: unknown, right: unknown): boolean => {
  if (left === right) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((item, index) =>
        sameSchemaField(item as SchemaField, right[index] as SchemaField),
      )
    );
  }
  if (left && right && typeof left === 'object' && typeof right === 'object') {
    return sameSchemaField(left as SchemaField, right as SchemaField);
  }
  return false;
};

const sameNestedDefinition = (
  left: Record<string, SchemaField> | undefined,
  right: Record<string, SchemaField> | undefined,
): boolean => {
  if (!left || !right) return false;
  const leftKeys = Object.keys(left).sort();
  const rightKeys = Object.keys(right).sort();
  if (leftKeys.length !== rightKeys.length) return false;
  return leftKeys.every(
    (key, index) => key === rightKeys[index] && sameSchemaField(left[key]!, right[key]!),
  );
};

const isSchemaFieldLike = (value: unknown): value is SchemaField =>
  Boolean(value) &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  !(value instanceof Schema) &&
  'type' in (value as object);

const sameSchemaType = (left: unknown, right: unknown): boolean => {
  if (isSchemaFieldLike(left) && isSchemaFieldLike(right)) {
    return sameSchemaField(left, right);
  }
  if (left === right) {
    return true;
  }
  if (left instanceof Schema && right instanceof Schema) {
    if ((left.get('strict') === false) !== (right.get('strict') === false)) {
      return false;
    }
    return sameNestedDefinition(
      nestedSchemaDefinitions.get(left),
      nestedSchemaDefinitions.get(right),
    );
  }
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((item, index) => sameSchemaType(item, right[index]))
    );
  }
  return false;
};
