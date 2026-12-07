import { validateImageEditorSource } from '../imageEditorAdapter.js';
import type { ImageEditorExportRequest, ImageEditorResult, ImageEditorSource } from '../imageEditorAdapter.js';
import type { ImageEditorProcessorReply } from '../imageEditorBrowserBridge.js';
const tag = 'daisu-image-editor-processor';
const encode = (canvas: HTMLCanvasElement, type: 'png' | 'jpg', quality: number) => new Promise<Blob>((resolve, reject) => {
  canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')), type === 'png' ? 'image/png' : 'image/jpeg', quality);
});
/** Browser DOM stays in the host registration entry, outside native page execution. */
export function registerImageEditor() {
  if (typeof customElements === 'undefined' || customElements.get(tag)) return;
  class ImageProcessor extends HTMLElement {
    private owned = new Set<string>();
    private images = new Map<string, HTMLImageElement>();
    private picked = new Set<string>();
    private generation = 0;
    private picker?: HTMLInputElement;
    private cancelPick?: () => void;
    disconnectedCallback() {
      this.generation++; this.cancelPick?.(); this.picker?.remove();
      // Confirmed Blob URLs are caller-owned and remain valid after the editor closes.
      for (const uri of [...this.images.keys(), ...this.picked]) this.release(uri);
    }
    process({ id, method, params }: { id: number; method: string; params: Record<string, unknown> }) {
      const generation = this.generation;
      void this.execute(method, params).then(result => {
        if (generation !== this.generation || !this.isConnected) {
          if (method === 'media.image.prepare' && result && typeof result === 'object' && 'uri' in result) this.release(String(result.uri));
          if (method === 'media.image.export' && result && typeof result === 'object' && 'tempFilePath' in result) this.release(String(result.tempFilePath));
          return;
        }
        this.reply({ id, result });
      }, error => this.reply({ id, error: String(error instanceof Error ? error.message : error) }));
      return true;
    }
    private reply(detail: ImageEditorProcessorReply) {
      if (this.isConnected) this.dispatchEvent(new CustomEvent('processorreply', { detail, bubbles: true, composed: true }));
    }
    private release(uri: string) {
      if (!this.owned.delete(uri)) return;
      this.images.delete(uri); URL.revokeObjectURL(uri);
      this.picked.delete(uri);
    }
    private async execute(method: string, params: Record<string, unknown>): Promise<unknown> {
      if (method === 'media.image.release') { this.release(String(params.uri)); return null; }
      if (method === 'media.image.choose') return this.choose();
      if (method === 'media.image.export') return this.export(params as unknown as ImageEditorExportRequest);
      if (method !== 'media.image.prepare') throw new Error('Unsupported image editor operation');
      const uri = String(params.uri ?? '');
      const resolved = new URL(uri, document.baseURI);
      if (!uri || !['http:', 'https:', 'blob:'].includes(resolved.protocol) && !/^data:image\/(png|jpeg|webp|gif);/i.test(uri)) throw new Error('Unsupported image source');
      const response = await fetch(resolved.href);
      if (!response.ok) throw new Error(`Image download failed (${response.status})`);
      const blob = await response.blob();
      if (blob.size > 20 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(blob.type)) throw new Error('Use PNG/JPEG/WebP/GIF up to 20 MB');
      const original = URL.createObjectURL(blob), image = new Image();
      try {
        image.src = original; await image.decode();
        validateImageEditorSource({ uri, width: image.naturalWidth, height: image.naturalHeight });
        const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas unavailable');
        context.drawImage(image, 0, 0);
        // Browser image decoding applies EXIF orientation; freeze the first frame as PNG.
        const normalized = await encode(canvas, 'png', 1); canvas.width = canvas.height = 0;
        const preparedUri = URL.createObjectURL(normalized); this.owned.add(preparedUri);
        const prepared = new Image(); prepared.src = preparedUri;
        try { await prepared.decode(); } catch (error) { this.release(preparedUri); throw error; }
        this.images.set(preparedUri, prepared);
        return { uri: preparedUri, width: prepared.naturalWidth, height: prepared.naturalHeight } satisfies ImageEditorSource;
      } finally { URL.revokeObjectURL(original); if (this.picked.has(uri)) this.release(uri); }
    }
    private async export(request: ImageEditorExportRequest): Promise<ImageEditorResult> {
      const image = this.images.get(request.source.uri);
      if (!image) throw new Error('Prepared image expired');
      const { crop, output } = request;
      const rotatedWidth = request.rotation % 180 ? request.source.height : request.source.width;
      const rotatedHeight = request.rotation % 180 ? request.source.width : request.source.height;
      const canvas = document.createElement('canvas'); canvas.width = output.width; canvas.height = output.height;
      const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
      try {
        if (output.fileType === 'jpg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.scale(output.width / crop.width, output.height / crop.height); ctx.translate(-crop.x, -crop.y);
        ctx.translate(request.flipX ? rotatedWidth : 0, request.flipY ? rotatedHeight : 0);
        ctx.scale(request.flipX ? -1 : 1, request.flipY ? -1 : 1);
        ctx.translate(rotatedWidth / 2, rotatedHeight / 2); ctx.rotate(request.rotation * Math.PI / 180);
        ctx.drawImage(image, -request.source.width / 2, -request.source.height / 2);
        const blob = await encode(canvas, output.fileType, output.quality);
        const tempFilePath = URL.createObjectURL(blob); this.owned.add(tempFilePath);
        return { tempFilePath, width: output.width, height: output.height, fileType: output.fileType };
      } finally { canvas.width = canvas.height = 0; }
    }
    private choose(): Promise<{ uri: string } | null> {
      if (this.picker) return Promise.reject(new Error('Image picker is busy'));
      return new Promise(resolve => {
        const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/png,image/jpeg,image/webp,image/gif';
        const done = (uri: string | null) => { this.picker = undefined; this.cancelPick = undefined; input.remove(); resolve(uri ? { uri } : null); };
        input.onchange = () => { const file = input.files?.[0]; if (!file) return done(null);
          if (file.size > 20 * 1024 * 1024) return done(null);
          const uri = URL.createObjectURL(file); this.owned.add(uri); this.picked.add(uri); done(uri); };
        input.addEventListener('cancel', () => done(null), { once: true });
        this.picker = input; this.cancelPick = () => done(null); input.click();
      });
    }
  }
  customElements.define(tag, ImageProcessor);
}
