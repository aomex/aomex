import path from 'node:path';
import { createFileSystemLayer } from 'typescript/fs';
import {
  API,
  DiagnosticCategory,
  flattenDiagnosticMessage,
  ModuleResolutionKind,
} from 'typescript/sync';
import { formatContent } from '../../src/lib/format-content';

const ruleMapping: Record<string, string> = {
  bigint: 'BigIntValidator',
};

const toValidatorName = (shortName: string) =>
  ruleMapping[shortName] ||
  shortName.charAt(0).toUpperCase() + shortName.slice(1) + 'Validator';

export const generateDTS = async (source: string) => {
  const imports = new Set<string>(['Validator']);
  const matchImports = source.matchAll(/rule\.(.+?)\(/gm);
  for (const matched of matchImports) {
    imports.add(toValidatorName(matched[1]!));
  }
  if (imports.has('DecimalValidator')) {
    imports.add('Decimal');
  }
  // 发布后的声明要从 @aomex/common 取这些类型，先补上导入再出 d.ts
  source += `\nimport type { ${Array.from(imports).sort().join(',')} } from "@aomex/common";`;

  const tsFile = path
    .join(import.meta.dirname, 'generate-dts.temp.ts')
    .replaceAll(path.sep, path.posix.sep);

  let content = '';
  {
    using api = new API();
    using snapshot = api.createSnapshot({
      // 虚拟文件叠在宿主文件系统上，模块解析仍能找到 @aomex/common 与 @types/node
      fileSystem: createFileSystemLayer([[tsFile, source]]),
      createPrograms: [
        {
          rootFiles: [tsFile],
          compilerOptions: {
            strict: true,
            declaration: true,
            emitDeclarationOnly: true,
            strictNullChecks: true,
            skipLibCheck: true,
            skipDefaultLibCheck: true,
            moduleResolution: ModuleResolutionKind.Bundler,
            // Buffer 等 Node 全局类型依赖 @types/node；缺省时会塌成 any
            types: ['node'],
          },
        },
      ],
    });
    using program = snapshot.operation.createdPrograms[0];
    const diagnostics = [
      ...program.getGlobalDiagnostics(),
      ...program.getProgramDiagnostics(),
      ...program.getSyntacticDiagnostics(),
      ...program.getBindDiagnostics(),
      ...program.getSemanticDiagnostics(),
      ...program.getDeclarationDiagnostics(),
    ].filter((d) => d.category === DiagnosticCategory.Error);
    if (diagnostics.length) {
      const message = diagnostics
        .map((d) => flattenDiagnosticMessage(d, '\n'))
        .join('\n');
      throw new Error(`generateDTS failed:\n${message}`);
    }
    const emit = program.emitToString();
    const dtsFile = [...emit.outputFiles.entries()].find(([fileName]) =>
      fileName.endsWith('.d.ts'),
    )?.[1];
    if (!dtsFile) {
      throw new Error('generateDTS failed:\nmissing declaration output');
    }
    content = dtsFile.text;
  }

  return await formatContent(
    content
      // schema() 的声明会落到定义包；生成物对外只依赖 @aomex/common
      .replaceAll(`'@aomex/common-validator'`, `'@aomex/common'`)
      .replaceAll(`"@aomex/common-validator"`, `"@aomex/common"`)
      // Decimal 已从 @aomex/common 导入，避免内联 import('decimal.js').Decimal
      .replaceAll(`import('decimal.js').Decimal`, 'Decimal')
      .replaceAll(`import("decimal.js").Decimal`, 'Decimal')
      .replaceAll(/(export\sdeclare\s)/gm, '\n$1'),
  );
};
