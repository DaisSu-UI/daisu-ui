import type { ElementMode } from './nativeElementBackend.js';
import type { CSSProperties } from '@lynx-js/types';
import { VideoRoot, VideoSurface, VideoFrame, VideoFallback } from './primitives/Video.js';
import { LynxVideo } from './LynxVideo.js';
import type { VideoSignal } from './nativeElementModel.js';
export type { VideoSignal } from './nativeElementModel.js';
export type VideoProps = {
  src: string;
  mode?: ElementMode;
  poster?: string;
  title?: string;
  onTap?: () => void;
  /** 浏览器未处于全屏时的 Escape 请求，预览弹层用它关闭自身。 */
  onEscape?: () => void;
  autoplay?: boolean;
  paused?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  seekTime?: number;
  /** 每次定位请求递增，允许重复跳到同一秒。 */
  seekToken?: number;
  className?: string;
  style?: CSSProperties;
  onEvent?: (event: VideoSignal) => void;
  onError?: (event: VideoSignal) => void;
};
/** 嵌入式视频，默认自动选择浏览器或已注册的原生后端。默认不自动播放；切换页面/返回后台由宿主暂停。 */
export function Video(props: VideoProps) {
  return <VideoRoot {...props} render={({ config, src, valid, official, handleEvent, mode }) => {
    if (mode === 'none' || !valid) {
      return <VideoFrame className={`ui-native-element-fallback ${props.className ?? ''}`} style={props.style}>
        <VideoFallback>{valid ? '当前环境未提供视频播放能力，请检查宿主扩展或浏览器注册' : '请提供有效的 HTTP(S) 视频地址'}</VideoFallback>
      </VideoFrame>;
    }
    const className = `ui-video ${props.className ?? ''}`;
    const style: CSSProperties = { width: '100%', height: '220px', ...props.style };
    return official
      ? <LynxVideo key={src} {...props} src={src} className={className} style={style} />
      : <VideoSurface className={className} style={style} video-config={config} bindvideoevent={handleEvent} catchtap={props.onTap} />;
  }} />;
}
