import protobuf from 'protobufjs';
import path from 'node:path';
import { isPresenceOptional } from '../lib/field-presence';
import type { ProtobufTarget } from './options';

/** 识别标量 type 名（与 protobuf 描述符一致） */
const SCALAR_TYPES = new Set([
  'double',
  'float',
  'int32',
  'uint32',
  'sint32',
  'fixed32',
  'sfixed32',
  'int64',
  'uint64',
  'sint64',
  'fixed64',
  'sfixed64',
  'bool',
  'string',
  'bytes',
]);

const INT32_LIKE = new Set(['int32', 'uint32', 'sint32', 'fixed32', 'sfixed32']);

const INT64_LIKE = new Set(['int64', 'uint64', 'sint64', 'fixed64', 'sfixed64']);

const FLOAT_LIKE = new Set(['double', 'float']);

const toCamel = (name: string): string =>
  name.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

const collectTypesInFile = (root: protobuf.Root, protoFile: string): protobuf.Type[] => {
  const abs = path.resolve(protoFile);
  const types: protobuf.Type[] = [];
  const walk = (ns: protobuf.Namespace) => {
    for (const nested of ns.nestedArray) {
      if (nested instanceof protobuf.Type) {
        if (nested.filename && path.resolve(nested.filename) === abs) {
          types.push(nested);
        }
        walk(nested);
      } else if (nested instanceof protobuf.Namespace) {
        walk(nested);
      }
    }
  };
  walk(root);
  return types;
};

const collectEnumsInFile = (root: protobuf.Root, protoFile: string): protobuf.Enum[] => {
  const abs = path.resolve(protoFile);
  const enums: protobuf.Enum[] = [];
  const walk = (ns: protobuf.Namespace) => {
    for (const nested of ns.nestedArray) {
      if (nested instanceof protobuf.Enum) {
        if (nested.filename && path.resolve(nested.filename) === abs) {
          enums.push(nested);
        }
      } else if (
        nested instanceof protobuf.Type ||
        nested instanceof protobuf.Namespace
      ) {
        walk(nested);
      }
    }
  };
  walk(root);
  return enums;
};

/** 同文件内消息依赖拓扑排序；环则保持原相对顺序 */
const sortTypesByDeps = (types: protobuf.Type[]): protobuf.Type[] => {
  const inFile = new Set(types);
  const depsOf = (type: protobuf.Type): protobuf.Type[] => {
    const deps: protobuf.Type[] = [];
    for (const field of type.fieldsArray) {
      const rt = field.resolvedType;
      if (rt instanceof protobuf.Type && inFile.has(rt) && rt !== type) {
        deps.push(rt);
      }
    }
    return deps;
  };

  const remaining = new Set(types);
  const sorted: protobuf.Type[] = [];
  while (remaining.size) {
    let progressed = false;
    for (const type of [...remaining]) {
      const blocked = depsOf(type).some((d) => remaining.has(d));
      if (!blocked) {
        sorted.push(type);
        remaining.delete(type);
        progressed = true;
      }
    }
    if (!progressed) {
      // 环：按剩余原序追加
      sorted.push(...remaining);
      break;
    }
  }
  return sorted;
};

const enumNumericValues = (en: protobuf.Enum): number[] =>
  Object.values(en.values).filter((v): v is number => typeof v === 'number');

const enumRuleExpr = (en: protobuf.Enum, localEnumNames: ReadonlySet<string>): string => {
  if (localEnumNames.has(en.name)) {
    return `rule.enum(${en.name}Enum)`;
  }
  return `rule.enum(${JSON.stringify(enumNumericValues(en))})`;
};

const scalarRuleExpr = (field: protobuf.Field): string => {
  if (field.type === 'string') return 'rule.string()';
  if (field.type === 'bool') return 'rule.boolean()';
  if (field.type === 'bytes') return 'rule.buffer()';
  if (INT64_LIKE.has(field.type)) return 'rule.string()';
  if (INT32_LIKE.has(field.type)) return 'rule.int()';
  if (FLOAT_LIKE.has(field.type)) return 'rule.number()';
  return 'rule.any()';
};

const fieldRuleExpr = (
  field: protobuf.Field,
  localEnumNames: ReadonlySet<string>,
): string => {
  let base: string;
  if (SCALAR_TYPES.has(field.type)) {
    base = scalarRuleExpr(field);
  } else if (field.resolvedType instanceof protobuf.Enum) {
    base = enumRuleExpr(field.resolvedType, localEnumNames);
  } else if (field.resolvedType instanceof protobuf.Type) {
    base = `rule.object(${field.resolvedType.name}Schema)`;
  } else {
    base = 'rule.any()';
  }

  if (field.map) {
    // protobufjs toObject 后 map 键均为 string
    base = `rule.record(${base})`;
  } else if (field.repeated) {
    base = `rule.array(${base})`;
  }

  if (isPresenceOptional(field)) {
    base += '.optional()';
  }

  return base;
};

const emitEnum = (en: protobuf.Enum): string => {
  const lines = [`export const ${en.name}Enum = {`];
  for (const [name, value] of Object.entries(en.values)) {
    if (typeof value !== 'number') continue;
    lines.push(`  ${name}: ${value},`);
  }
  lines.push('} as const;');
  return lines.join('\n');
};

const emitMessageBlock = (
  type: protobuf.Type,
  localEnumNames: ReadonlySet<string>,
  targets: readonly ProtobufTarget[],
): string => {
  const wantWeb = targets.includes('web');
  const wantSocket = targets.includes('websocket');
  const columnsName = `${type.name}Columns`;
  const schemaName = `${type.name}Schema`;

  const fieldLines = type.fieldsArray.map((field) => {
    const key = toCamel(field.name);
    return `  ${key}: ${fieldRuleExpr(field, localEnumNames)},`;
  });

  const fqn = type.fullName.replace(/^\./, '');
  let expr = `message($namespace, ${JSON.stringify(fqn)}, ${schemaName})`;
  if (wantSocket) expr = `withWebsocket(${expr})`;
  if (wantWeb) expr = `withWeb(${expr})`;

  return [
    `const ${columnsName} = {`,
    ...fieldLines,
    `};`,
    `export const ${schemaName}: ValidatorSchema<typeof ${columnsName}> = schema(${columnsName}).asName(${JSON.stringify(type.name)});`,
    `export type ${type.name} = Validator.Infer<typeof ${schemaName}>;`,
    `export const ${type.name} = ${expr};`,
  ].join('\n');
};

export interface EmitFileInput {
  protoFile: string;
  root: protobuf.Root;
  namespaceJson: protobuf.INamespace;
  targets: readonly ProtobufTarget[];
}

export const emitTypeScript = (input: EmitFileInput): string | null => {
  const types = sortTypesByDeps(collectTypesInFile(input.root, input.protoFile));
  const enums = collectEnumsInFile(input.root, input.protoFile);
  if (!types.length && !enums.length) return null;

  const wantWeb = input.targets.includes('web');
  const wantSocket = input.targets.includes('websocket');
  const localEnumNames = new Set(enums.map((e) => e.name));

  const imports: string[] = [
    `import { rule, schema, type Validator, type ValidatorSchema } from '@aomex/common';`,
    `import { message } from '@aomex/protobuf';`,
  ];
  if (wantWeb) imports.push(`import { withWeb } from '@aomex/protobuf/web';`);
  if (wantSocket) {
    imports.push(`import { withWebsocket } from '@aomex/protobuf/websocket';`);
  }

  // 紧凑 JSON：仅作运行时描述符，不必美化占行
  const json = JSON.stringify(input.namespaceJson);
  const parts: string[] = [
    '/* eslint-disable */',
    '// 由 @aomex/protobuf/generator 自动生成，请勿手改',
    '',
    ...imports,
    '',
    `const $namespace = ${json} as object;`,
    '',
  ];

  for (const en of enums) {
    parts.push(emitEnum(en), '');
  }

  for (const type of types) {
    parts.push(emitMessageBlock(type, localEnumNames, input.targets), '');
  }

  return parts.join('\n');
};
