import { defineConfig, loadEnv } from '@rsbuild/core';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const directory = dirname(fileURLToPath(import.meta.url));
const mapEnv = loadEnv({ cwd: directory, prefixes: ['PUBLIC_AMAP_'] });
export default defineConfig(({ command }) => ({
  root: directory,
  source: {
    entry: { index: './main.ts' },
    define: Object.fromEntries(['PUBLIC_AMAP_JS_KEY', 'PUBLIC_AMAP_SECURITY_JS_CODE', 'PUBLIC_AMAP_SERVICE_HOST'].map(name => [`import.meta.env.${name}`, JSON.stringify(mapEnv.rawPublicVars[name] || '')])),
  },
  resolve: {
    alias: {
      '@daisu-ui/ui/web$': resolve(directory, '../../../packages/daisu-ui/src/web/index.ts'),
      '@daisu-ui/ui/router/location$': resolve(
        directory,
        '../../../packages/daisu-ui/src/router/location.ts',
      ),
    },
  },
  tools: { rspack: { resolve: { extensionAlias: { '.js': ['.ts', '.tsx', '.js'], '.jsx': ['.tsx', '.jsx'] } } } },
  html: { title: 'Daisu UI · Demo' },
  server: {
    port: 3091,
    publicDir: [
      { name: resolve(directory, '../dist-web'), copyOnBuild: true },
      { name: resolve(directory, 'public'), copyOnBuild: true },
      ...(command === 'dev' ? [{ name: resolve(directory, '../dist'), copyOnBuild: false }] : []),
    ],
  },
  output: {
    distPath: { root: resolve(directory, command === 'dev' ? '../../../artifacts/demo-web-dev' : '../h5-dist') },
    cleanDistPath: true,
    assetPrefix: 'auto',
  },
}));
