import { middleware, rule } from '@aomex/common';
// 值导入以注册 middleware.socket
import {
  emit as socketEmit,
  SocketMiddleware,
  type EmitContracts,
  type WebsocketContext,
} from '@aomex/websocket';
import type { Infer, Message } from '../lib/message';
import { toProtobufBytes } from '../lib/to-buffer';

void SocketMiddleware;

export interface ProtobufEmitOptions<Event extends string = string> {
  /** 出站事件名 */
  event: Event;
  /** 文档说明；默认消息 typeName */
  description?: string;
}

export type WebsocketMessage<T extends object> = Message<T> & {
  websocket(): SocketMiddleware<{ readonly protobuf: T }>;
  /**
   * AsyncAPI / 出站契约：事件载荷为 protobuf 二进制（`Buffer`），对齐 Web 的 `response()`。
   */
  emit<Event extends string>(
    options: ProtobufEmitOptions<Event>,
  ): SocketMiddleware<EmitContracts<{ [K in Event]: Buffer }>>;
};

/**
 * 为消息挂上 `websocket()` / `emit()`：
 * - `websocket()`：解码帧数据 → `ctx.protobuf`；失败推 `error`，不进 `action`
 * - `emit()`：声明出站事件（载荷 `Buffer` + AsyncAPI）
 */
export const withWebsocket = <M extends Message<object>>(
  msg: M,
): M & WebsocketMessage<Infer<M>> => {
  type T = Infer<M>;
  const websocket = (): SocketMiddleware<{ readonly protobuf: T }> => {
    return middleware.socket<{ readonly protobuf: T }>({
      fn: async (ctx, next) => {
        const wsCtx = ctx as WebsocketContext & { protobuf: T };
        try {
          const bytes = toProtobufBytes(wsCtx.rawPayload);
          wsCtx.protobuf = (await msg.decode(bytes)) as T;
          return next();
        } catch (e) {
          const message = e instanceof Error ? e.message : String(e);
          await wsCtx.client.send('error', { message });
        }
      },
    });
  };

  const emit = <Event extends string>(
    options: ProtobufEmitOptions<Event>,
  ): SocketMiddleware<EmitContracts<{ [K in Event]: Buffer }>> =>
    socketEmit({
      event: options.event,
      description: options.description ?? msg.typeName,
      data: rule.buffer(),
    }) as SocketMiddleware<EmitContracts<{ [K in Event]: Buffer }>>;

  return Object.assign(msg, { websocket, emit }) as M & WebsocketMessage<T>;
};
