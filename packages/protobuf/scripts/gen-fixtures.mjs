import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateProtobuf } from '../src/generator/index.ts';

const root = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(root, '../test/fixtures/proto');
const outDir = path.join(root, '../test/fixtures/generated');

const result = await generateProtobuf({
  proto,
  outDir,
  targets: ['web', 'websocket'],
});

console.log(result.files.join('\n'));
