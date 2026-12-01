export const generateHeader = () => {
  return `
  // @ts-nocheck
  /**
   * 由 aomex-prisma 自动生成，请勿修改。
   *
   * \`\`\`ts
   * import { prismaInput, prismaOutput, prismaEnum } from '../generated/aomex/prisma';
   * \`\`\`
   *
   * 如需覆盖模型 schema，请在业务侧自行派生后再使用。
   */
  import { rule, schema, type ValidatorSchema } from "@aomex/common";
  `;
};
