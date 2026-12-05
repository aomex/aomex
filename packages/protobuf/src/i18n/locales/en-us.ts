import { I18n } from '@aomex/common';

export const en = I18n.define({
  decode_failed: 'Failed to decode Protobuf message',
  encode_failed: 'Failed to encode Protobuf message',
  invalid_content_type: 'Unsupported Content-Type; expected application/protobuf',
  body_too_large: 'Request body exceeds size limit ({{max}} bytes)',
  socket_payload_invalid: 'Websocket frame data is not valid Protobuf binary',
  proto_not_found: 'No .proto files found: {{path}}',
  type_not_found: 'Message type not found: {{name}}',
  help_summary: 'Generate TypeScript bindings from .proto files',
});
