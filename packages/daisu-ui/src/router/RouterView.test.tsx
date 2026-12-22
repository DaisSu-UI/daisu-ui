import {expect,test} from '@rstest/core';
import {act,cleanup,fireEvent,render,waitFor} from '@lynx-js/react/testing-library';
import {createRootRoute,createRoute} from '@tanstack/react-router';
import {createRouter,RouterView,useRouteMatch} from '@daisu-ui/ui/router';
test('registered TanStack components receive scene-specific loader data while covered', async () => {
  function Item() {
    const match = useRouteMatch();
    return <text>{`${match.params.id}:${match.loaderData.title}`}</text>;
  }
  const root = createRootRoute();
  const item = createRoute({
    getParentRoute: () => root, path: '/items/$id', component: Item,
    loader: ({ params }) => ({ title: `item-${params.id}` }),
  });
  const router = createRouter({
    routeTree: root.addChildren([item]), initial: '/items/1',
    toPath: location => location,
    fromMatch: match => match.routeId === '__root__' ? null : { path: match.pathname },
    stringify: route => route.path,
  });
  await router.load();
  try {
    const screen = render(<RouterView router={router} canSwipeBack={() => false} />);
    await act(async () => { await router.push('/items/2'); });
    expect(screen.getByText('1:item-1')).toBeTruthy();
    expect(screen.getByText('2:item-2')).toBeTruthy();
    await act(async () => { await router.back(); });
    expect(screen.getByText('1:item-1')).toBeTruthy();
    expect(screen.queryByText('2:item-2')).toBeNull();
  } finally { cleanup(); }
});

for (const [platform, x] of [['Android', 50], ['iOS', 10]] as const) {
  test(`${platform} swipe-back yields to child touch gestures and still works on page content`, async () => {
    const root = createRootRoute();
    const item = createRoute({ getParentRoute: () => root, path: '/items/$id' });
    const router = createRouter({
      routeTree: root.addChildren([item]), initial: '/items/1',
      toPath: location => location,
      fromMatch: match => match.routeId === '__root__' ? null : { path: match.pathname },
      stringify: route => route.path,
    });
    await router.load();
    await router.push('/items/2');
    try {
      let touches = 0;
      let rendered = 0;
      const screen = render(<RouterView router={router} platform={platform} viewportWidth={360}
        renderRoute={() => {
          rendered++;
          return <view className="drawing-surface" catchtouchstart={() => { touches++; }} catchtouchmove={() => {}} catchtouchend={() => {}} />;
        }} />);
      const surface = screen.container.querySelectorAll('.drawing-surface')[1]!;
      const point = (clientX: number, eventType?: string) => ({ eventType, touches: [{ clientX, clientY: 400 }], changedTouches: [{ clientX, clientY: 400 }] });
      fireEvent.touchstart(surface, point(x, 'catchEvent'));
      fireEvent.touchmove(surface, point(x + 200, 'catchEvent'));
      fireEvent.touchend(surface, point(x + 200, 'catchEvent'));
      expect(touches).toBe(1);
      expect(router.routes).toHaveLength(2);
      const scene = screen.container.querySelectorAll('.route-scene')[1]!;
      const beforeDrag = rendered;
      fireEvent.touchstart(scene, point(x));
      fireEvent.touchmove(scene, point(x + 70));
      if (platform === 'iOS') {
        expect(scene.getAttribute('style')).toContain('translateX(70px)');
      }
      fireEvent.touchmove(scene, point(x + 200));
      if (platform === 'iOS') {
        expect(scene.getAttribute('style')).toContain('translateX(200px)');
        expect(rendered).toBe(beforeDrag);
      }
      fireEvent.touchend(scene, point(x + 200));
      await waitFor(() => expect(router.routes).toHaveLength(1));
    } finally { cleanup(); }
  });
}

test('swipe-back settles once after cancellation or guarded navigation', async () => {
  const root = createRootRoute();
  const item = createRoute({ getParentRoute: () => root, path: '/items/$id' });
  const router = createRouter({
    routeTree: root.addChildren([item]), initial: '/items/1',
    toPath: location => location,
    fromMatch: match => match.routeId === '__root__' ? null : { path: match.pathname },
    stringify: route => route.path,
  });
  await router.load();
  await router.push('/items/2');
  let requested = 0;
  let releaseBack!: (allowed: boolean) => void;
  const permission = new Promise<boolean>(resolve => { releaseBack = resolve; });
  router.beforeEach(() => { requested++; return permission; });
  const page = () => <RouterView router={router} platform="iOS" viewportWidth={360} />;
  try {
    const screen = render(page());
    const scenes = () => screen.container.querySelectorAll('.route-scene');
    const outgoing = scenes()[1]!;
    expect(outgoing.classList.contains('route-forward')).toBe(true);
    fireEvent.touchstart(outgoing, { touches: [{ clientX: 8, clientY: 150 }] });
    fireEvent.touchmove(outgoing, { touches: [{ clientX: 75, clientY: 150 }] });
    fireEvent.touchcancel(outgoing);
    await waitFor(() => expect(outgoing.getAttribute('style')).toContain('transition-duration: 0ms'));
    expect(outgoing.classList.contains('route-forward')).toBe(false);
    expect(requested).toBe(0);

    fireEvent.touchstart(outgoing, { touches: [{ clientX: 8, clientY: 150 }] });
    fireEvent.touchmove(outgoing, { touches: [{ clientX: 200, clientY: 150 }] });
    fireEvent.touchend(outgoing);
    await waitFor(() => expect(requested).toBe(1));
    expect(outgoing.getAttribute('style')).toContain('translateX(360px)');
    await act(async () => { releaseBack(true); });
    await waitFor(() => expect(scenes()).toHaveLength(1));
    screen.rerender(page());
    expect(scenes()[0]?.classList.contains('route-back')).toBe(false);
    expect(scenes()[0]?.getAttribute('style')).toContain('translateX(0px)');
    expect(requested).toBe(1);
  } finally { cleanup(); }
});
