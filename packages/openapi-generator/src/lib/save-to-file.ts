import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { bytes } from '@aomex/internal-tools';
import type { OpenAPI } from '@aomex/common';
import type { Mode } from 'node:fs';

export const saveToFile = async (
  document: OpenAPI.Document,
  filename?: string,
  fileMode?: Mode,
) => {
  const resolved = path.resolve(filename || 'openapi.json');
  const dest = resolved.toLowerCase().endsWith('.json') ? resolved : `${resolved}.json`;
  const content = JSON.stringify(document);
  const size = bytes(Buffer.byteLength(content), { unitSeparator: '' });

  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, content, { mode: fileMode, flush: true });

  return { dest, size };
};
