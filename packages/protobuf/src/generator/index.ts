import { middleware } from '@aomex/common';
import type { ConsoleMiddleware } from '@aomex/console';
import { i18n } from '../i18n/index';
import { generateProtobufResolved } from './generate';
import { resolveGenerateOptions, type ProtobufGenerateOptions } from './options';

export type { ProtobufGenerateOptions, ProtobufTarget } from './options';
export { generateProtobuf } from './generate';

/**
 * Console 中间件：`aomex protobuf` 根据 `.proto` 生成 TypeScript 绑定。
 *
 * ```ts
 * import { protobuf } from '@aomex/protobuf/generator';
 *
 * new ConsoleApp({
 *   mount: [
 *     protobuf({
 *       proto: './proto',
 *       outDir: './src/generated/aomex/proto',
 *       targets: ['web', 'websocket'],
 *     }),
 *   ],
 * });
 * ```
 */
export const protobuf = (options: ProtobufGenerateOptions = {}): ConsoleMiddleware => {
  const resolved = resolveGenerateOptions(options);

  return middleware.console({
    fn: async (ctx, next) => {
      if (ctx.input.command !== resolved.commandName) return next();
      ctx.commandMatched = true;
      const result = await generateProtobufResolved(resolved);
      if (result.files.length) {
        console.log(result.files.join('\n'));
      }
    },
    help: {
      onDocument(doc) {
        doc[resolved.commandName] = {
          summary: i18n.t('help_summary'),
        };
      },
    },
  });
};
