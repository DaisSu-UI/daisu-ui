import { useState } from '@lynx-js/react';
import { Button, Video } from '@daisu-ui/ui';
import type { VideoSignal } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';
import { useDemoLocale } from '../demoLocale.js';

export function VideoExample() {
  const { text } = useDemoLocale();
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [controls, setControls] = useState(true);
  const [seekToken, setSeekToken] = useState(0);
  const [revision, setRevision] = useState(0);
  const [event, setEvent] = useState<VideoSignal>({ type: 'pause', currentTime: 0, duration: 0 });
  const [error, setError] = useState('');
  const update = (value: VideoSignal) => {
    'background only';
    setEvent(value);
    if (value.type === 'play') setPaused(false);
    if (value.type === 'pause' || (value.type === 'ended' && !loop)) setPaused(true);
    if (value.type === 'ready') setError('');
  };
  return <DemoGroup title="原生视频播放">
    <ExampleBlock title="嵌入式播放器">
      <Video key={revision}
        src="https://media.w3.org/2010/05/sintel/trailer.mp4" paused={paused} muted={muted}
        loop={loop} controls={controls} seekTime={seekToken ? 10 : undefined} seekToken={seekToken}
        onEvent={update} onError={value => { 'background only'; setError(value.message ?? '视频播放失败'); }} />
      <text className="demo-native-status">{text(`${event.type} · ${event.currentTime.toFixed(1)} / ${event.duration.toFixed(1)} 秒`)}</text>
      <text className="demo-native-hint">{text('默认不自动播放，可使用系统控件拖动进度。返回上一页或切到后台后暂停。')}</text>
      {error ? <text className="demo-native-error">{text(error)}</text> : null}
    </ExampleBlock>
    <ExampleBlock title="播放控制"><view className="demo-native-actions">
      <Button size="small" label={text(paused ? '播放' : '暂停')} onTap={() => { 'background only'; setPaused(value => !value); }} />
      <Button size="small" label={text('跳到 10 秒')} onTap={() => { 'background only'; setSeekToken(value => value + 1); }} />
      <Button size="small" label={text(muted ? '开启声音' : '静音')} onTap={() => { 'background only'; setMuted(value => !value); }} />
      <Button size="small" label={text(loop ? '关闭循环' : '循环播放')} onTap={() => { 'background only'; setLoop(value => !value); }} />
      <Button size="small" label={text(controls ? '隐藏系统控件' : '显示系统控件')} onTap={() => { 'background only'; setControls(value => !value); }} />
      <Button size="small" label={text('重新加载')} onTap={() => { 'background only'; setPaused(true); setError(''); setRevision(value => value + 1); }} />
    </view></ExampleBlock>
  </DemoGroup>;
}
