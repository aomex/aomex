import { Logger } from '@aomex/logger';
import { WebApp, WebContext } from '../../src';
import { expectType, type TypeEqual } from 'ts-expect';

const logger = new Logger({ transports: [] });

new WebApp({
  logger,
  language: { mode: 'fixed', language: 'zh-CN' },
  proxyIP: { mode: 'detect' },
});

declare const ctx: WebContext;
expectType<Logger>(ctx.logger);
const bound = ctx.logger.withBindings({ requestId: 'r1' }, async () => 'ok' as const);
expectType<TypeEqual<Promise<'ok'>, typeof bound>>(true);
