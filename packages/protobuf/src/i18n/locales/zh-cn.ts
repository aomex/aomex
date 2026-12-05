import { I18n } from '@aomex/common';

export const zh = I18n.define({
  decode_failed: 'Protobuf 解码失败',
  encode_failed: 'Protobuf 编码失败',
  invalid_content_type: '不支持的 Content-Type，需要 application/protobuf',
  body_too_large: '请求体超过大小限制（{{max}} 字节）',
  socket_payload_invalid: 'Websocket 帧数据不是有效的 Protobuf 二进制',
  proto_not_found: '未找到任何 .proto 文件：{{path}}',
  type_not_found: '找不到消息类型：{{name}}',
  help_summary: '根据 .proto 生成 TypeScript 绑定',
});
