import type { VideoPreviewOptions, VideoPreviewProps } from "./VideoPreview.jsx";
/** Each hook owns one explicitly mounted preview, with no global selector state. */
export declare function useVideoPreview(defaults?: Partial<VideoPreviewOptions>): {
    props: VideoPreviewProps;
    previewVideo: (video: VideoPreviewOptions) => void;
    closeVideoPreview: () => void;
};
