import {
  middleware,
  rule,
  toDocument,
  toValidator,
  validate,
  type Validator,
  type ValidatorToken,
} from '@aomex/common';
import type { Exact, Union2Intersection } from '@aomex/internal-tools';
import type {
  WebsocketAll,
  WebsocketBroadcastOptions,
  WebsocketClient,
  WebsocketRoom,
} from '../core/client';
import type { WebsocketContext } from '../core/context';
import type { SocketMiddleware } from '../override';
import '../override/socket-middleware.js';

/** 运行时出站契约表（不出现在业务 ctx 类型上） */
const emitContractsKey = Symbol('aomex.websocket.emitContracts');
/** 当前 ctx 是否已包过 emit */
const emitGuardedKey = Symbol('aomex.websocket.emitGuarded');

type EmitContractMap = Map<string, ValidatorToken | undefined>;

/**
 * `emit()` 写入的契约字段（仅类型用；运行时契约挂在内部 Symbol 上）。
 * 多个 `emit()` 交叉后合并为完整的「事件名 → 载荷」表。
 */
export type EmitContracts<M extends Record<string, unknown>> = {
  readonly __emitContracts: M;
};

export type CollectEmitMap<Props extends object | unknown> = Props extends {
  __emitContracts: infer M;
}
  ? M extends Record<string, unknown>
    ? M
    : {}
  : {};

type EmitPointOverload<E extends string, Data> = [Data] extends [void]
  ? (event: E, data?: undefined) => Promise<void>
  : undefined extends Data
    ? <R extends Data>(event: E, data?: Exact<Data, R>) => Promise<void>
    : <R extends Data>(event: E, data: Exact<Data, R>) => Promise<void>;

type EmitBroadcastOverload<E extends string, Data> = [Data] extends [void]
  ? {
      (event: E): Promise<void>;
      (event: E, data?: undefined, options?: WebsocketBroadcastOptions): Promise<void>;
    }
  : undefined extends Data
    ? <R extends Data>(
        event: E,
        data?: Exact<Data, R>,
        options?: WebsocketBroadcastOptions,
      ) => Promise<void>
    : <R extends Data>(
        event: E,
        data: Exact<Data, R>,
        options?: WebsocketBroadcastOptions,
      ) => Promise<void>;

/**
 * 点对点 `emit` 重载（`client.emit`，无 `except`）。
 */
export type EmitPointEmitOverloads<M extends Record<string, unknown>> = [
  keyof M,
] extends [never]
  ? never
  : Union2Intersection<
      {
        [E in keyof M]-?: EmitPointOverload<E & string, M[E]>;
      }[keyof M]
    >;

/**
 * 广播 `emit` 重载（`all.emit` / `room().emit`，可带 `except`）。
 */
export type EmitBroadcastEmitOverloads<M extends Record<string, unknown>> = [
  keyof M,
] extends [never]
  ? never
  : Union2Intersection<
      {
        [E in keyof M]-?: EmitBroadcastOverload<E & string, M[E]>;
      }[keyof M]
    >;

export type EmitPointSender<M extends Record<string, unknown>> = [keyof M] extends [never]
  ? never
  : {
      emit: EmitPointEmitOverloads<M>;
    };

export type EmitBroadcastSender<M extends Record<string, unknown>> = [keyof M] extends [
  never,
]
  ? never
  : {
      emit: EmitBroadcastEmitOverloads<M>;
    };

export interface EmitOptions<
  Event extends string = string,
  Data extends ValidatorToken | undefined = undefined,
> {
  /** 出站事件名，对应帧里的 `event` */
  event: Event;
  /**
   * 载荷校验器（字段表 / `rule.*` / schema）。省略表示无载荷。
   */
  data?: Data;
  /** 事件说明（文档用，对齐 HTTP `response({ description })`） */
  description?: string;
}

/**
 * 声明可出站事件及其载荷形状。挂上后，`ctx.emit` / `ctx.client.emit` /
 * `ctx.all.emit` / `ctx.room().emit` 会按事件名收窄 `data`；写出前按契约
 * `deepStrict` 校验，并剥掉未声明键。未声明的事件或校验失败会抛错。
 *
 * AsyncAPI：经 `addSend` 声明出站 message（只填鸭；骨架由生成器创建）。
 *
 * ```ts
 * channel.on('chat.send', {
 *   mount: [
 *     payload({ text: rule.string() }),
 *     emit({
 *       event: 'chat.message',
 *       description: '房间内聊天消息',
 *       data: {
 *         from: rule.string(),
 *         text: rule.string(),
 *       },
 *     }),
 *     emit({ event: 'chat.ack', description: '发送确认' }),
 *   ],
 *   action: async (ctx) => {
 *     await ctx.room('lobby').emit(
 *       'chat.message',
 *       { from: ctx.client.id, text: ctx.payload.text },
 *       { except: ctx.client },
 *     );
 *     await ctx.emit('chat.ack');
 *     // @ts-expect-error 事件未声明
 *     await ctx.emit('unknown', {});
 *   },
 * });
 * ```
 */
export function emit<const Event extends string>(
  options: EmitOptions<Event, undefined>,
): SocketMiddleware<EmitContracts<{ [K in Event]: void }>>;
export function emit<const Event extends string, Data extends ValidatorToken>(
  options: EmitOptions<Event, Data> & { data: Data },
): SocketMiddleware<EmitContracts<{ [K in Event]: Validator.Infer<Data> }>>;
export function emit(
  options: EmitOptions,
): SocketMiddleware<EmitContracts<Record<string, unknown>>> {
  return middleware.socket({
    fn: async (ctx, next) => {
      registerEmitContract(ctx, options.event, options.data);
      return next();
    },
    asyncapi: {
      onEvent({ addSend }) {
        addSend(options.event, (message, operation) => {
          if (options.description !== undefined) {
            message.description = options.description;
            operation.description = options.description;
          }
          if (options.data !== undefined) {
            message.payload = {
              schemaFormat: 'application/vnd.oai.openapi;version=3.2.0',
              schema: toDocument(options.data).schema,
            };
          }
        });
      },
    },
  });
}

/** 把本条 `emit()` 的事件契约登记到当前 ctx */
function registerEmitContract(
  ctx: object,
  event: string,
  data: ValidatorToken | undefined,
): void {
  const bag = ctx as Record<symbol, unknown>;
  const contracts = (bag[emitContractsKey] as EmitContractMap | undefined) ?? new Map();
  contracts.set(event, data);
  bag[emitContractsKey] = contracts;
}

/**
 * 若当前 ctx 已登记出站契约，则包装全部 emit 出口：
 * `ctx.emit` / `client.emit` / `all.emit` / `room().emit`。
 * 须在全部 `emit()` 之后、业务 `action` 之前调用。
 */
export function guardEmit(ctx: WebsocketContext): void {
  const bag = ctx as unknown as Record<symbol, unknown>;
  if (bag[emitGuardedKey]) return;
  const contracts = bag[emitContractsKey] as EmitContractMap | undefined;
  if (!contracts || contracts.size === 0) return;
  bag[emitGuardedKey] = true;

  const rawClient = ctx.client;
  const rawAll = ctx.all;
  const rawRoom = ctx.room.bind(ctx);

  const mutable = ctx as unknown as {
    client: WebsocketClient;
    all: WebsocketAll;
    room: (name: string) => WebsocketRoom;
  };

  mutable.client = wrapPointSender(rawClient, contracts);
  mutable.all = wrapBroadcastSender(rawAll, contracts);
  mutable.room = (name: string) => wrapBroadcastSender(rawRoom(name), contracts);
}

async function validateEmitPayload(
  contracts: EmitContractMap,
  event: string,
  data: unknown,
): Promise<unknown> {
  if (!contracts.has(event)) {
    await validate(event, rule.enum([...contracts.keys()]));
  }
  const token = contracts.get(event);
  if (token === undefined) {
    if (data !== undefined) {
      await validate(
        data,
        rule.any().refine(() => false),
      );
    }
    return undefined;
  }
  return validate(data, toValidator(token).deepStrict());
}

function wrapPointSender(
  raw: WebsocketClient,
  contracts: EmitContractMap,
): WebsocketClient {
  return {
    get id() {
      return raw.id;
    },
    get request() {
      return raw.request;
    },
    data: raw.data,
    language: raw.language,
    emit: async (event: string, data?: unknown) => {
      const trusted = await validateEmitPayload(contracts, event, data);
      await raw.emit(event, trusted);
    },
    join: (room: string) => raw.join(room),
    leave: (room: string) => raw.leave(room),
    close: (code?: number, reason?: string) => raw.close(code, reason),
    getRooms: () => raw.getRooms(),
  } as WebsocketClient;
}

function wrapBroadcastSender<T extends WebsocketAll | WebsocketRoom>(
  raw: T,
  contracts: EmitContractMap,
): T {
  return {
    emit: async (event: string, data?: unknown, options?: WebsocketBroadcastOptions) => {
      const trusted = await validateEmitPayload(contracts, event, data);
      await raw.emit(event, trusted, options);
    },
  } as T;
}
