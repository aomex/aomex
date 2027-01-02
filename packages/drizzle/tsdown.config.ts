import { defineConfig } from '../../tsdown.shared.ts';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/pg.ts',
    'src/mysql.ts',
    'src/sqlite.ts',
    'src/singlestore.ts',
  ],
  sourcemap: true,
  clean: true,
  format: ['esm'],
  platform: 'node',
  // 与现有 publishConfig 的 .js / .d.ts 路径对齐
  fixedExtension: false,
  tsconfig: '../../tsconfig.json',
  target: 'node26',
  shims: false,
  dts: true,
});
