# 完整 Motion

使用完整 @lynx-js/motion，未使用 Motion Mini。@daisu-ui/ui/motion 导出官方数值、颜色、关键帧、序列、派生值和样式绑定 API，以及 Daisu 的按压组合 Hook。官方 API 在主线程调用；不提供浏览器 motion.div、hover、scroll 等未经 Lynx 适配的 API。主线程每帧更新不经过 React 状态。元素动画使用 animateStyles：由完整 Motion 插值并通过 Lynx setStyleProperties 写入，避开官方 DOM 适配器在 H5 上的 instanceof 差异。官方 animate 的 MotionValue / 数值 / 对象 / 序列接口继续完整导出；不要把浏览器 DOM 手势 API 当成 Lynx 能力。

```tsx
import { animateStyles, usePressMotion, animate, stagger, motionValue, spring, springValue, mix, progress, mapValue, clamp, transformValue, styleEffect, useMotionValueRef, useMotionValueRefEvent } from '@daisu-ui/ui/motion';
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
import { useState } from '@lynx-js/react';

import { Button } from '@daisu-ui/ui';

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

## 函数签名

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

## 数据类型

```tsx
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

## 源代码

[animateStyles 组件源码](./sources/motion/animateStyles.ts.txt) · [usePressMotion 组件源码](./sources/motion/usePressMotion.ts.txt) · [animate 组件源码](./sources/motion/official.ts.txt) · [stagger 组件源码](./sources/motion/index.d.ts.txt) · [motionValue 组件源码](./sources/motion/index.d.ts.txt) · [spring 组件源码](./sources/motion/index.d.ts.txt) · [springValue 组件源码](./sources/motion/official.ts.txt) · [mix 组件源码](./sources/motion/index.d.ts.txt) · [progress 组件源码](./sources/motion/index.d.ts.txt) · [mapValue 组件源码](./sources/motion/index.d.ts.txt) · [clamp 组件源码](./sources/motion/index.d.ts.txt) · [transformValue 组件源码](./sources/motion/index.d.ts.txt) · [styleEffect 组件源码](./sources/motion/official.ts.txt) · [useMotionValueRef 组件源码](./sources/motion/useMotionValueRef.d.ts.txt) · [useMotionValueRefEvent 组件源码](./sources/motion/useMotionEvent.d.ts.txt) · [文档源码](./sources/motion/docs.md.txt)
