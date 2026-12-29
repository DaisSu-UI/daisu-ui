/** Apply the browser filter to the mask through a rule that survives motion style updates. */
export function registerBackdropBlurElement() {
    const name = 'daisu-backdrop-blur';
    if (customElements.get(name))
        return;
    class BrowserBackdropBlur extends HTMLElement {
        static observedAttributes = ['blur-radius'];
        mask;
        rule;
        connectedCallback() {
            this.mask = this.closest('.ui-overlay') ?? undefined;
            if (!this.mask)
                return;
            this.rule = this.ownerDocument.createElement('style');
            this.append(this.rule);
            this.updateBlur();
        }
        disconnectedCallback() {
            this.mask?.removeAttribute('data-daisu-backdrop-blur');
            this.rule?.remove();
            this.mask = undefined;
            this.rule = undefined;
        }
        attributeChangedCallback() {
            this.updateBlur();
        }
        updateBlur() {
            if (!this.mask || !this.rule)
                return;
            const length = this.getAttribute('blur-radius') ?? '';
            if (/^\d+(?:\.\d+)?px$/.test(length)) {
                this.mask.setAttribute('data-daisu-backdrop-blur', length);
                this.rule.textContent = `.ui-overlay[data-daisu-backdrop-blur="${length}"] { backdrop-filter: blur(${length}); }`;
            }
            else {
                this.mask.removeAttribute('data-daisu-backdrop-blur');
                this.rule.textContent = '';
            }
        }
    }
    customElements.define(name, BrowserBackdropBlur);
}
