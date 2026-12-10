import { connectDocsPreview } from './docsPreview';
import { createBrowserHapticAdapter, pagedListWebStyleRules, registerDaisuWebComponents, resolveBrowserMapLocation } from '@daisu-ui/ui/web';
import '@lynx-js/web-core/plugins/scroll-view-mouse-drag';
import '@lynx-js/web-core/client';
import type { LynxViewElement } from '@lynx-js/web-core/client';
import { parseRouterHistoryState } from '@daisu-ui/ui/router/location';
import type { NavigationAction } from '@daisu-ui/ui/router/location';
import { createBrowserRouterHistory } from './routerHistory';
import { applyDemoPresentation, readDemoLocale } from './presentation';
import { demoProjectLinks } from '../src/features/ui-demo/demoProject';
import './style.css';
import { locateInBrowser } from './mapLocation';

registerDaisuWebComponents({ map: {
  key: import.meta.env.PUBLIC_AMAP_JS_KEY,
  securityJsCode: import.meta.env.PUBLIC_AMAP_SECURITY_JS_CODE,
  serviceHost: import.meta.env.PUBLIC_AMAP_SERVICE_HOST,
} });
async function mount() {
  await customElements.whenDefined('lynx-view');
  const query = new URLSearchParams(location.search);
  // Hash routes keep the static Demo deployable under documentation subpaths.
  if (!location.hash.startsWith('#/')) history.replaceState(history.state, '', `${location.pathname}${location.search}#/ui-demo/${query.get('component') || 'index'}`);
  const view = document.createElement('lynx-view') as LynxViewElement;
  const navigation = createBrowserRouterHistory(window, '/ui-demo/index', state => view.sendGlobalEvent('demo.navigation', [state]));
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  // A medium-sized probe follows the browser's default text-size preference.
  const fontProbe = document.createElement('span');
  fontProbe.textContent = 'M';
  fontProbe.style.cssText = 'position:absolute;visibility:hidden;font-size:medium;line-height:normal;pointer-events:none';
  document.body.append(fontProbe);
  const environment = () => {
    const bounds = view.getBoundingClientRect();
    return {
      screenWidth: innerWidth, screenHeight: innerHeight,
      viewportWidth: bounds.width || innerWidth, viewportHeight: bounds.height || innerHeight,
      fontScale: (Number.parseFloat(getComputedStyle(fontProbe).fontSize) || 16) / 16,
    };
  };
  let lastEnvironment = '';
  const publishEnvironment = () => {
    const snapshot = environment(), encoded = JSON.stringify(snapshot);
    if (encoded === lastEnvironment) return;
    lastEnvironment = encoded;
    view.updateGlobalProps({ ...view.globalProps, ...snapshot });
  };
  const observer = new ResizeObserver(publishEnvironment);
  observer.observe(view);
  observer.observe(fontProbe);
  window.addEventListener('resize', publishEnvironment);
  view.injectStyleRules = [...pagedListWebStyleRules, 'x-input.ui-textfield-native::part(input), x-textarea.ui-textfield-native::part(textarea) { --placeholder-color: var(--ui-textfield-placeholder, var(--cso-ui-text-placeholder, #a9acb8)); }'];
  view.initData = {
    locale: readDemoLocale(window), browserMedia: true, page: navigation.initialPage, navigation: navigation.initialState,
    theme: query.get('theme') || (scheme.matches ? 'dark' : 'light'), ...environment(),
  };
  view.globalProps = environment();
  const entry = [...document.scripts].find(script => /\/static\/js\/index(?:\.[^/]+)?\.js$/.test(new URL(script.src, location.href).pathname));
  if (!entry) throw new Error('Demo entry script was not found');
  const base = new URL('../../', entry.src);
  view.nativeModulesMap = { DemoBridge: new URL('native-modules/demo-bridge.js', base).href };
  const locationRequests = new Map<string, () => void>();
  const haptics = createBrowserHapticAdapter();
  view.onNativeModulesCall = (name, data, moduleName) => {
    if (moduleName !== 'DemoBridge' || name !== 'postMessage' || typeof data !== 'string') throw new Error('Invalid Demo navigation request');
    const message = JSON.parse(data);
    if (message.type === 'haptic' && typeof message.requestId === 'string') {
      const valid = ['selection', 'light', 'medium', 'heavy'].includes(message.feedback);
      const result = valid && document.visibilityState === 'visible'
        ? haptics.trigger(message.feedback) : { status: valid ? 'disabled' : 'failed' };
      void Promise.resolve(result).then(data => view.sendGlobalEvent('demo.haptic', [{ requestId: message.requestId, data }]));
      return true;
    }
    if(message.type === 'map-location-cancel' && typeof message.requestId === 'string') {
      locationRequests.get(message.requestId)?.(); locationRequests.delete(message.requestId); return true;
    }
    if (message.type === 'map-location' && typeof message.requestId === 'string') {
      let completed=false;
      const cancel=locateInBrowser(result=>{completed=true;locationRequests.delete(message.requestId);view.sendGlobalEvent('demo.location',[{requestId:message.requestId,...result}]);},resolveBrowserMapLocation);
      if(!completed) locationRequests.set(message.requestId,cancel);
      return true;
    }
    if (applyDemoPresentation(document, window, message)) return true;
    if (message.type === 'open-link') {
      if (!demoProjectLinks.some(link => link.url === message.url)) throw new Error('Invalid Demo project link');
      location.assign(message.url);
      return true;
    }
    const state = parseRouterHistoryState(message.state);
    if (!state || !['push','replace','back','reset','restore','sync'].includes(message.action)) throw new Error('Invalid Demo history state');
    navigation.sync(state, message.action as NavigationAction | 'sync');
    return true;
  };
  const preview = connectDocsPreview(view, query.get('docsToken'), query.get('component') || 'index');
  window.addEventListener('pagehide', () => {
    for(const cancel of locationRequests.values()) cancel(); locationRequests.clear();
    navigation.dispose(); preview.dispose(); observer.disconnect(); fontProbe.remove();
    window.removeEventListener('resize', publishEnvironment);
  }, { once: true });
  view.addEventListener('error', () => preview.error());
  view.addEventListener('error', event => console.error('Demo runtime error', event));
  document.body.append(view);
  const bundleUrl = new URL('app.web.bundle', base);
  // A fresh documentation preview must load the same release as its page shell.
  const previewToken = query.get('docsToken');
  if (previewToken) bundleUrl.searchParams.set('docsToken', previewToken);
  const version = query.get('v');
  if (version) bundleUrl.searchParams.set('v', version);
  view.url = bundleUrl.href;
}
void mount().catch(error => {
  console.error('Demo startup failed', error);
  if (window.parent !== window) window.parent.postMessage({ channel: 'daisu-demo', type: 'error', token: new URLSearchParams(location.search).get('docsToken') }, location.origin);
});
