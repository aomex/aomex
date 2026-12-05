import protobuf from 'protobufjs';
import { validate, type Validator, type ValidatorToken } from '@aomex/common';
import { i18n } from '../i18n';
import { normalizeDecoded } from './normalize-decoded';
import { stripUndefinedKeys } from './strip-undefined-keys';

export interface Message<T extends object = Record<string, unknown>> {
  readonly typeName: string;
  /** 生成物附带的业务校验 schema；手写 codec 可不传 */
  readonly schema?: ValidatorToken;
  encode(value: T): Buffer;
  /**
   * 解码并规范化；若构造时传入 schema，则再经 `validate`（拒绝空串等业务约束）。
   */
  decode(data: Uint8Array): Promise<T>;
}

export type Infer<M> = M extends Message<infer T> ? T : never;

type InferMessageShape<S extends ValidatorToken> = Extract<Validator.Infer<S>, object>;

export type MessageWithSchema<S extends ValidatorToken> = Message<
  InferMessageShape<S>
> & {
  readonly schema: S;
};

/**
 * 从 protobufjs 的 namespace JSON 创建消息包装。
 * 生成物嵌入 JSON 描述符 + rule schema，运行时不读 `.proto` 文件。
 */
export function message<T extends object>(
  namespaceJson: object,
  typeName: string,
): Message<T>;
export function message<S extends ValidatorToken>(
  namespaceJson: object,
  typeName: string,
  schema: S,
): MessageWithSchema<S>;
export function message(
  // 生成物常带 `as const` / 只读字面量，不能直接当可变的 INamespace
  namespaceJson: object,
  typeName: string,
  schema?: ValidatorToken,
): Message<object> | MessageWithSchema<ValidatorToken> {
  const root = protobuf.Root.fromJSON(namespaceJson as protobuf.INamespace);
  root.resolveAll();
  let type: protobuf.Type;
  try {
    type = root.lookupType(typeName);
  } catch {
    throw new Error(i18n.t('type_not_found', { name: typeName }));
  }

  const decodeWire = (data: Uint8Array): object => {
    const raw = type.toObject(type.decode(data), {
      longs: String,
      enums: Number,
      bytes: Buffer,
      defaults: true,
      arrays: true,
      objects: true,
      // false：不注入 oneof 虚拟键，与生成 interface 字段集一致
      oneofs: false,
    });
    return normalizeDecoded(raw as object, type);
  };

  return {
    typeName,
    ...(schema ? { schema } : {}),
    encode(value: object): Buffer {
      try {
        // fromObject 接受 int64 的 string/number，比 create+verify 更贴近业务入参
        const instance = type.fromObject(value);
        return Buffer.from(type.encode(instance).finish());
      } catch (e) {
        const detail = e instanceof Error ? e.message : String(e);
        throw new Error(`${i18n.t('encode_failed')}: ${detail}`);
      }
    },
    async decode(data: Uint8Array): Promise<object> {
      let normalized: object;
      try {
        normalized = decodeWire(data);
      } catch (e) {
        const detail = e instanceof Error ? e.message : String(e);
        throw new Error(`${i18n.t('decode_failed')}: ${detail}`);
      }
      if (!schema) return normalized;
      // ValidateDeniedError 原文透出，便于 web 400 / websocket error
      const trusted = await validate(normalized, schema);
      // validate 可能为 optional 写入 undefined；去掉以保持与 normalize「缺键」一致
      return stripUndefinedKeys(trusted as object) as object;
    },
  };
}

/** @deprecated 使用 {@link message}；保留别名便于文档与生成物统一口径 */
export const defineMessage = message;
