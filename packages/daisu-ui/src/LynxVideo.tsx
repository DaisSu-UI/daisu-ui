import { useEffect, useRef, useState } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import { Button } from './Button.js';
import { Slider } from './Slider.js';
import { useLocale } from './useLocale.js';
import { playableVideoUrl } from './nativeElementModel.js';
import type { VideoSignal } from './nativeElementModel.js';
import type { VideoProps } from './Video.js';

type VideoDetail = { current?: number; duration?: number; errorMsg?: string };

export function LynxVideo(props: VideoProps) {
  const { t } = useLocale();
  const node = useRef<NodesRef>(null);
  const progress = useRef({ currentTime: 0, duration: 0 });
  const [position, setPosition] = useState(progress.current);
  const [dragPosition, setDragPosition] = useState<number>();
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const poster = playableVideoUrl(props.poster ?? '');

  useEffect(() => {
    if (props.paused === undefined && !props.autoplay) return;
    node.current?.invoke({ method: (props.paused ?? !props.autoplay) ? 'pause' : 'play' }).exec();
  }, [props.paused, props.autoplay]);

  useEffect(() => {
    if (ready && typeof props.seekTime === 'number' && Number.isFinite(props.seekTime)) {
      node.current?.invoke({ method: 'seek', params: { position: Math.max(0, props.seekTime) } }).exec();
    }
  }, [ready, props.seekTime, props.seekToken]);

  useEffect(() => {
    const events = lynx.getJSModule('GlobalEventEmitter');
    const pause = () => {
      'background only';
      node.current?.invoke({ method: 'pause' }).exec();
    };
    events.addListener('host.pause', pause);
    return () => events.removeListener('host.pause', pause);
  }, []);

  const emit = (type: VideoSignal['type'], detail?: VideoDetail) => {
    'background only';
    const current = detail?.current ?? progress.current.currentTime;
    const length = detail?.duration ?? progress.current.duration;
    const currentTime = Number.isFinite(current) ? Math.max(0, current) : progress.current.currentTime;
    const duration = Number.isFinite(length) ? Math.max(0, length) : progress.current.duration;
    if (type === 'ready' || type === 'timeupdate') {
      progress.current = { currentTime, duration };
      setPosition(progress.current);
    }
    const signal = { type, currentTime, duration, message: detail?.errorMsg };
    props.onEvent?.(signal);
    if (type === 'error') props.onError?.(signal);
  };

  return <view className={`${props.className ?? ''} ui-lynx-video`} style={props.style} catchtap={props.onTap}>
    <video
      ref={node}
      className="ui-lynx-video-surface"
      src={props.src}
      loop={props.loop}
      muted={props.muted}
      accessibility-label={props.title}
      bindfirstframe={({ detail }) => {
        'background only';
        setReady(true);
        emit('ready', detail);
      }}
      bindplaying={({ detail }) => {
        'background only';
        setPlaying(true);
        emit('play', detail);
      }}
      bindpaused={({ detail }) => {
        'background only';
        setPlaying(false);
        emit('pause', detail);
      }}
      bindtimeupdate={({ detail }) => { 'background only'; emit('timeupdate', detail); }}
      bindended={({ detail }) => {
        'background only';
        setPlaying(false);
        emit('ended', detail);
      }}
      binderror={({ detail }) => {
        'background only';
        setPlaying(false);
        emit('error', detail);
      }}
    />
    {!ready && poster && <image className="ui-lynx-video-surface" src={poster} mode="aspectFit"
      user-interaction-enabled={false} native-interaction-enabled={false} />}
    {props.controls !== false && <view className="ui-lynx-video-controls">
      <Button size="small" tone="neutral" label={t(playing ? 'media.pauseVideo' : 'media.playVideo')}
        onTap={() => { 'background only'; node.current?.invoke({ method: playing ? 'pause' : 'play' }).exec(); }} />
      <view className="ui-lynx-video-progress">
        <Slider value={dragPosition ?? position.currentTime} min={0} max={position.duration || 1} step={0.1}
          disabled={position.duration <= 0} accessibilityLabel={t('media.videoProgress')}
          onChange={value => { 'background only'; if (typeof value === 'number') setDragPosition(value); }}
          onChangeEnd={value => {
            'background only';
            setDragPosition(undefined);
            if (typeof value === 'number') {
              setPosition(previous => ({ ...previous, currentTime: value }));
              node.current?.invoke({ method: 'seek', params: { position: value } }).exec();
            }
          }} />
      </view>
    </view>}
  </view>;
}
