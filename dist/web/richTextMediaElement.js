import { resolveLocale, translate, zhCN } from '../locale.js';
const tagName = 'daisu-rich-media';
const css = `:host{display:block;max-width:100%;font:inherit;color:inherit}video{display:block;width:100%;height:100%;object-fit:contain;background:#000}audio{display:none}button{display:block;box-sizing:border-box;width:100%;height:24px;padding:0 12px;border:1px solid var(--cso-ui-line,#e5e6eb);border-radius:4px;font:inherit;line-height:22px;text-align:left;color:inherit;background:var(--cso-ui-rich-text-image-state-bg,var(--cso-ui-surface-muted,#f2f3f5));cursor:pointer}.error{display:block;color:var(--cso-ui-text-muted,#4e5369);font:inherit}`;
const finiteTime = (n) => Number.isFinite(n) && n >= 0 ? n : 0;
/** Browser-only registration. Importing this module does not read DOM globals. */
export function registerRichTextMedia() {
    if (customElements.get(tagName))
        return;
    const previews = [];
    class RichTextMediaElement extends HTMLElement {
        static observedAttributes = ['media-config'];
        config;
        locale = zhCN;
        text(key) { return translate(this.locale, key); }
        media;
        button;
        cleanup;
        version = 0;
        source = 0;
        wantsPlay = false;
        failed = false;
        pendingSeek;
        seekTimer;
        seekAttempts = 0;
        rendered = '';
        constructor() { super(); this.attachShadow({ mode: 'open' }); }
        connectedCallback() { this.configure(); }
        attributeChangedCallback() { if (this.isConnected)
            this.configure(); }
        disconnectedCallback() {
            // React may move an existing element within the same document.
            queueMicrotask(() => { if (!this.isConnected)
                this.dispose(); });
        }
        url(value) {
            if (typeof value !== 'string' || !value || /[\u0000-\u0020\u007f\\]/.test(value))
                return '';
            try {
                const url = new URL(value, this.ownerDocument.baseURI);
                return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
            }
            catch {
                return '';
            }
        }
        configure() {
            const raw = this.getAttribute('media-config') || '';
            if (raw === this.rendered && this.media)
                return;
            let input;
            try {
                input = JSON.parse(raw);
            }
            catch {
                this.dispose();
                return;
            }
            if (!input || !['audio', 'video'].includes(input.type) || !Array.isArray(input.sources)) {
                this.dispose();
                return;
            }
            const sources = input.sources.slice(0, 16).filter(src => !!this.url(src));
            const next = { locale: input.locale && typeof input.locale === 'object' ? input.locale : undefined, id: typeof input.id === 'string' ? input.id : '', type: input.type, sources,
                title: typeof input.title === 'string' ? input.title : '', poster: this.url(input.poster), loop: input.loop === true, muted: input.muted === true, preview: input.preview === true };
            this.locale = resolveLocale(next.locale);
            if (this.media && JSON.stringify({ ...this.config, locale: undefined }) === JSON.stringify({ ...next, locale: undefined })) {
                this.config = next;
                this.rendered = raw;
                this.updateButton();
                const error = this.shadowRoot?.querySelector('.error');
                if (error)
                    error.textContent = `${next.title || this.text('media.label')} ×`;
                return;
            }
            this.dispose();
            this.config = next;
            this.rendered = raw;
            const style = this.ownerDocument.createElement('style');
            style.textContent = css;
            const media = this.ownerDocument.createElement(input.type);
            this.shadowRoot.replaceChildren(style, media);
            this.media = media;
            this.failed = false;
            this.source = 0;
            this.pendingSeek = undefined;
            this.cleanup = new AbortController();
            const options = { signal: this.cleanup.signal };
            if (this.config.preview) {
                previews.push(this);
                this.ownerDocument.addEventListener('keydown', event => { if (event.key === 'Escape' && !this.ownerDocument.fullscreenElement && previews[previews.length - 1] === this) {
                    event.stopImmediatePropagation();
                    this.emit('close');
                } }, options);
            }
            media.preload = 'metadata';
            media.loop = this.config.loop;
            media.muted = this.config.muted;
            if (media instanceof HTMLVideoElement) {
                media.controls = true;
                media.playsInline = true;
                media.poster = this.config.poster || '';
                media.title = this.config.title;
            }
            else {
                const button = this.ownerDocument.createElement('button');
                button.type = 'button';
                this.button = button;
                this.shadowRoot.append(button);
                button.addEventListener('click', () => { if (media.paused)
                    this.playMedia();
                else
                    this.pauseMedia(); }, options);
                this.updateButton();
            }
            for (const kind of ['play', 'pause', 'ended', 'timeupdate']) {
                media.addEventListener(kind, () => {
                    if (!this.isConnected || this.failed)
                        return;
                    if (kind === 'play')
                        this.wantsPlay = true;
                    if (kind === 'pause' || kind === 'ended')
                        this.wantsPlay = false;
                    this.updateButton();
                    this.emit(kind);
                }, options);
            }
            for (const event of ['loadedmetadata', 'loadeddata', 'durationchange', 'canplay', 'progress']) {
                media.addEventListener(event, () => { this.applySeek(); this.emit('timeupdate'); }, options);
            }
            media.addEventListener('seeked', () => {
                if (this.pendingSeek !== undefined && Math.abs(media.currentTime - this.seekTarget()) <= 0.1)
                    this.finishSeek();
                else
                    this.applySeek();
                this.emit('timeupdate');
            }, options);
            media.addEventListener('error', () => {
                if (!this.isConnected || this.failed)
                    return;
                if (this.source + 1 < this.config.sources.length) {
                    const resume = this.wantsPlay;
                    this.source++;
                    this.setSource();
                    if (resume)
                        this.playMedia();
                }
                else
                    this.fail(media.error?.message || this.text('media.failed'), true);
            }, options);
            const pause = () => { this.pauseMedia(); };
            this.ownerDocument.addEventListener('visibilitychange', () => { if (this.ownerDocument.hidden)
                pause(); }, options);
            this.ownerDocument.defaultView?.addEventListener('pagehide', pause, options);
            if (!sources.length)
                this.fail(this.text('media.noSource'), true);
            else
                this.setSource();
        }
        updateButton() {
            if (!this.button || !this.media || !this.config)
                return;
            this.button.textContent = `${this.media.paused ? '▶' : 'Ⅱ'} ${this.config.title || this.text('media.playAudio')}`;
            this.button.setAttribute('aria-pressed', String(!this.media.paused));
        }
        emit(kind, extra = {}) {
            if (!this.config || !this.isConnected || (kind === 'timeupdate' && this.media?.seeking))
                return;
            const detail = { kind, id: this.config.id, type: this.config.type,
                src: this.config.sources[this.source] || '', currentTime: finiteTime(this.media?.currentTime || 0),
                duration: finiteTime(this.media?.duration || 0), ...extra };
            this.dispatchEvent(new CustomEvent('mediaevent', { detail, bubbles: true, composed: true }));
        }
        fail(message, fatal, code) {
            if (fatal) {
                this.finishSeek();
                this.failed = true;
                this.wantsPlay = false;
                this.media?.pause();
                const error = this.ownerDocument.createElement('span');
                error.className = 'error';
                error.textContent = `${this.config?.title || this.text('media.label')} ×`;
                error.setAttribute('role', 'status');
                const style = this.shadowRoot.querySelector('style');
                this.shadowRoot.replaceChildren(style, error);
            }
            this.emit('error', { message, fatal, code });
        }
        setSource() {
            if (!this.media || !this.config)
                return;
            this.media.src = this.url(this.config.sources[this.source]);
            this.media.load();
        }
        /** UI methods return whether the instruction was accepted, not playback success. */
        playMedia() {
            if (!this.media || !this.isConnected || this.failed)
                return false;
            const media = this.media, version = this.version;
            this.wantsPlay = true;
            try {
                void media.play().then(() => {
                    if (version !== this.version || !this.isConnected || !this.wantsPlay)
                        media.pause();
                }).catch((reason) => {
                    if (version !== this.version || !this.isConnected || !this.wantsPlay)
                        return;
                    const error = reason;
                    if (error.name === 'AbortError')
                        return;
                    this.wantsPlay = false;
                    // Autoplay restrictions can be retried by tapping the native player.
                    this.fail(error.message || this.text('media.playFailed'), false, 'PLAY_REJECTED');
                });
            }
            catch (error) {
                this.wantsPlay = false;
                this.fail(String(error), false);
            }
            return true;
        }
        pauseMedia() {
            if (!this.media || !this.isConnected || this.failed)
                return false;
            this.wantsPlay = false;
            this.media.pause();
            return true;
        }
        seekMedia({ seconds }) {
            if (!this.media || !this.isConnected || this.failed || !Number.isFinite(seconds) || seconds < 0)
                return false;
            this.finishSeek();
            this.pendingSeek = seconds;
            this.seekAttempts = 0;
            // Some engines accept currentTime before they can actually seek. Keep the
            // request until seeked confirms it, and retry as metadata/buffers arrive.
            this.seekTimer = setTimeout(() => {
                this.finishSeek();
                if (this.isConnected)
                    this.fail(this.text('media.seekFailed'), false, 'SEEK_FAILED');
            }, 10000);
            this.applySeek();
            if (this.pendingSeek === undefined)
                this.emit('timeupdate');
            return true;
        }
        seekTarget() {
            const seconds = this.pendingSeek || 0, duration = this.media?.duration;
            return duration !== undefined && Number.isFinite(duration) ? Math.min(seconds, duration) : seconds;
        }
        applySeek() {
            const media = this.media;
            if (this.pendingSeek === undefined || !media || !media.readyState || media.seeking || this.failed)
                return;
            const target = this.seekTarget();
            if (Math.abs(media.currentTime - target) <= 0.1) {
                this.finishSeek();
                return;
            }
            if (++this.seekAttempts > 8)
                return;
            try {
                media.currentTime = target;
            }
            catch { /* retry when metadata/buffers advance */ }
        }
        finishSeek() {
            if (this.seekTimer !== undefined)
                clearTimeout(this.seekTimer);
            this.seekTimer = undefined;
            this.pendingSeek = undefined;
        }
        dispose() {
            const index = previews.indexOf(this);
            if (index >= 0)
                previews.splice(index, 1);
            this.version++;
            this.wantsPlay = false;
            this.cleanup?.abort();
            this.cleanup = undefined;
            if (this.media) {
                this.media.pause();
                this.media.removeAttribute('src');
                this.media.load();
            }
            this.media = undefined;
            this.button = undefined;
            this.config = undefined;
            this.rendered = '';
            this.finishSeek();
        }
    }
    customElements.define(tagName, RichTextMediaElement);
}
