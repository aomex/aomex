import { ScriptTarget } from 'typescript/ast';
import { API, ModuleKind } from 'typescript/sync';
import { formatContent } from '../../src/lib/format-content';

export const generateJS = async (source: string) => {
  using api = new API();
  const content = api.transpileModule(source, {
    compilerOptions: {
      target: ScriptTarget.ES2022,
      module: ModuleKind.ES2022,
      importHelpers: false,
      sourceMap: false,
      declaration: false,
    },
  }).outputText;
  return await formatContent(
    content.replaceAll(/^(export\sconst\s|class\s|export class\s)/gm, '\n$1'),
  );
};
