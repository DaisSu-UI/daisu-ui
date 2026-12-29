import './runtime.js';
import 'url-search-params-polyfill';
import { parseRoutePath, routePath, parseRouterHistoryState } from './location.js';
import { createMemoryHistory, createRouter as createTanStackRouter } from '@tanstack/react-router';
export { parseRoutePath, routePath, parseRouterHistoryState } from './location.js';
/** TanStack owns route matching, validation, loading and memory history.
 * This adapter owns scene identities, keepalive and guards for every host entry point.
 * Construction is pure; load/navigation is started only on the background thread.
 */
export function createRouter(options) {
    const engine = createTanStackRouter({
        routeTree: options.routeTree,
        history: createMemoryHistory({ initialEntries: ['/'] }),
        isServer: false,
        origin: 'http://localhost',
        // IDs must remain strings: TanStack's default JSON search parser coerces numbers.
        parseSearch: search => parseRoutePath(`/${search}`).query,
        stringifySearch: search => routePath('', search),
        defaultPendingMinMs: 0,
    });
    let sequence = 0;
    let attempt = 0;
    let pending = Promise.resolve(true);
    const listeners = new Set();
    const guards = new Set();
    const after = new Set();
    let resolveError;
    const resolveEntry = (location, key) => {
        resolveError = undefined;
        const path = options.toPath(location);
        if (!path || !path.startsWith('/') || path.startsWith('//'))
            return null;
        try {
            const parsed = parseRoutePath(path);
            const matches = engine.matchRoutes(parsed.path, parsed.query, { throwOnError: true });
            if (matches.some(match => match._notFound))
                return null;
            const match = matches[matches.length - 1];
            const route = match && options.fromMatch(match);
            if (!route)
                return null;
            return { key: key || `route-${++sequence}`, route, matches };
        }
        catch (error) {
            resolveError = error;
            return null;
        }
    };
    const makeInitial = (route) => {
        const routes = options.initialRoutes?.(route);
        return (routes?.length ? routes : [route]).map(item => {
            const entry = resolveEntry(options.stringify(item));
            if (!entry)
                throw new Error('Router initial scene is invalid');
            return entry;
        });
    };
    const initial = resolveEntry(options.initial);
    if (!initial) {
        const reason = resolveError instanceof Error ? `${resolveError.name}: ${resolveError.message}` : String(resolveError ?? 'no matching route');
        throw new Error(`Router initial location is invalid (${options.initial}): ${reason}`);
    }
    let entries = makeInitial(initial.route);
    const decode = (value) => {
        const state = parseRouterHistoryState(value);
        if (!state)
            return null;
        const restored = [];
        for (const item of state.entries) {
            const next = resolveEntry(item.path, item.key);
            if (!next)
                return null;
            const existing = entries.find(old => old.key === item.key && options.stringify(old.route) === options.stringify(next.route));
            restored.push(existing || next);
            const id = /^route-(\d+)$/.exec(item.key);
            if (id && Number.isSafeInteger(Number(id[1])))
                sequence = Math.max(sequence, Number(id[1]));
        }
        return restored;
    };
    if (options.historyState)
        entries = decode(options.historyState) || entries;
    const installHistory = (next) => {
        engine.update({ history: createMemoryHistory({ initialEntries: next.map(item => options.stringify(item.route)) }) });
        engine.updateLatestLocation();
    };
    installHistory(entries);
    let snapshot = { entries, action: 'reset', direction: 'none', revision: 0 };
    const run = (next, action, source = 'app') => {
        'background only';
        const ticket = ++attempt;
        const navigation = { to: next[next.length - 1].route, from: entries[entries.length - 1].route, action, source };
        const checks = [...guards];
        pending = (async () => {
            for (const guard of checks) {
                try {
                    if (await guard(navigation) === false)
                        return false;
                }
                catch {
                    return false;
                }
                if (ticket !== attempt)
                    return false;
            }
            if (ticket !== attempt)
                return false;
            const previousTop = entries[entries.length - 1].key;
            const goingBack = action === 'back' || action === 'restore' && !next.some(item => item.key === previousTop) && next.length < entries.length;
            const goingForward = action === 'push' || action === 'restore' && next.length > entries.length;
            const top = next[next.length - 1];
            let loading;
            if (action === 'push' || action === 'replace') {
                const { path, query } = parseRoutePath(options.stringify(top.route));
                // Unique state deliberately allows pushing the same URL as a new scene.
                loading = engine.navigate({ to: path, search: query, state: { sceneKey: top.key }, replace: action === 'replace' });
            }
            else {
                if (action === 'back')
                    engine.history.back();
                else
                    installHistory(next);
                loading = engine.load();
            }
            const publish = () => {
                entries = next;
                snapshot = { entries, action, direction: goingForward ? 'forward' : goingBack ? 'back' : 'none', revision: snapshot.revision + 1 };
                [...listeners].forEach(listener => listener(snapshot, navigation));
            };
            // History commits synchronously. Publish the accepted scenes now so a second
            // navigation sees the same stack/index as TanStack while loaders are pending.
            publish();
            await loading;
            if (ticket !== attempt)
                return false;
            const resolved = resolveEntry(engine.history.location.href, top.key);
            if (!resolved)
                return false;
            const matches = engine.state.matches;
            next = [...next.slice(0, -1), options.stringify(top.route) === options.stringify(resolved.route)
                    ? { ...top, matches } : { ...resolved, matches }];
            navigation.to = next[next.length - 1].route;
            publish();
            [...after].forEach(listener => listener(navigation));
            return true;
        })();
        return pending;
    };
    const push = (location, replace = false) => {
        'background only';
        if (!replace && entries.length >= 100)
            return Promise.resolve(false);
        const next = resolveEntry(location);
        return next ? run([...(replace ? entries.slice(0, -1) : entries), next], replace ? 'replace' : 'push') : Promise.resolve(false);
    };
    const navigate = async (navigation) => {
        'background only';
        // A single typed entry point; external/document navigation belongs to the host.
        if (typeof navigation.to === 'string' && (navigation.to.includes('://') || navigation.to.startsWith('//')))
            throw new Error('Use the host to open external URLs');
        const location = engine.buildLocation(navigation);
        return push(location.href, navigation.replace);
    };
    return {
        /** Diagnostic/advanced TanStack access. Route changes must use the guarded facade. */
        engine,
        navigate,
        get route() { return entries[entries.length - 1].route; },
        get routes() { return entries.map(item => item.route); },
        get snapshot() { return snapshot; },
        href: options.stringify,
        serialize() { return { entries: entries.map(item => ({ key: item.key, path: options.stringify(item.route) })) }; },
        /** Wait for an openBusiness navigation, whose return value means "handled". */
        whenIdle() {
            'background only';
            return pending;
        },
        async load() {
            'background only';
            const ticket = attempt;
            await engine.load();
            if (ticket !== attempt)
                return false;
            const top = entries[entries.length - 1];
            const resolved = resolveEntry(engine.history.location.href, top.key);
            if (!resolved)
                return false;
            entries = [...entries.slice(0, -1), { ...top, route: options.stringify(top.route) === options.stringify(resolved.route) ? top.route : resolved.route, matches: engine.state.matches }];
            snapshot = { ...snapshot, entries, revision: snapshot.revision + 1 };
            const navigation = { to: entries[entries.length - 1].route, from: top.route, action: 'restore', source: 'app' };
            [...listeners].forEach(listener => listener(snapshot, navigation));
            return true;
        },
        push,
        replace(location) {
            'background only';
            return push(location, true);
        },
        back() {
            'background only';
            return entries.length > 1 ? run(entries.slice(0, -1), 'back') : Promise.resolve(false);
        },
        reset(location) {
            'background only';
            const route = resolveEntry(location)?.route;
            return route ? run(makeInitial(route), 'reset') : Promise.resolve(false);
        },
        restore(state) {
            'background only';
            const next = decode(state);
            return next ? run(next, 'restore', 'history') : Promise.resolve(false);
        },
        subscribe(listener) {
            'background only';
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
        beforeEach(guard) {
            'background only';
            guards.add(guard);
            return () => { guards.delete(guard); };
        },
        afterEach(listener) {
            'background only';
            after.add(listener);
            return () => { after.delete(listener); };
        },
    };
}
export function connectRouterHistory(router, adapter) {
    'background only';
    let disposed = false;
    let historyAttempt = 0;
    let previous = JSON.stringify(router.serialize());
    const unsubscribeRouter = router.subscribe((snapshot, navigation) => {
        const state = router.serialize();
        const serialized = JSON.stringify(state);
        if (navigation.source === 'app' && serialized !== previous) {
            const before = JSON.parse(previous);
            const sameKeys = before.entries.length === state.entries.length && before.entries.every((entry, index) => entry.key === state.entries[index].key);
            // Loading/redirect completion can canonicalize an already committed entry.
            adapter.write(state, sameKeys ? 'sync' : snapshot.action);
        }
        previous = serialized;
    });
    const unsubscribeHistory = adapter.subscribe(state => {
        const ticket = ++historyAttempt;
        void router.restore(state).then(() => {
            if (!disposed && ticket === historyAttempt)
                adapter.write(router.serialize(), 'sync');
        });
    });
    adapter.write(router.serialize(), 'sync');
    return () => { disposed = true; unsubscribeRouter(); unsubscribeHistory(); };
}
