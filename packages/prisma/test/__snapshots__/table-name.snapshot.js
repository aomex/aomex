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
import { rule, schema } from '@aomex/common';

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
  return schema(lowercaseInputColumns).asName('lowercaseInput');
}
let lowercaseInputSchemaCache;
function lowercaseOutputSchema() {
  const lowercaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(lowercaseOutputColumns).asName('lowercaseOutput');
}
let lowercaseOutputSchemaCache;
function UPPERCASEInputSchema() {
  const UPPERCASEInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(UPPERCASEInputColumns).asName('UPPERCASEInput');
}
let UPPERCASEInputSchemaCache;
function UPPERCASEOutputSchema() {
  const UPPERCASEOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(UPPERCASEOutputColumns).asName('UPPERCASEOutput');
}
let UPPERCASEOutputSchemaCache;
function camelCaseInputSchema() {
  const camelCaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(camelCaseInputColumns).asName('camelCaseInput');
}
let camelCaseInputSchemaCache;
function camelCaseOutputSchema() {
  const camelCaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(camelCaseOutputColumns).asName('camelCaseOutput');
}
let camelCaseOutputSchemaCache;
function PascalCaseInputSchema() {
  const PascalCaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(PascalCaseInputColumns).asName('PascalCaseInput');
}
let PascalCaseInputSchemaCache;
function PascalCaseOutputSchema() {
  const PascalCaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(PascalCaseOutputColumns).asName('PascalCaseOutput');
}
let PascalCaseOutputSchemaCache;
function TitlecaseInputSchema() {
  const TitlecaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(TitlecaseInputColumns).asName('TitlecaseInput');
}
let TitlecaseInputSchemaCache;
function TitlecaseOutputSchema() {
  const TitlecaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(TitlecaseOutputColumns).asName('TitlecaseOutput');
}
let TitlecaseOutputSchemaCache;
function snake_caseInputSchema() {
  const snake_caseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(snake_caseInputColumns).asName('snake_caseInput');
}
let snake_caseInputSchemaCache;
function snake_caseOutputSchema() {
  const snake_caseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(snake_caseOutputColumns).asName('snake_caseOutput');
}
let snake_caseOutputSchemaCache;
function Complete_CaseInputSchema() {
  const Complete_CaseInputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int().optional(),
  };
  return schema(Complete_CaseInputColumns).asName('Complete_CaseInput');
}
let Complete_CaseInputSchemaCache;
function Complete_CaseOutputSchema() {
  const Complete_CaseOutputColumns = {
    /**
     * Prisma类型：`Int`
     *
     * 数据库默认值：`autoincrement()`
     */
    id: rule.int(),
  };
  return schema(Complete_CaseOutputColumns).asName('Complete_CaseOutput');
}
let Complete_CaseOutputSchemaCache;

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
