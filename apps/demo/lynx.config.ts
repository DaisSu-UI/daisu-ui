import { defineConfig } from '@lynx-js/rspeedy';
import { pluginReactLynx } from '@lynx-js/react-rsbuild-plugin';
import { pluginLynxConfig } from '@lynx-js/config-rsbuild-plugin';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
export default defineConfig({
  ...(process.env.RSTEST ? { output: { distPath: { root: '../../artifacts/rstest' } } } : {}),
  source: {
    entry: { app: './src/index.tsx' },
    define: { self: 'globalThis' },
  },
  resolve: {
    alias: {
      ...(process.env.DAISU_UI_DEMO_SOURCE === '1'
        ? {
            '@daisu-ui/ui$': fileURLToPath(
              new URL('../../packages/daisu-ui/src/index.ts', import.meta.url),
            ),
            '@daisu-ui/ui/primitives$': fileURLToPath(
              new URL('../../packages/daisu-ui/src/primitives.ts', import.meta.url),
            ),
            '@daisu-ui/ui/motion$': fileURLToPath(
              new URL('../../packages/daisu-ui/src/motion.ts', import.meta.url),
            ),
            '@daisu-ui/ui/utils$': fileURLToPath(
              new URL('../../packages/daisu-ui/src/utils.ts', import.meta.url),
            ),
            '@daisu-ui/ui/router$': fileURLToPath(
              new URL('../../packages/daisu-ui/src/router/index.ts', import.meta.url),
            ),
            '@daisu-ui/ui/router/runtime$': fileURLToPath(
              new URL('../../packages/daisu-ui/src/router/runtime.ts', import.meta.url),
            ),
            '@daisu-ui/ui/router/location$': fileURLToPath(
              new URL('../../packages/daisu-ui/src/router/location.ts', import.meta.url),
            ),
          }
        : {}),
      react$: require.resolve('@lynx-js/react/compat'),
      'react/jsx-runtime$': require.resolve('@lynx-js/react/jsx-runtime'),
      'react/jsx-dev-runtime$': require.resolve('@lynx-js/react/jsx-dev-runtime'),
    },
  },
  environments: {
    // Native hosts may serve only the Bundle, without a static resource server.
    lynx: { output: { dataUriLimit: { image: Number.MAX_SAFE_INTEGER } } },
    web: {
      output: {
        distPath: { root: process.env.RSTEST ? '../../artifacts/rstest-web' : 'dist-web' },
        assetPrefix: './',
      },
    },
  },
  tools: { rspack: { resolve: { extensionAlias: { '.js': ['.ts', '.tsx', '.js'], '.jsx': ['.tsx', '.jsx'] } } } },
  plugins: [
    pluginReactLynx({
      engineVersion: '4.0',
      enableNewGesture: true,
      enableCSSInheritance: true,
      customCSSInheritanceList: [
        'color',
        'font-size',
        'font-weight',
        'font-family',
        'font-style',
        'line-height',
        'text-align',
        'text-indent',
      ],
    }),
    pluginLynxConfig({ enableCSSInlineVariables: true, enableCSSRule: true, enableMultiTouch: true }),
  ],
});
