import { useDemoLocale } from '../demoLocale.js';
import { useEffect, useState } from '@lynx-js/react';
import { Switch, SwitchThumb, SwitchTrack } from '@lynx-js/lynx-ui';
import { Button, Cell, CellGroup, Slider } from '@daisu-ui/ui';
import { IconRoot } from '@daisu-ui/ui/primitives';
import { usePressState } from '@daisu-ui/ui/utils';
import { DemoGroup, ExampleBlock } from './shared.js';

const poem = '黄鹤断矶头，故人今在否？旧江山浑是新愁。欲买桂花同载酒，终不似，少年游。';
const starPath = 'm12 2 3 6.2 6.8 1-4.9 4.8 1.2 6.8L12 17.6l-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1Z';
const settingsPath = '<path d="m9 3-.7 2.2-2 .8-2.1-1-2 3.4L4 10v2l-1.8 1.6 2 3.4 2.1-1 2 .8L9 19h4l.7-2.2 2-.8 2.1 1 2-3.4L18 12v-2l1.8-1.6-2-3.4-2.1 1-2-.8L13 3Z"/><circle cx="11" cy="11" r="3"/>';

function SettingsIcon() {
  const { text: demoText } = useDemoLocale();
  const markup = (color: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22" fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round">${settingsPath}</svg>`;
  return <view className="demo-cell-settings"><IconRoot name="settings" color="var(--cso-ui-icon-primary)" render={({ paint }) => <svg content={demoText(markup(paint))} />} /></view>;
}

function DemoRatingStar({ label, score, selected, onSelect }: { label: string; score: number; selected: boolean; onSelect: (score: number) => void }) {
  const press = usePressState(true);
  return <view className={`demo-cell-star ${selected ? 'demo-cell-star-selected' : ''} ${press.pressed ? 'demo-cell-star-pressed' : ''}`} accessibility-element accessibility-traits="button" accessibility-label={`${label}：${score} 星`} {...press.events} bindtap={() => { 'background only'; onSelect(score); }}><IconRoot name="star" color={selected ? "var(--cso-ui-primary)" : "var(--cso-ui-icon-tertiary)"} render={({ paint }) => <svg content={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${starPath}" fill="${paint}" stroke="${paint}" stroke-linejoin="round"/></svg>`} />} /></view>;
}
function DemoRating({ label }: { label: string }) {
  const { text: demoText } = useDemoLocale();
  const [value, setValue] = useState(0);
  return <view className="demo-cell-rating">{[1, 2, 3, 4, 5].map(score => <DemoRatingStar key={score} label={demoText(label)} score={score} selected={score <= value} onSelect={setValue} />)}</view>;
}

function DemoSwitch() {
  const [checked, setChecked] = useState(false);
  const change = (next: boolean) => { 'background only'; setChecked(next); };
  return <view className="demo-cell-switch-wrap"><Switch className="demo-cell-switch" checked={checked} onChange={change} switchProps={{ 'accessibility-label': '自定义开关' }}><SwitchTrack className="demo-cell-switch-track" /><SwitchThumb className="demo-cell-switch-thumb" /></Switch></view>;
}

export function CellExample({ onHome, onButton }: { onHome: () => void; onButton: () => void }) {
  const { text: demoText, copy: demoCopy } = useDemoLocale();
  const [notice, setNotice] = useState(0);
  const showNotice = () => { 'background only'; setNotice(count => count + 1); };
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(0), 1500);
    return () => clearTimeout(timer);
  }, [notice]);
  return <view className="demo-cell-page">
    <DemoGroup title="组件类型">
      <ExampleBlock title="基本用法" noPadding><CellGroup><Cell title={demoText("标题文字")} value="内容" /><Cell title={demoText("标题文字")} description={demoText("描述信息")} value="内容" /></CellGroup></ExampleBlock>
      <ExampleBlock title="分组标题" noPadding><CellGroup title={demoText("交易管理")} value="内容"><Cell title={demoText("标题文字")} value="内容" /><Cell title={demoText("标题文字")} description={demoText(poem)} value="内容" /></CellGroup></ExampleBlock>
    </DemoGroup>
    <DemoGroup title="组件状态"><ExampleBlock title="点击事件" noPadding><Cell title={demoText("标题文字")} value="内容" clickable onTap={showNotice} className="demo-cell-clickable" /></ExampleBlock></DemoGroup>
    <DemoGroup title="组件变体">
      <ExampleBlock title="Placeholder" noPadding><CellGroup><Cell title={demoText("用户名")} placeholder={demoText("请输入用户名")} /><Cell title={demoText("手机号")} value="188****8888" placeholder={demoText("请输入手机号")} /><Cell title={demoText("左对齐")} placeholder={demoText("请输入内容")} valueAlign="left" /><Cell title={demoText("居中对齐")} placeholder={demoText("请输入内容")} valueAlign="center" /></CellGroup></ExampleBlock>
      <ExampleBlock title="页面跳转" noPadding><CellGroup><Cell title={demoText("帮助与反馈")} arrow onTap={onHome} /><Cell title={demoText("设置")} value="内容" arrow onTap={onButton} /></CellGroup></ExampleBlock>
      <ExampleBlock title="箭头方向" noPadding><CellGroup>{([{ title: '向上箭头', arrowDirection: 'up' }, { title: '向下箭头', arrowDirection: 'down' }, { title: '向左箭头', arrowDirection: 'left' }, { title: '默认箭头(向右)', arrowDirection: 'right' }] as const).map(item => <Cell key={item.arrowDirection} {...demoCopy(item)} arrow />)}</CellGroup></ExampleBlock>
    </DemoGroup>
    <DemoGroup title="组件样式">
      <ExampleBlock title="卡片风格" noPadding><CellGroup insert><Cell title={demoText("标题文字")} value="内容" /><Cell title={demoText("标题文字")} description={demoText("描述信息")} value="内容" /></CellGroup></ExampleBlock>
      <ExampleBlock title="图标" noPadding><CellGroup><Cell title={demoText("标题文字")} value="内容" icon={<SettingsIcon />} /><Cell title={demoText("标题文字")} value="内容" className="demo-cell-custom-icon-row" icon={<view className="demo-cell-custom-icon"><view className="demo-cell-note"><view /><view /></view></view>} /></CellGroup></ExampleBlock>
      <ExampleBlock title="大尺寸" noPadding><CellGroup><Cell title={demoText("标题文字")} value="内容" size="large" /><Cell title={demoText("标题文字")} value="内容" size="large" icon={<SettingsIcon />} arrow /><Cell title={demoText("标题文字")} description={demoText("描述信息")} value="内容" size="large" /></CellGroup></ExampleBlock>
      <ExampleBlock title="垂直居中" noPadding><CellGroup><Cell title={demoText("标题文字")} value="内容" center /><Cell title={demoText("标题文字")} description={demoText("描述信息")} value="内容" center /></CellGroup></ExampleBlock>
    </DemoGroup>
    <DemoGroup title="特殊样式">
      <ExampleBlock title="展示边框线" noPadding><CellGroup title={demoText("交易管理")} border><Cell title={demoText("标题文字")} value="内容" /><Cell title={demoText("标题文字")} description={demoText("这一个cell不想要边框")} value="内容" border={false} /><Cell title={demoText("标题文字")} description={demoText("描述信息")} value="内容" /></CellGroup></ExampleBlock>
      <ExampleBlock title="表单属性" noPadding><CellGroup border><Cell title={demoText("必填")} required><DemoRating label={demoText("必填评分")} /></Cell><Cell title={demoText("必填星号在右")} required markerSide="after"><DemoRating label={demoText("右侧标记评分")} /></Cell><Cell title={demoText("上下结构")} required markerSide="after" vertical><Slider defaultValue={0} /></Cell></CellGroup></ExampleBlock>
      <ExampleBlock title="设置宽度" noPadding><Cell title={demoText("标题文字")} description={demoText("这里是文字描述这里是文字描述这里是文字描述")} titleWidth="200px" value="内容" /></ExampleBlock>
      <ExampleBlock title="省略号显示" noPadding><CellGroup><Cell title={demoText("正常显示")} value="这是一段很长的文字内容，通常情况下会完整显示" /><Cell title={demoText("省略号显示")} value="这是一段很长的文字内容，当启用ellipsis属性时，超出部分将显示省略号" ellipsis /><Cell title={demoText("左对齐省略")} value="这是一段很长的文字内容，左对齐并启用省略号功能" valueAlign="left" ellipsis /></CellGroup></ExampleBlock>
      <ExampleBlock title="自定义内容" noPadding><CellGroup><Cell title={demoText("标题文字")} center><Button label={demoText("按钮")} size="small" variant="plain" onTap={showNotice} /></Cell><Cell title={demoText("标题文字")} center><DemoSwitch /></Cell><Cell title={demoText("标题文字")} arrow onTap={onHome}><text className="demo-cell-order">{demoText("订购")}</text></Cell><Cell title={<view className="demo-cell-custom-title"><text>{demoText("标题文字")}</text><text className="demo-cell-expiry">{demoText("25天后到期")}</text></view>} /></CellGroup></ExampleBlock>
    </DemoGroup>
    {notice ? <view className="demo-cell-toast" user-interaction-enabled={false}><text>{demoText("点击")}</text></view> : null}
  </view>;
}
