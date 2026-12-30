import { middleware } from '@aomex/common';
import type { ConsoleMiddleware } from '@aomex/console';
import {
  MongooseIndexSync,
  type MongooseIndexSyncOptions,
} from './lib/mongoose-index-sync';
import { i18n } from './i18n';

export interface MongooseIndexOptions extends MongooseIndexSyncOptions {
  /**
   * 指令名称。默认值：`mongoose:index`
   */
  commandName?: string;
}

/**
 * Console 中间件：交互式同步 MongoDB 索引。
 *
 * `models` 为模型目录。
 *
 * ```ts
 * import { mongooseIndex } from '@aomex/mongoose/console';
 *
 * mongooseIndex({
 *   models: './src/models',
 * });
 * ```
 */
export const mongooseIndex = (options: MongooseIndexOptions): ConsoleMiddleware => {
  const { commandName = 'mongoose:index' } = options;

  return middleware.console({
    fn: async (ctx, next) => {
      if (ctx.input.command !== commandName) return next();
      ctx.commandMatched = true;
      await new MongooseIndexSync(options).run();
    },
    help: {
      onDocument(doc) {
        doc[commandName] = {
          summary: i18n.t('index.help_summary'),
        };
      },
    },
  });
};

export type { MongooseIndexSyncOptions };
