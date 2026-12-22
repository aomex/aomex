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

export const prismaEnum = {};

function lowercaseInputSchema() {
  const lowercaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(lowercaseInputColumns).asName('lowercaseInput') as ValidatorSchema<
    typeof lowercaseInputColumns
  >;
}

let lowercaseInputSchemaCache: ReturnType<typeof lowercaseInputSchema> | undefined;

function lowercaseOutputSchema() {
  const lowercaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(lowercaseOutputColumns).asName('lowercaseOutput') as ValidatorSchema<
    typeof lowercaseOutputColumns
  >;
}

let lowercaseOutputSchemaCache: ReturnType<typeof lowercaseOutputSchema> | undefined;

function UPPERCASEInputSchema() {
  const UPPERCASEInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(UPPERCASEInputColumns).asName('UPPERCASEInput') as ValidatorSchema<
    typeof UPPERCASEInputColumns
  >;
}

let UPPERCASEInputSchemaCache: ReturnType<typeof UPPERCASEInputSchema> | undefined;

function UPPERCASEOutputSchema() {
  const UPPERCASEOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(UPPERCASEOutputColumns).asName('UPPERCASEOutput') as ValidatorSchema<
    typeof UPPERCASEOutputColumns
  >;
}

let UPPERCASEOutputSchemaCache: ReturnType<typeof UPPERCASEOutputSchema> | undefined;

function camelCaseInputSchema() {
  const camelCaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(camelCaseInputColumns).asName('camelCaseInput') as ValidatorSchema<
    typeof camelCaseInputColumns
  >;
}

let camelCaseInputSchemaCache: ReturnType<typeof camelCaseInputSchema> | undefined;

function camelCaseOutputSchema() {
  const camelCaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(camelCaseOutputColumns).asName('camelCaseOutput') as ValidatorSchema<
    typeof camelCaseOutputColumns
  >;
}

let camelCaseOutputSchemaCache: ReturnType<typeof camelCaseOutputSchema> | undefined;

function PascalCaseInputSchema() {
  const PascalCaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(PascalCaseInputColumns).asName('PascalCaseInput') as ValidatorSchema<
    typeof PascalCaseInputColumns
  >;
}

let PascalCaseInputSchemaCache: ReturnType<typeof PascalCaseInputSchema> | undefined;

function PascalCaseOutputSchema() {
  const PascalCaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(PascalCaseOutputColumns).asName('PascalCaseOutput') as ValidatorSchema<
    typeof PascalCaseOutputColumns
  >;
}

let PascalCaseOutputSchemaCache: ReturnType<typeof PascalCaseOutputSchema> | undefined;

function TitlecaseInputSchema() {
  const TitlecaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(TitlecaseInputColumns).asName('TitlecaseInput') as ValidatorSchema<
    typeof TitlecaseInputColumns
  >;
}

let TitlecaseInputSchemaCache: ReturnType<typeof TitlecaseInputSchema> | undefined;

function TitlecaseOutputSchema() {
  const TitlecaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(TitlecaseOutputColumns).asName('TitlecaseOutput') as ValidatorSchema<
    typeof TitlecaseOutputColumns
  >;
}

let TitlecaseOutputSchemaCache: ReturnType<typeof TitlecaseOutputSchema> | undefined;

function snake_caseInputSchema() {
  const snake_caseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(snake_caseInputColumns).asName('snake_caseInput') as ValidatorSchema<
    typeof snake_caseInputColumns
  >;
}

let snake_caseInputSchemaCache: ReturnType<typeof snake_caseInputSchema> | undefined;

function snake_caseOutputSchema() {
  const snake_caseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(snake_caseOutputColumns).asName('snake_caseOutput') as ValidatorSchema<
    typeof snake_caseOutputColumns
  >;
}

let snake_caseOutputSchemaCache: ReturnType<typeof snake_caseOutputSchema> | undefined;

function Complete_CaseInputSchema() {
  const Complete_CaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(Complete_CaseInputColumns).asName(
    'Complete_CaseInput',
  ) as ValidatorSchema<typeof Complete_CaseInputColumns>;
}

let Complete_CaseInputSchemaCache:
  ReturnType<typeof Complete_CaseInputSchema> | undefined;

function Complete_CaseOutputSchema() {
  const Complete_CaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(Complete_CaseOutputColumns).asName(
    'Complete_CaseOutput',
  ) as ValidatorSchema<typeof Complete_CaseOutputColumns>;
}

let Complete_CaseOutputSchemaCache:
  ReturnType<typeof Complete_CaseOutputSchema> | undefined;

export const prismaInput = {
  get lowercase() {
    return (lowercaseInputSchemaCache ||= lowercaseInputSchema());
  },
  get UPPERCASE() {
    return (UPPERCASEInputSchemaCache ||= UPPERCASEInputSchema());
  },
  get camelCase() {
    return (camelCaseInputSchemaCache ||= camelCaseInputSchema());
  },
  get PascalCase() {
    return (PascalCaseInputSchemaCache ||= PascalCaseInputSchema());
  },
  get Titlecase() {
    return (TitlecaseInputSchemaCache ||= TitlecaseInputSchema());
  },
  get snake_case() {
    return (snake_caseInputSchemaCache ||= snake_caseInputSchema());
  },
  get Complete_Case() {
    return (Complete_CaseInputSchemaCache ||= Complete_CaseInputSchema());
  },
};

export const prismaOutput = {
  get lowercase() {
    return (lowercaseOutputSchemaCache ||= lowercaseOutputSchema());
  },
  get UPPERCASE() {
    return (UPPERCASEOutputSchemaCache ||= UPPERCASEOutputSchema());
  },
  get camelCase() {
    return (camelCaseOutputSchemaCache ||= camelCaseOutputSchema());
  },
  get PascalCase() {
    return (PascalCaseOutputSchemaCache ||= PascalCaseOutputSchema());
  },
  get Titlecase() {
    return (TitlecaseOutputSchemaCache ||= TitlecaseOutputSchema());
  },
  get snake_case() {
    return (snake_caseOutputSchemaCache ||= snake_caseOutputSchema());
  },
  get Complete_Case() {
    return (Complete_CaseOutputSchemaCache ||= Complete_CaseOutputSchema());
  },
};
