import { useDemoLocale } from '../demoLocale.js';
import { runOnMainThread, useEffect, useMainThreadRef, useState } from '@lynx-js/react';
import type { MainThread } from '@lynx-js/types';
import { Button, Icon, ConfigProvider, Switch, useConfigProvider } from '@daisu-ui/ui';
import { ButtonRoot, ButtonLabel, IconRoot } from '@daisu-ui/ui/primitives';
import { animateStyles } from '@daisu-ui/ui/motion';
import type { MotionStyleSnapshot } from '@daisu-ui/ui/motion';
import type { ButtonProps, ButtonSize, ButtonTone, ButtonVariant } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';

const types = [
  { tone: 'primary', label: '主要按钮' },
  { tone: 'success', label: '成功按钮' },
  { tone: 'info', label: '信息按钮' },
  { tone: 'warning', label: '一级警示' },
  { tone: 'alert', label: '二级警示' },
  { tone: 'danger', label: '危险按钮' },
] as const;

const glyphPaths = {
  delete: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  settings:
    '<path d="m9 3-1 3-3 1-2 3 2 2-1 3 3 2 1 3h4l1-3 3-1 2-3-2-2 1-3-3-2-1-3H9Z"/><circle cx="10" cy="11" r="3"/>',
  recycle: '<path d="m8 6 4-4 5 8M3 14l3-5 4 1M7 21H2l2-8m17-1 1 6h-9m5-8 4 2-1 5M7 18l-1 3 7 1"/>',
};

function FullMotionButton() {
  const { text: demoText } = useDemoLocale(),
    { motion } = useConfigProvider();
  const node = useMainThreadRef<MainThread.Element | null>(null),
    animation = useMainThreadRef<ReturnType<typeof animateStyles> | null>(null);
  const snapshot = useMainThreadRef<MotionStyleSnapshot>({ x: 0, scale: 1, opacity: 1 });
  const enabled = motion.enabled;
  const reduced = motion.reducedMotion;
  function play() {
    'main thread';
    animation.current?.stop();
    if (!node.current || !enabled) return;
    animation.current = animateStyles(
      node.current,
      reduced ? { opacity: [1, 0.65, 1] } : { x: [0, 48, 0], scale: [1, 1.08, 1], backgroundColor: ['#236fd4', '#a855f7', '#236fd4'] },
      { duration: reduced ? 0.24 : 1.1, ease: 'easeInOut' },
      snapshot.current,
    );
  }
  useEffect(
    () => () => {
      runOnMainThread(() => {
        'main thread';
        animation.current?.stop();
        animation.current = null;
        snapshot.current = { x: 0, scale: 1, opacity: 1 };
        node.current?.setStyleProperties({ transform: 'none', opacity: '1', 'background-color': '#236fd4' });
      })();
    },
    [enabled, reduced],
  );
  return (
    <ButtonRoot
      className="demo-motion-button"
      accessibilityLabel={demoText('播放完整 Motion 动画')}
      onTap={() => {
        'background only';
        runOnMainThread(play)();
      }}
      viewProps={{ 'main-thread:ref': node }}
    >
      <ButtonLabel className="demo-motion-button-label">
        {demoText('播放完整 Motion 动画')}
      </ButtonLabel>
    </ButtonRoot>
  );
}

function ButtonGlyph({
  name,
  tone = 'primary',
  variant = 'solid',
}: {
  name: keyof typeof glyphPaths;
  tone?: ButtonTone;
  variant?: ButtonVariant;
}) {
  const { text: demoText } = useDemoLocale();
  const paint = variant === 'solid' && tone !== 'info'
    ? `var(--cso-ui-on-${tone})`
    : tone === 'info' ? 'var(--cso-ui-font-primary)' : `var(--cso-ui-${tone === 'warning' ? 'warning-text' : tone})`;
  const [light, dark] = [paint, paint];
  const markup = (color: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphPaths[name]}</svg>`;
  return (
    <view className="demo-button-glyph">
      <IconRoot name="delete" color={light} render={({ paint }) => <svg className="ui-demo-icon-light" content={demoText(markup(paint))} />} />
      <IconRoot name="delete" color={dark} render={({ paint }) => <svg className="ui-demo-icon-dark" content={demoText(markup(paint))} />} />
    </view>
  );
}

function TypeRow({
  variant = 'solid',
  loading = false,
  ...props
}: Omit<ButtonProps, 'tone' | 'label'>) {
  const { text: demoText, copy: demoCopy } = useDemoLocale();
  return (
    <view className="demo-button-row">
      {types.map((item) => (
        <Button
          key={item.tone}
          {...demoCopy(item)}
          {...demoCopy(props)}
          variant={variant}
          loading={loading}
          label={demoText(loading ? '加载中' : variant === 'text' ? '按钮' : item.label)}
        />
      ))}
    </view>
  );
}

export function ButtonExample() {
  const { text: demoText, copy: demoCopy } = useDemoLocale();
  const [glassTaps, setGlassTaps] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  return (
    <view className="demo-button-page">
      <DemoGroup title="警示色与交互">
        <ExampleBlock title="按住查看按压色" description="按住查看反馈。一级警示使用红色，二级警示使用橙色；文字和浅底配色跟随明暗主题。">
          <view className="demo-button-row demo-warning-trial">
            <Button tone="warning" label={demoText('一级警示 warning')} />
            <Button tone="alert" label={demoText('二级警示 alert')} />
          </view>
        </ExampleBlock>
      </DemoGroup>
      <DemoGroup title="组件类型">
        <ExampleBlock title="类型">
          <TypeRow />
        </ExampleBlock>
      </DemoGroup>
      <DemoGroup title="组件状态">
        <ExampleBlock title="禁用">
          <TypeRow disabled />
        </ExampleBlock>
        <ExampleBlock title="加载">
          <view className="demo-button-subrow">
            <TypeRow loading />
          </view>
          <view className="demo-button-subrow">
            <view className="demo-button-row">
              {(['success', 'warning', 'alert', 'danger', 'info'] as const).map((tone) => (
                <Button key={tone} tone={tone} variant="plain" loading label={demoText('加载中')} />
              ))}
            </view>
          </view>
        </ExampleBlock>
        <ExampleBlock title="变体禁用">
          <view className="demo-button-row">
            {types.map((item, index) => (
              <Button
                key={item.tone}
                {...demoCopy(item)}
                variant={index < 2 ? 'plain' : index < 4 ? 'dashed' : 'text'}
                disabled
              />
            ))}
          </view>
        </ExampleBlock>
      </DemoGroup>
      <DemoGroup title="组件变体">
        {(
          [
            { title: '镂空', variant: 'plain' },
            { title: '虚线', variant: 'dashed' },
            { title: '柔和', variant: 'soft' },
            { title: '柔和描边', variant: 'subtle' },
            { title: '文字', variant: 'text' },
          ] as const
        ).map((item) => (
          <ExampleBlock key={item.variant} title={item.title}>
            <TypeRow variant={item.variant} />
          </ExampleBlock>
        ))}
      </DemoGroup>
      <DemoGroup title="组件样式">
        <ExampleBlock title="尺寸">
          <view className="demo-button-row">
            {(
              [
                { size: 'mini', label: '迷你按钮' },
                { size: 'small', label: '小型按钮' },
                { size: 'medium', label: '普通按钮' },
                { size: 'large', label: '大型按钮' },
              ] as const
            ).map((item) => (
              <Button key={item.size} {...demoCopy(item)} />
            ))}
          </view>
        </ExampleBlock>
        <ExampleBlock title="细边框与圆角">
          <view className="demo-button-subrow">
            <TypeRow variant="plain" hairline />
          </view>
          <view className="demo-button-subrow">
            <TypeRow variant="plain" hairline round />
          </view>
        </ExampleBlock>
        <ExampleBlock title="圆角对比">
          <view className="demo-button-subrow">
            <TypeRow variant="plain" round />
          </view>
          <view className="demo-button-subrow">
            <TypeRow variant="dashed" round />
          </view>
        </ExampleBlock>
      </DemoGroup>
      <DemoGroup title="特殊样式">
        <ExampleBlock
          title="Liquid Glass"
          description="iOS 26+ 且宿主支持时显示原生液态玻璃；Android 使用背景模糊，H5 使用半透明样式。"
        >
          <view className="demo-button-glass-backdrop">
            <view className="demo-button-row">
              <Button
                label={demoText('玻璃按钮')}
                effect="glass"
                tone="info"
                round
                onTap={() => {
                  'background only';
                  setGlassTaps((value) => value + 1);
                }}
              />
              <Button
                effect="glass"
                tone="info"
                round
                icon={<Icon name="left" size={24} />}
                accessibilityLabel={demoText('返回')}
                onTap={() => {
                  'background only';
                  setGlassTaps((value) => value + 1);
                }}
              />
              <Button label={demoText('禁用')} effect="glass" tone="info" round disabled />
              <Button label={demoText('加载中')} effect="glass" tone="info" round loading />
            </view>
            <text className="demo-button-glass-count">
              {demoText('点击次数')}: {glassTaps}
            </text>
          </view>
        </ExampleBlock>
        <ExampleBlock title="custom-class 阴影">
          <TypeRow className="demo-button-shadow" />
        </ExampleBlock>
        <ExampleBlock
          title="Primitives 与完整 Motion"
          description="自定义按钮结构，使用完整 Motion 的位移、缩放和颜色关键帧；动画逐帧运行在主线程。"
        >
          <ConfigProvider motion={{ reducedMotion }}>
            <view className="demo-motion-stage">
              <FullMotionButton />
            </view>
          </ConfigProvider>
          <view className="demo-motion-option">
            <text>{demoText('减少动态效果')}</text>
            <Switch
              size={20}
              value={reducedMotion}
              onChange={({ value }) => {
                'background only';
                setReducedMotion(value === true);
              }}
            />
          </view>
        </ExampleBlock>
      </DemoGroup>
      <DemoGroup title="内容形态">
        <ExampleBlock title="文本按钮">
          <view className="demo-button-row">
            <Button label={demoText('默认按钮')} />
            <Button label={demoText('成功按钮')} tone="success" />
          </view>
        </ExampleBlock>
        <ExampleBlock title="纯图标按钮">
          {(['solid', 'plain', 'plain', 'solid'] as const).map((variant, row) => (
            <view key={row} className="demo-button-subrow">
              <view className="demo-button-row">
                {types.map((item, index) => (
                  <Button
                    key={item.tone}
                    tone={item.tone}
                    variant={variant}
                    round={row > 1}
                    size={
                      row === 3
                        ? (['large', 'medium', 'small', 'mini', 'small'] as ButtonSize[])[index]
                        : 'medium'
                    }
                    icon={<ButtonGlyph name="delete" tone={item.tone} variant={variant} />}
                    accessibilityLabel={`删除（${item.label}）`}
                  />
                ))}
              </view>
            </view>
          ))}
        </ExampleBlock>
        <ExampleBlock title="图文按钮">
          <view className="demo-button-row">
            {(
              [
                { name: 'download', label: '下载', size: 'medium' },
                { name: 'settings', label: '设置', size: 'medium' },
                { name: 'recycle', label: '可回收', size: 'medium' },
                { name: 'download', label: '下载', size: 'small' },
                { name: 'settings', label: '设置', size: 'small' },
                { name: 'download', label: '下载', size: 'large' },
                { name: 'settings', label: '设置', size: 'large' },
              ] as const
            ).map((item, index) => (
              <Button
                key={index}
                label={demoText(item.label)}
                size={item.size}
                icon={<ButtonGlyph name={item.name} />}
              />
            ))}
          </view>
        </ExampleBlock>
      </DemoGroup>
      <DemoGroup title="布局能力">
        <ExampleBlock title="块级按钮">
          <view className="demo-button-blocks">
            {types.map((item) => (
              <Button key={item.tone} {...demoCopy(item)} block size="large" />
            ))}
          </view>
        </ExampleBlock>
        <ExampleBlock title="块级圆角组合">
          <view className="demo-button-blocks">
            <Button label={demoText('主要按钮')} block size="large" round disabled />
            <Button label={demoText('主要按钮')} block size="large" round />
            <Button label={demoText('主要按钮')} block size="large" round loading />
            <Button label={demoText('信息按钮')} tone="info" block size="large" round disabled />
            <Button label={demoText('信息按钮')} tone="info" block size="large" round />
          </view>
        </ExampleBlock>
      </DemoGroup>
    </view>
  );
}
