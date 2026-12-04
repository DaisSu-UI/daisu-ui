/** 宿主负责校验地址、权限、下载与写入；UI 不读取平台原生模块。 */
export type ImageSaveRequest = Readonly<{ url: string; index: number }>;
export type ImageSaveStatus =
  | 'saved'
  | 'download-started'
  | 'permission-denied'
  | 'download-failed'
  | 'save-failed'
  | 'unsupported'
  | 'invalid-source'
  | 'busy';
export type ImageSaveResult = Readonly<{ status: ImageSaveStatus }>;
export type ImageSaveAdapter = {
  /** 仅在用户点击保存后从后台线程调用；saved 必须代表已完成写入。 */
  save: (request: ImageSaveRequest) => ImageSaveResult | Promise<ImageSaveResult>;
};
export type ImageSaveResultEvent = ImageSaveRequest & { result: ImageSaveResult };

const statuses: readonly ImageSaveStatus[] = [
  'saved', 'download-started', 'permission-denied', 'download-failed',
  'save-failed', 'unsupported', 'invalid-source', 'busy',
];
/** 不把旧宿主的 true 或空响应解释为保存成功。 */
export function normalizeImageSaveResult(input: unknown): ImageSaveResult {
  const status = input && typeof input === 'object' && 'status' in input ? input.status : undefined;
  return { status: statuses.includes(status as ImageSaveStatus) ? status as ImageSaveStatus : 'save-failed' };
}
