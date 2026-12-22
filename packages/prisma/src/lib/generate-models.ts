import type { DMMF } from '@prisma/generator-helper';
import { parseFields } from './parse-fields';
import { toIdent } from './to-ident';
import { toObjectKey } from './to-object-key';

/** 生成按需创建的 schema 工厂；用 columns 断言保住声明类型，避免推断成 NormalizeFieldTable */
const generateLazySchema = (
  schemaName: string,
  columnsName: string,
  schemaLabel: string,
  fields: string[],
) => {
  return `
  function ${schemaName}() {
    const ${columnsName} = {
      ${fields.join('\n')}
    };
    return schema(${columnsName}).asName(${JSON.stringify(schemaLabel)}) as ValidatorSchema<typeof ${columnsName}>;
  }
  `;
};

export const generateModels = (origin: readonly DMMF.Model[]) => {
  const getters = origin.map((model) => {
    const ident = toIdent(model.name);
    const modelKey = toObjectKey(model.name);
    const inputFields = parseFields(model.fields, true);
    const outputFields = parseFields(model.fields, false);
    const inputColumnsName = `${ident}InputColumns`;
    const outputColumnsName = `${ident}OutputColumns`;
    const inputSchemaName = `${ident}InputSchema`;
    const outputSchemaName = `${ident}OutputSchema`;
    const inputCacheName = `${inputSchemaName}Cache`;
    const outputCacheName = `${outputSchemaName}Cache`;

    const columns = `
    ${generateLazySchema(inputSchemaName, inputColumnsName, `${model.name}Input`, inputFields)}
    let ${inputCacheName}: ReturnType<typeof ${inputSchemaName}> | undefined;

    ${generateLazySchema(outputSchemaName, outputColumnsName, `${model.name}Output`, outputFields)}
    let ${outputCacheName}: ReturnType<typeof ${outputSchemaName}> | undefined;
    `;

    return {
      columns,
      inputGetter: `get ${modelKey}() {
        return (${inputCacheName} ||= ${inputSchemaName}());
      },`,
      outputGetter: `get ${modelKey}() {
        return (${outputCacheName} ||= ${outputSchemaName}());
      },`,
    };
  });

  return `
  ${getters.map(({ columns }) => columns).join('\n')}

  export const prismaInput = {
    ${getters.map(({ inputGetter }) => inputGetter).join('\n')}
  };

  export const prismaOutput = {
    ${getters.map(({ outputGetter }) => outputGetter).join('\n')}
  };
  `;
};
