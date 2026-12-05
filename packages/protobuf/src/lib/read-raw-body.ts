import type { IncomingMessage } from 'node:http';
import { i18n } from '../i18n';

export const readRawBody = async (
  req: IncomingMessage,
  maxSize: number,
): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > maxSize) {
      throw new Error(i18n.t('body_too_large', { max: String(maxSize) }));
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
};
