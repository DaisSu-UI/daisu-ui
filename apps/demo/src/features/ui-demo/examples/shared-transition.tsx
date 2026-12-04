import { useState } from '@lynx-js/react';
import { Button, ConfigProvider, Icon, Segmented, Switch, Transition } from '@daisu-ui/ui';
import { SharedTransition } from '@daisu-ui/ui/motion';
import type { SharedTransitionEasing } from '@daisu-ui/ui/motion';
import { DemoNavbar } from '../DemoNavbar.js';
import { useDemoLocale } from '../demoLocale.js';
import lake from '../../../assets/demo-lake.jpg';
import landscape from '../../../assets/demo-landscape.jpg';
import moon from '../../../assets/demo-moon.jpg';
import panda from '../../../assets/demo-panda.jpg';
import capybara from '../../../assets/demo-capybara.jpg';
import redPanda from '../../../assets/demo-red-panda.jpg';
import './shared-transition.css';

const stories = [
  { id: 'lake', image: lake, title: '湖畔的慢时光', tag: '湖光 · 山色', description: '把忙碌留在身后，让目光停在水天相接的地方。' },
  { id: 'landscape', image: landscape, title: '走进山野之间', tag: '山野 · 旅途', description: '沿着山间的小路，遇见属于自己的风景。' },
  { id: 'moon', image: moon, title: '一起等月亮升起', tag: '夜色 · 星光', description: '当城市慢慢安静下来，抬头看看今晚的月亮。' },
  { id: 'panda', image: panda, title: '竹林里的朋友', tag: '自然 · 陪伴', description: '在安静的竹林里，遇见一份悠闲与自在。' },
  { id: 'capybara', image: capybara, title: '慢一点也很好', tag: '日常 · 松弛', description: '给生活留一点空白，享受此刻的安静。' },
  { id: 'red-panda', image: redPanda, title: '森林中的相遇', tag: '森林 · 探索', description: '带着好奇出发，发现藏在树影间的小惊喜。' },
] as const;

const curves = {
  default: undefined,
  linear: 'linear',
  easeOut: 'easeOut',
  bezier: [0.4, 0, 0.2, 1],
} satisfies Record<string, SharedTransitionEasing | undefined>;
type CurvePreset = keyof typeof curves;
const curveOptions = [
  { value: 'default', label: '默认' }, { value: 'linear', label: '匀速' },
  { value: 'easeOut', label: '减速' }, { value: 'bezier', label: '贝塞尔' },
] as const;

export function SharedTransitionExample({ onBack, statusBarHeight = 0 }: { onBack: () => void; statusBarHeight?: number }) {
  const { t } = useDemoLocale();
  const [selected, setSelected] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const [showImages, setShowImages] = useState(true);
  const [closing, setClosing] = useState(false);
  const [enterCurve, setEnterCurve] = useState<CurvePreset>('default');
  const [leaveCurve, setLeaveCurve] = useState<CurvePreset>('default');
  const header = (story: typeof stories[number], onReady?: () => void) => <>
    {showImages ? <image className="demo-shared-image" src={story.image} mode="aspectFill"
      defer-src-invalidation bindload={onReady} binderror={onReady} /> : null}
    <view className="demo-shared-heading">
      <text className="demo-shared-tag">{t(story.tag)}</text>
      <text className="demo-shared-title">{t(story.title)}</text>
      <text className="demo-shared-description" text-maxline="2" text-overflow="ellipsis">{t(story.description)}</text>
    </view>
  </>;
  return <ConfigProvider motion={{ reducedMotion: reduced }} style={{ width: '100%', height: '100%' }}>
    <view className="page ui-demo-page demo-shared-page">
      <DemoNavbar title="共享元素转场" onBack={onBack} statusBarHeight={statusBarHeight} />
      <scroll-view style={{ zIndex: 0 }} className="demo-shared-list" scroll-orientation="vertical" scroll-y
        user-interaction-enabled={!selected && !closing}>
        <view className="demo-shared-intro">
          <text className="demo-shared-eyebrow">DAISU MOTION</text>
          <text className="demo-shared-intro-title">{t('从卡片，走进风景')}</text>
          <text className="demo-shared-hint">{t('点击卡片展开详情，返回时缩回原位。试试滚动后打开另一张卡片。')}</text>
          <view className="demo-shared-option"><text>{t('减少动态效果')}</text><Switch value={reduced} onChange={event => { 'background only'; setReduced(event.value === true); }} /></view>
          <view className="demo-shared-option"><text>{t('显示图片')}</text><Switch value={showImages} onChange={event => { 'background only'; setShowImages(event.value === true); }} /></view>
          <view className="demo-shared-easing demo-shared-enter-curve"><text>{t('展开曲线')}</text>
            <Segmented value={enterCurve} options={curveOptions.map(option => ({ value: option.value, payload: t(option.label) }))}
              renderLabel={({ option }) => <text className="ui-segmented-label">{option.payload}</text>}
              onChange={option => { 'background only'; setEnterCurve(option.value as CurvePreset); }} />
          </view>
          <view className="demo-shared-easing demo-shared-leave-curve"><text>{t('收回曲线')}</text>
            <Segmented value={leaveCurve} options={curveOptions.map(option => ({ value: option.value, payload: t(option.label) }))}
              renderLabel={({ option }) => <text className="ui-segmented-label">{option.payload}</text>}
              onChange={option => { 'background only'; setLeaveCurve(option.value as CurvePreset); }} />
          </view>
          {enterCurve === 'bezier' || leaveCurve === 'bezier' ? <text className="demo-shared-curve-value">cubic-bezier(0.4, 0, 0.2, 1)</text> : null}
        </view>
        <view className="demo-shared-grid">{stories.map(story => <SharedTransition key={story.id} sourceClassName="demo-shared-card"
          className="ui-demo-page demo-shared-detail" sourceRadius={20} show={selected === story.id} waitForReady={showImages}
          easing={{ enter: curves[enterCurve], leave: curves[leaveCurve] }}
          onShowChange={show => { 'background only'; if (!closing) setSelected(show ? story.id : null); }}
          onAfterLeave={() => { 'background only'; setClosing(false); }}
          source={header(story)}>
          {({ entered, onReady }) => <>
            <scroll-view style={{ zIndex: 0 }} className="demo-shared-detail-scroll" scroll-orientation="vertical" scroll-y
              scroll-top={entered ? undefined : 0}
              user-interaction-enabled={entered}>
              {!showImages ? <Transition show={entered} name={[]} destroy={false}
                initial={{ height: '0px' }} enter={{ height: `${statusBarHeight + 56}px` }} exit={{ height: '0px' }}
                duration={{ enter: 160, leave: 120 }} style={{ flexShrink: 0 }} /> : null}
              {header(story, onReady)}
              <Transition show={entered} name="fade" duration={{ enter: 160, leave: 80 }} destroy={false}
                className="demo-shared-body">
                <text className="demo-shared-section-title">{t('在这里停留片刻')}</text>
                {[story.description, '放慢脚步，听一听风的声音。每一段旅程，都值得被认真记录。',
                  '不必急着抵达目的地，沿途的风景就是出发的意义。',
                  '向下滚动阅读，再点击返回。列表会保留刚才的位置，卡片也会回到它原来的地方。',
                  story.description].map((paragraph, index) => <text key={index} className="demo-shared-paragraph">{t(paragraph)}</text>)}
                <Button label={t('返回卡片')} onTap={() => { 'background only'; setClosing(true); setSelected(null); }} />
              </Transition>
            </scroll-view>
            <view className="demo-shared-back" style={{ top: `${statusBarHeight + 12}px`, opacity: entered ? 1 : 0 }}
              accessibility-element accessibility-traits="button" accessibility-label={t('返回卡片')}
              bindtap={() => { 'background only'; setClosing(true); setSelected(null); }}>
              <Icon name="left" size={22} color="#fff" />
            </view>
          </>}
        </SharedTransition>)}</view>
        <view style={{ height: '32px' }} />
      </scroll-view>
    </view>
  </ConfigProvider>;
}
