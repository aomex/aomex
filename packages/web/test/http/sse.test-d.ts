import { TestWebApp } from '../../src/testing';
import { middleware } from '@aomex/common';
import { WebApp, type ServerSentEvents } from '../../src';
const app = new TestWebApp({
  mount: [
    middleware.web(async (ctx) => {
      ctx.sse();
      ctx.sse({});
      const sse = ctx.sse({ heartbeat: false, retry: 1000 });
      sse satisfies ServerSentEvents;

      const chained: ServerSentEvents = sse.onClose(() => {});
      chained satisfies ServerSentEvents;

      sse.emit({ data: { a: 1 } }) satisfies Promise<void>;
      // @ts-expect-error emit 始终返回 Promise
      sse.emit({ data: { a: 1 } }) satisfies void;
      // @ts-expect-error 只有 emit
      sse.send({ data: { a: 1 } });
      sse.emit({ event: 'x', id: '1', retry: 2, data: 's' });
      sse.emit({});
      sse.emit({ data: null });
      sse.emit({ data: [] });
      sse.emit({ data: true });
      sse.emit({ event: 'only' });

      // @ts-expect-error data 以外的未知字段
      sse.emit({ foo: 1 });

      // @ts-expect-error id 应为 string
      sse.emit({ id: 1 });

      // @ts-expect-error heartbeat 类型
      ctx.sse({ heartbeat: 'fast' });

      // @ts-expect-error heartbeat 不能为 true
      ctx.sse({ heartbeat: true });

      // @ts-expect-error retry 应为 number
      ctx.sse({ retry: '3000' });

      // @ts-expect-error Message.retry 应为 number
      sse.emit({ retry: '1' });

      // @ts-expect-error writable 为 protected
      sse.writable;

      const fromResponse: ServerSentEvents = ctx.response.sse();
      fromResponse.onClose(() => {});

      await fromResponse.stream(async (emit, signal) => {
        emit satisfies ServerSentEvents['emit'];
        signal satisfies AbortSignal;
        emit({ data: true }) satisfies Promise<void>;
      });

      await fromResponse.stream((emit) => {
        emit({ data: 'sync' });
      });

      const streamResult = fromResponse.stream(async () => {});
      streamResult satisfies Promise<void>;

      sse.lastEventId satisfies string | undefined;
      sse.signal satisfies AbortSignal;
      sse.close();

      // ctx.sse 与 response.sse 同签名
      const a = ctx.sse;
      const b = ctx.response.sse;
      a satisfies typeof b;
    }),
  ],
});

app satisfies WebApp;
