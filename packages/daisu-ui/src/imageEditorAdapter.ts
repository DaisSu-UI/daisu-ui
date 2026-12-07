/** Source pixels must already have EXIF orientation baked in. uri is also used for preview. */
export type ImageEditorSource = Readonly<{ uri: string; width: number; height: number }>;
export type ImageEditorMode = 'auto' | 'browser' | 'app' | 'none';
export type ImageEditorResult = Readonly<{
  tempFilePath: string; width: number; height: number; fileType: 'png' | 'jpg';
}>;
/** Rotate clockwise, flip in rotated-image axes, then crop; units are source pixels. */
export type ImageEditorExportRequest = Readonly<{
  version: 1;
  source: ImageEditorSource;
  rotation: 0 | 90 | 180 | 270;
  flipX: boolean;
  flipY: boolean;
  crop: Readonly<{ x: number; y: number; width: number; height: number }>;
  output: Readonly<{ width: number; height: number; fileType: 'png' | 'jpg'; quality: number }>;
}>;
export type ImageEditorAdapter = {
  prepare: (request: { uri: string }) => Promise<ImageEditorSource>;
  export: (request: ImageEditorExportRequest) => Promise<ImageEditorResult>;
  /** Release only adapter-owned temporary files. Confirmed results belong to the caller. */
  release?: (uri: string) => void | Promise<void>;
  /** Optional system picker; null means the user cancelled. */
  chooseImage?: () => Promise<string | null>;
};
export type ImageEditorHostCall = (method: string, params: Record<string, unknown>) => Promise<unknown>;
const object = (input: unknown): Record<string, unknown> => {
  if (!input || typeof input !== 'object') throw new Error('Invalid image editor response');
  return input as Record<string, unknown>;
};
export function validateImageEditorSource(input: unknown): ImageEditorSource {
  const v = object(input);
  if (typeof v.uri !== 'string' || !v.uri.trim() || !Number.isInteger(v.width) || !Number.isInteger(v.height)
    || Number(v.width) <= 0 || Number(v.height) <= 0 || Number(v.width) * Number(v.height) > 24000000)
    throw new Error('Invalid image source (maximum 24 megapixels)');
  return { uri: v.uri, width: Number(v.width), height: Number(v.height) };
}
export function validateImageEditorResult(input: unknown, request: ImageEditorExportRequest): ImageEditorResult {
  const v = object(input);
  if (typeof v.tempFilePath !== 'string' || !v.tempFilePath.trim()
    || v.width !== request.output.width || v.height !== request.output.height || v.fileType !== request.output.fileType)
    throw new Error('Image export did not return the requested file and dimensions');
  return { tempFilePath: v.tempFilePath, width: Number(v.width), height: Number(v.height), fileType: v.fileType as 'png' | 'jpg' };
}
/** Use the application's request/reply bridge; this package does not assume a channel name. */
export function createImageEditorAdapter(call: ImageEditorHostCall): ImageEditorAdapter {
  const discard = async (value: unknown, key: string) => {
    if (value && typeof value === 'object' && typeof (value as Record<string, unknown>)[key] === 'string') {
      try { await call('media.image.release', { uri: (value as Record<string, unknown>)[key] }); } catch { /* host owner cleans up */ }
    }
  };
  return {
    async prepare(request) {
      const value = await call('media.image.prepare', request);
      try { return validateImageEditorSource(value); } catch (error) { await discard(value, 'uri'); throw error; }
    },
    async export(request) {
      const value = await call('media.image.export', { ...request });
      try { return validateImageEditorResult(value, request); } catch (error) { await discard(value, 'tempFilePath'); throw error; }
    },
    async release(uri) { await call('media.image.release', { uri }); },
    async chooseImage() {
      const value = await call('media.image.choose', {});
      if (value === null) return null;
      const uri = object(value).uri;
      if (typeof uri !== 'string' || !uri.trim()) throw new Error('Invalid image picker response');
      return uri;
    },
  };
}
export function imageEditorMode(mode: ImageEditorMode = 'auto', platform = ''): Exclude<ImageEditorMode, 'auto'> {
  return mode !== 'auto' ? mode : ['web', 'web-ssr', 'browser'].includes(platform.toLowerCase()) ? 'browser' : 'app';
}
