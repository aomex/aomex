import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/web/index.ts',
    'src/websocket/index.ts',
    'src/generator/index.ts',
  ],
  sourcemap: true,
  clean: true,
  format: ['esm'],
  platform: 'node',
  fixedExtension: false,
  tsconfig: '../../tsconfig.json',
  target: 'node26',
  shims: false,
  dts: true,
});
