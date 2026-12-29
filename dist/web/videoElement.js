import { playableVideoUrl } from '../nativeElementModel.js';
export function registerVideoElement() {
    if (customElements.get('daisu-video'))
        return;
    const escapeTargets = [];
    class BrowserVideo extends HTMLElement {
        static observedAttributes = ['video-config'];
        video;
        cleanup;
        source = '';
        paused;
        seekToken;
        pendingSeek;
        lastTime = 0;
        observer;
        constructor() { super(); this.attachShadow({ mode: 'open' }); this.shadowRoot.innerHTML = '<style>:host{display:block;background:#000;overflow:hidden}video{display:block;width:100%;height:100%;object-fit:contain}</style><video playsinline preload="metadata"></video>'; this.video = this.shadowRoot.querySelector('video'); }
        connectedCallback() {
            if (this.cleanup)
                return;
            this.cleanup = new AbortController();
            const options = { signal: this.cleanup.signal };
            for (const type of ['play', 'pause', 'ended', 'timeupdate'])
                this.video.addEventListener(type, () => {
                    if (type === 'timeupdate') {
                        if (document.hidden || getComputedStyle(this).visibility === 'hidden') {
                            this.video.pause();
                            return;
                        }
                        if (Date.now() - this.lastTime < 500)
                            return;
                        this.lastTime = Date.now();
                    }
                    this.emit(type);
                }, options);
            this.video.addEventListener('loadedmetadata', () => { if (this.pendingSeek !== undefined)
                this.video.currentTime = Math.min(this.pendingSeek, this.video.duration || this.pendingSeek); this.emit('ready'); if (this.paused === false)
                this.play(); }, options);
            this.video.addEventListener('error', () => this.emit('error', `视频加载失败 (${this.video.error?.code ?? 'unknown'})`), options);
            document.addEventListener('visibilitychange', () => { if (document.hidden)
                this.video.pause(); }, options);
            window.addEventListener('pagehide', () => this.video.pause(), options);
            document.addEventListener('keydown', event => { if (event.key === 'Escape' && !document.fullscreenElement && escapeTargets.at(-1) === this) {
                event.stopImmediatePropagation();
                this.emit('escape');
            } }, options);
            this.observer = new IntersectionObserver(entries => { if (entries.some(entry => !entry.isIntersecting))
                this.video.pause(); });
            this.observer.observe(this);
            this.configure();
        }
        disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected) {
            this.cleanup?.abort();
            this.cleanup = undefined;
            this.observer?.disconnect();
            this.video.pause();
            this.video.removeAttribute('src');
            this.video.load();
            this.source = '';
            this.paused = undefined;
            this.seekToken = undefined;
            this.pendingSeek = undefined;
            const index = escapeTargets.indexOf(this);
            if (index >= 0)
                escapeTargets.splice(index, 1);
        } }); }
        attributeChangedCallback() { if (this.isConnected)
            this.configure(); }
        configure() {
            let config;
            try {
                config = JSON.parse(this.getAttribute('video-config') || '{}');
            }
            catch {
                return;
            }
            const source = playableVideoUrl(config.src, true);
            if (!source) {
                this.video.pause();
                this.video.removeAttribute('src');
                this.video.load();
                this.source = '';
                this.emit('error', '视频地址无效');
                return;
            }
            const changed = source !== this.source;
            if (changed) {
                this.pendingSeek = undefined;
                this.seekToken = undefined;
            }
            this.video.poster = playableVideoUrl(config.poster ?? '', true);
            this.video.title = config.title ?? '';
            const index = escapeTargets.indexOf(this);
            if (config.escapeClosable && index < 0)
                escapeTargets.push(this);
            else if (!config.escapeClosable && index >= 0)
                escapeTargets.splice(index, 1);
            this.video.controls = config.controls !== false;
            this.video.loop = !!config.loop;
            this.video.muted = !!config.muted;
            const command = changed || this.paused !== config.paused;
            this.paused = config.paused !== false;
            if (this.seekToken !== config.seekToken && typeof config.seekTime === 'number' && Number.isFinite(config.seekTime)) {
                this.seekToken = config.seekToken;
                this.pendingSeek = Math.max(0, config.seekTime);
                if (!changed && this.video.readyState >= 1)
                    this.video.currentTime = Math.min(this.pendingSeek, this.video.duration || this.pendingSeek);
            }
            if (changed) {
                this.source = source;
                this.video.src = source;
                this.video.load();
            }
            else if (command) {
                if (this.paused)
                    this.video.pause();
                else
                    this.play();
            }
        }
        play() { if (!document.hidden && getComputedStyle(this).visibility !== 'hidden')
            void this.video.play().catch(error => this.emit('error', String(error.message ?? error))); }
        emit(type, message) { if (this.isConnected)
            this.dispatchEvent(new CustomEvent('videoevent', { detail: { type, currentTime: Number.isFinite(this.video.currentTime) ? this.video.currentTime : 0, duration: Number.isFinite(this.video.duration) ? this.video.duration : 0, message }, bubbles: true, composed: true })); }
    }
    customElements.define('daisu-video', BrowserVideo);
}
