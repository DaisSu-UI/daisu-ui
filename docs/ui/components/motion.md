# 完整 Motion

使用完整 @lynx-js/motion，未使用 Motion Mini。@daisu-ui/ui/motion 导出官方数值、颜色、关键帧、序列、派生值和样式绑定 API，以及 Daisu 的按压组合 Hook。官方 API 在主线程调用；不提供浏览器 motion.div、hover、scroll 等未经 Lynx 适配的 API。主线程每帧更新不经过 React 状态。元素动画使用 animateStyles：由完整 Motion 插值并通过 Lynx setStyleProperties 写入，避开官方 DOM 适配器在 H5 上的 instanceof 差异。官方 animate 的 MotionValue / 数值 / 对象 / 序列接口继续完整导出；不要把浏览器 DOM 手势 API 当成 Lynx 能力。

```tsx
import { SharedTransition, animateStyles, usePressMotion, animate, stagger, motionValue, spring, springValue, mix, progress, mapValue, clamp, transformValue, styleEffect, useMotionValueRef, useMotionValueRefEvent } from '@daisu-ui/ui/motion';
```

## 共享元素转场

### 卡片展开详情与返回

SharedTransition 从 @daisu-ui/ui/motion 导入，其他组件从 @daisu-ui/ui 导入。仅适用于同一个 LynxView 内，RootPortalHost 放在无变换、无裁剪的页面根部。source 保持挂载，点击请求 onShowChange(true)，过渡层始终覆盖源卡片；源节点保持绘制以避免返回时重新解码和透明度交接闪烁。返回前重新测量；源节点不存在或移出视口时降级淡出。source 与详情的图片、标题和内边距应一致，详情滚动容器在 entered=false 时设置 scroll-top=0；entered 可用于正文淡入。默认进入 400ms、退出 300ms，使用主线程 Motion 和非对称缓动。easing 可传 linear/easeIn/easeOut/easeInOut、四元贝塞尔数组，或 { enter, leave } 分别设置；未设置的方向保持默认展开 [0.22,1,0.36,1]、收回 [0.32,0,0.2,1]。数组必须恰好四个有限数字且全部在 [0,1]，避免越界回弹露出源卡片；非法值按方向回退默认值，不影响另一方向。duration/easing 在每次动画启动时读取，运行中修改不会重启动画，下次转场生效。支持中断、卸载和 ConfigProvider 减少动态效果。只插值单个过渡层的尺寸、位移和圆角，不缩放文字；图片使用 defer-src-invalidation 保留已解码帧；waitForReady=true 时，children 获得的 onReady 应绑定详情图 bindload/binderror，准备期间保留源卡片，最长等待 1200ms。尺寸动画仍有布局开销，不能把该效果等同于原生 Activity、地图或视频共享转场。

```tsx
import { useState } from '@lynx-js/react';

import { RootPortalHost, Transition, Button } from '@daisu-ui/ui';

const cover = 'cover.jpg';

const [show, setShow] = useState(false);

<RootPortalHost>
  <SharedTransition
    show={show}
    onShowChange={setShow}
    sourceRadius={20}
    duration={{ enter: 400, leave: 300 }}
    easing={{ enter: [0.22, 1, 0.36, 1], leave: 'easeInOut' }}
    waitForReady
    source={
      <view>
        <image
          defer-src-invalidation
          src={cover}
          style={{ width: '100%', aspectRatio: 1.65 }}
        />
        <text>湖畔的慢时光</text>
      </view>
    }
  >
    {({ entered, onReady }) => (
      <view>
        <image
          defer-src-invalidation
          bindload={onReady}
          binderror={onReady}
          src={cover}
          style={{ width: '100%', aspectRatio: 1.65 }}
        />
        <text>湖畔的慢时光</text>
        <Transition show={entered} name="fade">
          <text>详情内容</text>
        </Transition>
        <Button
          label="返回"
          onTap={() => {
            'background only';
            setShow(false);
          }}
        />
      </view>
    )}
  </SharedTransition>
</RootPortalHost>
```

## 元素动画

### 跨端样式写入

animateStyles 的 duration 使用秒；返回完整 Motion 的播放控制器。snapshot 须来自主线程 ref，以便中断后从当前位置继续；关闭或卸载停止旧控制器。Presence 与按压反馈复用这一条路径。

```tsx
import { useMainThreadRef } from '@lynx-js/react';

import type { MainThread } from '@lynx-js/types';

import type { MotionStyleSnapshot } from '@daisu-ui/ui/motion';

const node = useMainThreadRef<MainThread.Element | null>(null);

const snapshot = useMainThreadRef<MotionStyleSnapshot>({ x: 0, scale: 1 });

function play() {
  'main thread';
  if (node.current)
    animateStyles(
      node.current,
      {
        x: [0, 48, 0],
        scale: [1, 1.08, 1],
        backgroundColor: ['#236fd4', '#a855f7', '#236fd4'],
      },
      { duration: 1.1 },
      snapshot.current,
    );
}

<view
  main-thread:ref={node}
  main-thread:bindtap={play}
  style={{ width: '180px', height: '44px', backgroundColor: '#236fd4' }}
>
  <text>播放</text>
</view>
```

## 按压反馈

### Primitive 与完整 Motion 组合

usePressMotion 返回主线程 ref 和触摸处理器；释放及取消回弹，重复 move 不重启动画，卸载停止动画。动画使用根节点的 transform / opacity，业务位移与透明度放在外层。motion.enabled=false 完全关闭反馈；motion.reducedMotion=true 使用 100ms 透明度反馈，不再缩放或弹跳。

```tsx
import { ButtonRoot, ButtonLabel } from '@daisu-ui/ui/primitives';

const press = usePressMotion(true);

<ButtonRoot
  viewProps={press}
  className="custom-motion-button"
  accessibilityLabel="确认"
>
  <ButtonLabel>确认</ButtonLabel>
</ButtonRoot>
```

## 进出动画

### 完整 Motion Presence

initial 使用原生 CSS 属性；enter/exit 接收 Motion targets。动画完成后调用生命周期；中断和卸载取消旧结果。主线程完成后回到后台提交隐藏状态；不使用固定定时器猜测动画完成。

```tsx
import { Presence } from '@daisu-ui/ui/primitives';

const [show, setShow] = useState(true);

<Button
  label="切换"
  onTap={() => {
    'background only';
    setShow((old) => !old);
  }}
/>
<Presence
  show={show}
  initial={{ opacity: 0, transform: 'scale(.9)' }}
  enter={{ opacity: 1, transform: 'scale(1)' }}
  exit={{ opacity: 0, transform: 'scale(.9)' }}
  duration={240}
  style={{ width: '160px', height: '80px' }}
>
  <text>内容</text>
</Presence>
```

## Attributes 属性

### SharedTransition

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| show | 是否显示 | `boolean` | 必填 |
| source | Keep the source mounted; match its image/header in the detail for a seamless handoff. | `ReactNode` | 必填 |
| children | 自定义内容 | `ReactNode \| ((state: { entered: boolean; onReady: () => void }) => ReactNode)` | 必填 |
| sourceClassName | sourceClassName 配置 | `string` | `''` |
| className | 根节点自定义类名 | `string` | `''` |
| sourceStyle | sourceStyle 配置 | `CSSProperties` | — |
| sourceRadius | sourceRadius 配置 | `number` | `16` |
| waitForReady | Call children.onReady from the hero image load/error event before taking over the source. | `boolean` | `false` |
| duration | 动画或显示时长，单位 ms | `number \| { enter: number; leave: number }` | — |
| easing | One curve for both directions, or independent overrides. Bezier coordinates must be in [0, 1]. | `SharedTransitionEasingConfig` | — |
| zIndex | 浮层层级 | `number` | `100` |

### animateStyles

```ts
animateStyles(node: MainThread.Element, targets: MotionStyles, options?: StyleMotionOptions, snapshot?: MotionStyleSnapshot): ReturnType<typeof animate>
```

### usePressMotion

```ts
usePressMotion(enabled?: boolean): { 'main-thread:ref': import("@lynx-js/react").MainThreadRef<MainThread.Element | null>; 'main-thread:bindtouchstart': () => void; 'main-thread:bindtouchend': () => void; 'main-thread:bindtouchcancel': () => void; 'main-thread:bindtouchmove': () => void; }
```

### animate

```ts
animate(sequence: import("framer-motion/dom").AnimationSequence, options?: import("framer-motion/dom").SequenceOptions): import("motion-dom").AnimationPlaybackControlsWithThen
animate(value: string, keyframes: import("motion-dom").DOMKeyframesDefinition, options?: import("motion-dom").AnimationOptions): import("motion-dom").AnimationPlaybackControlsWithThen
animate(value: string | import("motion-dom").MotionValue<string>, keyframes: string | import("motion-dom").UnresolvedValueKeyframe<string>[], options?: import("motion-dom").ValueAnimationTransition<string>): import("motion-dom").AnimationPlaybackControlsWithThen
animate(value: number | import("motion-dom").MotionValue<number>, keyframes: number | import("motion-dom").UnresolvedValueKeyframe<number>[], options?: import("motion-dom").ValueAnimationTransition<number>): import("motion-dom").AnimationPlaybackControlsWithThen
animate<V extends string | number>(value: V | import("motion-dom").MotionValue<V>, keyframes: V | import("motion-dom").UnresolvedValueKeyframe<V>[], options?: import("motion-dom").ValueAnimationTransition<V>): import("motion-dom").AnimationPlaybackControlsWithThen
animate<O extends {}>(object: O | O[], keyframes: import("framer-motion/dom").ObjectTarget<O>, options?: import("motion-dom").AnimationOptions): import("motion-dom").AnimationPlaybackControlsWithThen
animate(value: import("../../../../node_modules/@lynx-js/motion/dist/types/index.js").ElementOrElements, keyframes: import("motion-dom").DOMKeyframesDefinition, options?: import("motion-dom").AnimationOptions): import("motion-dom").AnimationPlaybackControlsWithThen
```

### stagger

```ts
stagger(duration?: number | undefined, args_1?: import("framer-motion/dom").StaggerOptions | undefined): ReturnType<typeof stagger_>
```

### motionValue

```ts
motionValue<V>(init: V, options?: MotionValueOptions): MotionValue<V>
```

### spring

```ts
spring(optionsOrVisualDuration?: number | import("motion-dom").ValueAnimationOptions<number> | undefined, bounce?: number | undefined): ReturnType<typeof spring_>
```

### springValue

```ts
springValue<T extends import("motion-dom").AnyResolvedKeyframe>(source: T | import("motion-dom").MotionValue<T>, options?: import("motion-dom").SpringOptions): import("motion-dom").MotionValue<T>
```

### mix

```ts
mix<T>(from: T, to: T): Mixer<T>
mix(from: number, to: number, p: number): number
```

### progress

```ts
progress(from: number, to: number, value: number): number
```

### mapValue

```ts
mapValue<O>(inputValue: MotionValue<number>, inputRange: MapInputRange, outputRange: O[], options?: TransformOptions<O>): MotionValue<O>
```

### clamp

```ts
clamp(min: number, max: number, v: number): number
```

### transformValue

```ts
transformValue<O>(transform: () => O): MotionValue<O>
```

### styleEffect

```ts
styleEffect(subject: string | import("../../../../node_modules/@lynx-js/motion/dist/types/index.js").ElementOrElements, values: Record<string, import("motion-dom").MotionValue>): () => void
```

### useMotionValueRef

```ts
useMotionValueRef<T>(value: T): MainThreadRef<MotionValue<T>>
```

### useMotionValueRefEvent

```ts
useMotionValueRefEvent<V, EventName extends keyof MotionValueEventCallbacks<V>>(valueRef: MainThreadRef<Listenable<V>>, event: "change", callback: MotionValueEventCallbacks<V>[EventName]): void
```

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| SharedTransition.onShowChange | 显示状态变化时触发 | (show: boolean) => void |
| SharedTransition.onAfterEnter | 进入动画完成时触发 | () => void |
| SharedTransition.onAfterLeave | 离开动画完成时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| SharedTransition.source | Keep the source mounted; match its image/header in the detail for a seamless handoff. | ReactNode |
| SharedTransition.children | 自定义内容 | ReactNode \| ((state: { entered: boolean; onReady: () => void }) => ReactNode) |

## 数据类型

```tsx
export type SharedTransitionEasingConfig =
  | SharedTransitionEasing
  | {
      enter?: SharedTransitionEasing;
      leave?: SharedTransitionEasing;
    };

export type MotionStyles = Record<
  string,
  string | number | readonly (string | number)[]
>;

export type StyleMotionOptions = {
  duration?: number;
  ease?:
    | 'linear'
    | 'easeIn'
    | 'easeOut'
    | 'easeInOut'
    | readonly [number, number, number, number];
  type?: 'tween' | 'spring';
  stiffness?: number;
  damping?: number;
  mass?: number;
};

export type MotionStyleSnapshot = Record<string, string | number>;
```

## 主题定制

页面主题可通过 [ConfigProvider 全局配置](config-provider.md) 统一设置。局部外观使用本组件属性表中的颜色、尺寸及自定义类名调整。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider theme="dark">
  {/* 页面内容 */}
</ConfigProvider>
```

## 源代码

[SharedTransition 组件源码](./sources/motion/SharedTransition.tsx.txt) · [animateStyles 组件源码](./sources/motion/animateStyles.ts.txt) · [usePressMotion 组件源码](./sources/motion/usePressMotion.ts.txt) · [animate 组件源码](./sources/motion/official.ts.txt) · [stagger 组件源码](./sources/motion/index.d.ts.txt) · [motionValue 组件源码](./sources/motion/index.d.ts.txt) · [spring 组件源码](./sources/motion/index.d.ts.txt) · [springValue 组件源码](./sources/motion/official.ts.txt) · [mix 组件源码](./sources/motion/index.d.ts.txt) · [progress 组件源码](./sources/motion/index.d.ts.txt) · [mapValue 组件源码](./sources/motion/index.d.ts.txt) · [clamp 组件源码](./sources/motion/index.d.ts.txt) · [transformValue 组件源码](./sources/motion/index.d.ts.txt) · [styleEffect 组件源码](./sources/motion/official.ts.txt) · [useMotionValueRef 组件源码](./sources/motion/useMotionValueRef.d.ts.txt) · [useMotionValueRefEvent 组件源码](./sources/motion/useMotionEvent.d.ts.txt) · [文档源码](./sources/motion/docs.md.txt)
