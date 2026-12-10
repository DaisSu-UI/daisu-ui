import '@daisu-ui/ui/router/runtime';
import 'url-search-params-polyfill';
import { root, useEffect, useInitData, useMemo, useState } from '@lynx-js/react';
import { RootPortalHost, useUiEnvironment } from '@daisu-ui/ui';
import { RouterView, connectRouterHistory } from '@daisu-ui/ui/router';
import { createAppRouter } from './app/router.js';
import { createDemoHistory } from './lib/history.js';
import { createDemoHaptics } from './lib/haptics.js';
import type { RouterHistoryState } from '@daisu-ui/ui/router';
import { DemoLocaleProvider } from './features/ui-demo/demoLocale.js';
import { DemoPresentation } from './features/ui-demo/DemoPresentation.js';
import { UiDemoPage } from './features/ui-demo/UiDemoPage.js';
import './styles.css';
import './features/ui-demo/styles.css';


function Demo() {
  const environment = useUiEnvironment();
  const data = useInitData() as { statusBarHeight?: number; page?: string; theme?: string; viewportWidth?: number; browserMedia?: boolean; navigation?: RouterHistoryState; locale?: string };
  // Explorer forwards URL demo_page / demo_theme / demo_locale as global props.
  // Explicit host initData always wins; these keys only configure this Demo.
  const launch = lynx.__globalProps as { demoPage?: string; demoTheme?: string; demoLocale?: string; statusBarHeight?: number; screenWidth?: number } | null;
  const [router] = useState(() => createAppRouter(data.page ?? launch?.demoPage, data.navigation));
  const [theme, setTheme] = useState<'light' | 'dark'>((data.theme ?? launch?.demoTheme) === 'dark' ? 'dark' : 'light');
  const haptics = useMemo(() => createDemoHaptics(!!data.browserMedia), [data.browserMedia]);
  useEffect(() => () => haptics.dispose(), [haptics]);
  useEffect(() => { if (data.browserMedia) return connectRouterHistory(router, createDemoHistory()); }, [router, data.browserMedia]);
  return <DemoLocaleProvider initialLocale={data.locale ?? launch?.demoLocale} theme={theme} hapticAdapter={haptics.adapter}><DemoPresentation router={router} browser={!!data.browserMedia} />
    <RootPortalHost>
      <RouterView router={router} viewportWidth={environment.viewportWidth || data.viewportWidth || launch?.screenWidth || 375} renderRoute={route =>
        <UiDemoPage statusBarHeight={data.statusBarHeight ?? launch?.statusBarHeight ?? 0} page={route.page} theme={theme} onThemeChange={setTheme}
          onOpen={page => { 'background only'; void router.push(`/ui-demo/${page}`); }}
          onHome={() => { 'background only'; void router.reset('/ui-demo/index'); }}
          onBack={() => { 'background only'; void router.back(); }} />
      } />
    </RootPortalHost>
  </DemoLocaleProvider>;
}
root.render(<Demo />);
if (import.meta.webpackHot) import.meta.webpackHot.accept();
