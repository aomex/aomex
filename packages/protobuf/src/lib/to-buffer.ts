import { i18n } from '../i18n';

/** 将 Websocket 原始帧数据收成 Uint8Array */
export const toProtobufBytes = (raw: unknown): Uint8Array => {
  if (raw instanceof Uint8Array) return raw;
  if (Buffer.isBuffer(raw)) return raw;
  if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
  if (typeof raw === 'string') {
    // 约定：字符串按 base64
    return Buffer.from(raw, 'base64');
  }
  throw new Error(i18n.t('socket_payload_invalid'));
};
