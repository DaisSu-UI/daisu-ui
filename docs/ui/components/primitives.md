# Primitives 与 Parts

0.2.0 正式版接口：全部组件已经拆分共享行为 Root 与结构 Parts。完整清单、删除接口和验收边界见[组件分层与迁移](../../../docs/architecture/components.md)。只使用实际导出的名称。根入口继续提供 Daisu 默认主题组合；Primitives 入口不自动加载样式。

```tsx
import { ButtonRoot, ButtonLabel, ButtonIcon, ButtonLoading, useButtonState, SwitchRoot, SwitchTrack, SwitchThumb, SwitchLabel, useSwitchState, Presence, PopupRoot, PopupBackdrop, PopupContent, PopupClose, PopupAnchor, PopupHeader, PopupTitle, PopupBody, usePopupState, DialogRoot, DialogInput, DialogConfirm, DialogCancel, DialogClose, useDialogState, SectionTitleRoot, SectionTitleEyebrow, SectionTitleHeading, SectionTitleDescription } from '@daisu-ui/ui/primitives';
```

## 按钮组合

### 无样式按钮

自行定义 custom-button 的布局、尺寸、颜色和按压样式。Root 与 Parts 暴露 ui-active、ui-disabled、ui-loading；加载期间隐藏 ButtonIcon，显示 ButtonLoading，并阻止重复提交。

```tsx
<ButtonRoot
  className="custom-button"
  accessibilityLabel="提交"
  onTap={() => {
    'background only';
    console.log('提交');
  }}
>
  <ButtonIcon className="custom-button-icon">
    <text>+</text>
  </ButtonIcon>
  <ButtonLoading className="custom-button-loading">
    <text>…</text>
  </ButtonLoading>
  <ButtonLabel className="custom-button-label">提交</ButtonLabel>
</ButtonRoot>
```

## 开关组合

### 无样式开关

布局及运动由自定义样式决定。Root 与 Parts 同步 ui-checked、ui-disabled、ui-loading 和 ui-active；异步守卫归 Root 管理。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState(false);

<SwitchRoot
  value={value}
  onChange={(event) => {
    'background only';
    setValue(Boolean(event.value));
  }}
  className="custom-switch"
  accessibilityLabel="消息通知"
>
  <SwitchTrack className="custom-switch-track" />
  <SwitchThumb className="custom-switch-thumb" />
</SwitchRoot>
```

## 弹层组合

### 无样式弹出层

custom-backdrop 必须覆盖视口；custom-anchor 决定位置并使用 usePopupState().layer + 1。每个 PopupRoot 保持一个 PopupContent，离场完成后释放堆叠；嵌套或 rootPortal 延续原生 portal 协议。

```tsx
import { Button } from '@daisu-ui/ui';

const [show, setShow] = useState(false);

<Button
  label="打开"
  onTap={() => {
    'background only';
    setShow(true);
  }}
/>
<PopupRoot show={show} onChange={setShow}>
  <PopupBackdrop className="custom-backdrop" />
  <PopupAnchor className="custom-anchor">
    <PopupContent className="custom-panel">
      <PopupTitle className="custom-title">标题</PopupTitle>
      <PopupClose accessibilityLabel="关闭">
        <ButtonLabel>关闭</ButtonLabel>
      </PopupClose>
    </PopupContent>
  </PopupAnchor>
</PopupRoot>
```

## Attributes 属性

### ButtonRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| disabled | 是否禁用 | `boolean` | `false` |
| loading | 加载状态或自定义加载内容 | `boolean` | `false` |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | `'bind'` |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |
| className | 根节点自定义类名 | `string \| ((state: Readonly<ButtonState>) => string)` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| viewProps | viewProps 配置 | `ButtonRootViewProps` | — |
| children | 自定义内容 | `ReactNode` | — |

### ButtonLabel

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| children | 自定义内容 | `ReactNode` | — |

### ButtonIcon

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| children | 自定义内容 | `ReactNode` | — |

### ButtonLoading

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| children | 自定义内容 | `ReactNode` | — |

### useButtonState

```ts
useButtonState(): Readonly<ButtonState>
```

### SwitchRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| value | 当前值；传入后由调用方更新 | `SwitchValue` | — |
| defaultValue | 非受控模式的初始值 | `SwitchValue` | `false` |
| activeValue | 开启状态对应的值 | `SwitchValue` | `true` |
| inactiveValue | 关闭状态对应的值 | `SwitchValue` | `false` |
| disabled | 是否禁用 | `boolean` | `false` |
| loading | 加载状态或自定义加载内容 | `boolean` | `false` |
| beforeChange | 变化前校验；返回 false 或拒绝 Promise 可阻止变化 | `(value: SwitchValue) => boolean \| Promise<boolean>` | — |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |
| className | 根节点自定义类名 | `string \| ((state: Readonly<SwitchState>) => string)` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| thumbTravel | Distance between the two thumb positions, in px. A positive distance enables dragging. | `number` | `0` |
| viewProps | viewProps 配置 | `ButtonRootViewProps & Pick<ViewPartProps, 'bindlayoutchange'>` | — |
| children | 自定义内容 | `ReactNode` | — |

### SwitchTrack

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| children | 自定义内容 | `ReactNode` | — |

### SwitchThumb

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| children | 自定义内容 | `ReactNode` | — |
| bindlayoutchange | bindlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |

### SwitchLabel

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `PartStyle` | — |
| children | 自定义内容 | `ReactNode` | — |

### useSwitchState

```ts
useSwitchState(): Readonly<SwitchState>
```

### Presence

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| show | 是否显示 | `boolean` | 必填 |
| initial | initial 配置 | `Record<string, string \| number>` | — |
| enter | enter 配置 | `PresenceTarget` | — |
| exit | exit 配置 | `PresenceTarget` | — |
| duration | 动画或显示时长，单位 ms | `number \| { enter: number; leave: number }` | — |
| lazyRender | 首次展示时再挂载内容 | `boolean` | `false` |
| destroy | 离开后是否卸载内容 | `boolean` | `true` |
| keepLayout | Keep the hidden content measurable, with interaction and accessibility disabled. | `boolean` | `false` |
| interactiveDuringLeave | interactiveDuringLeave 配置 | `boolean` | `false` |
| className | 根节点自定义类名 | `string \| ((phase: PresencePhase) => string)` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | `'bind'` |

### PopupRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| show | 是否显示 | `boolean` | — |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | — |
| zIndex | 浮层层级 | `number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | — |
| children | 自定义内容 | `ReactNode` | — |

### PopupBackdrop

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string \| ((phase: PresencePhase) => string)` | — |
| duration | 动画或显示时长，单位 ms | `number \| { enter: number; leave: number }` | — |
| initial | initial 配置 | `Record<string, string \| number>` | — |
| enter | enter 配置 | `PresenceTarget` | — |
| exit | exit 配置 | `PresenceTarget` | — |
| lazyRender | 首次展示时再挂载内容 | `boolean` | — |
| destroy | 离开后是否卸载内容 | `boolean` | — |
| keepLayout | Keep the hidden content measurable, with interaction and accessibility disabled. | `boolean` | — |
| interactiveDuringLeave | interactiveDuringLeave 配置 | `boolean` | — |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | — |
| lockScroll | lockScroll 配置 | `boolean` | `true` |

### PopupContent

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string \| ((phase: PresencePhase) => string)` | — |
| duration | 动画或显示时长，单位 ms | `number \| { enter: number; leave: number }` | — |
| initial | initial 配置 | `Record<string, string \| number>` | — |
| enter | enter 配置 | `PresenceTarget` | — |
| exit | exit 配置 | `PresenceTarget` | — |
| lazyRender | 首次展示时再挂载内容 | `boolean` | — |
| destroy | 离开后是否卸载内容 | `boolean` | — |
| keepLayout | Keep the hidden content measurable, with interaction and accessibility disabled. | `boolean` | — |
| interactiveDuringLeave | interactiveDuringLeave 配置 | `boolean` | — |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | — |

### PopupClose

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `PartStyle` | — |
| className | 根节点自定义类名 | `string \| ((state: Readonly<ButtonState>) => string)` | — |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | — |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | — |
| viewProps | viewProps 配置 | `ButtonRootViewProps` | — |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |

### PopupAnchor

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| bindbgload | bindbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| catchbgload | catchbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| capture-bindbgload | capture-bindbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| capture-catchbgload | capture-catchbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| global-bindbgload | global-bindbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| bindbgerror | bindbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| catchbgerror | catchbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| capture-bindbgerror | capture-bindbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| capture-catchbgerror | capture-catchbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| global-bindbgerror | global-bindbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| bindtouchstart | bindtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| catchtouchstart | catchtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| capture-bindtouchstart | capture-bindtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| capture-catchtouchstart | capture-catchtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| global-bindtouchstart | global-bindtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| bindtouchmove | bindtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| catchtouchmove | catchtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| capture-bindtouchmove | capture-bindtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| capture-catchtouchmove | capture-catchtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| global-bindtouchmove | global-bindtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| bindtouchcancel | bindtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| catchtouchcancel | catchtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| capture-bindtouchcancel | capture-bindtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| capture-catchtouchcancel | capture-catchtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| global-bindtouchcancel | global-bindtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| bindtouchend | bindtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| catchtouchend | catchtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| capture-bindtouchend | capture-bindtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| capture-catchtouchend | capture-catchtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| global-bindtouchend | global-bindtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| bindlongpress | bindlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| catchlongpress | catchlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| capture-bindlongpress | capture-bindlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| capture-catchlongpress | capture-catchlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| global-bindlongpress | global-bindlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| bindtransitionstart | bindtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| catchtransitionstart | catchtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| capture-bindtransitionstart | capture-bindtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| capture-catchtransitionstart | capture-catchtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| global-bindtransitionstart | global-bindtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| bindtransitioncancel | bindtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| catchtransitioncancel | catchtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| capture-bindtransitioncancel | capture-bindtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| capture-catchtransitioncancel | capture-catchtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| global-bindtransitioncancel | global-bindtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| bindtransitionend | bindtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| catchtransitionend | catchtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| capture-bindtransitionend | capture-bindtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| capture-catchtransitionend | capture-catchtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| global-bindtransitionend | global-bindtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| bindanimationstart | bindanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| catchanimationstart | catchanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| capture-bindanimationstart | capture-bindanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| capture-catchanimationstart | capture-catchanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| global-bindanimationstart | global-bindanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| bindanimationiteration | bindanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| catchanimationiteration | catchanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| capture-bindanimationiteration | capture-bindanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| capture-catchanimationiteration | capture-catchanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| global-bindanimationiteration | global-bindanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| bindanimationcancel | bindanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| catchanimationcancel | catchanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| capture-bindanimationcancel | capture-bindanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| capture-catchanimationcancel | capture-catchanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| global-bindanimationcancel | global-bindanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| bindanimationend | bindanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| catchanimationend | catchanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| capture-bindanimationend | capture-bindanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| capture-catchanimationend | capture-catchanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| global-bindanimationend | global-bindanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| bindmousedown | bindmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| catchmousedown | catchmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| capture-bindmousedown | capture-bindmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| capture-catchmousedown | capture-catchmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| global-bindmousedown | global-bindmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| bindmouseup | bindmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| catchmouseup | catchmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| capture-bindmouseup | capture-bindmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| capture-catchmouseup | capture-catchmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| global-bindmouseup | global-bindmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| bindmousemove | bindmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| catchmousemove | catchmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| capture-bindmousemove | capture-bindmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| capture-catchmousemove | capture-catchmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| global-bindmousemove | global-bindmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| bindmouseenter | bindmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| catchmouseenter | catchmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| capture-bindmouseenter | capture-bindmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| capture-catchmouseenter | capture-catchmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| global-bindmouseenter | global-bindmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| bindmouseleave | bindmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| catchmouseleave | catchmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| capture-bindmouseleave | capture-bindmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| capture-catchmouseleave | capture-catchmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| global-bindmouseleave | global-bindmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| bindmouseclick | bindmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| catchmouseclick | catchmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| capture-bindmouseclick | capture-bindmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| capture-catchmouseclick | capture-catchmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| global-bindmouseclick | global-bindmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| bindmousedblclick | bindmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| catchmousedblclick | catchmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| capture-bindmousedblclick | capture-bindmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| capture-catchmousedblclick | capture-catchmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| global-bindmousedblclick | global-bindmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| bindmouselongpress | bindmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| catchmouselongpress | catchmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| capture-bindmouselongpress | capture-bindmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| capture-catchmouselongpress | capture-catchmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| global-bindmouselongpress | global-bindmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| bindwheel | bindwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| catchwheel | catchwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| capture-bindwheel | capture-bindwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| capture-catchwheel | capture-catchwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| global-bindwheel | global-bindwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| bindzoom | bindzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| catchzoom | catchzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| capture-bindzoom | capture-bindzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| capture-catchzoom | capture-catchzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| global-bindzoom | global-bindzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| bindkeydown | bindkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| catchkeydown | catchkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| capture-bindkeydown | capture-bindkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| capture-catchkeydown | capture-catchkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| global-bindkeydown | global-bindkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| bindkeyup | bindkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| catchkeyup | catchkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| capture-bindkeyup | capture-bindkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| capture-catchkeyup | capture-catchkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| global-bindkeyup | global-bindkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| bindfocus | bindfocus 配置 | `LynxEvent<T>['Focus']` | — |
| catchfocus | catchfocus 配置 | `LynxEvent<T>['Focus']` | — |
| capture-bindfocus | capture-bindfocus 配置 | `LynxEvent<T>['Focus']` | — |
| capture-catchfocus | capture-catchfocus 配置 | `LynxEvent<T>['Focus']` | — |
| global-bindfocus | global-bindfocus 配置 | `LynxEvent<T>['Focus']` | — |
| bindblur | bindblur 配置 | `LynxEvent<T>['Blur']` | — |
| catchblur | catchblur 配置 | `LynxEvent<T>['Blur']` | — |
| capture-bindblur | capture-bindblur 配置 | `LynxEvent<T>['Blur']` | — |
| capture-catchblur | capture-catchblur 配置 | `LynxEvent<T>['Blur']` | — |
| global-bindblur | global-bindblur 配置 | `LynxEvent<T>['Blur']` | — |
| bindlayoutchange | bindlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| catchlayoutchange | catchlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| capture-bindlayoutchange | capture-bindlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| capture-catchlayoutchange | capture-catchlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| global-bindlayoutchange | global-bindlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| binduiappear | binduiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| catchuiappear | catchuiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| capture-binduiappear | capture-binduiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| capture-catchuiappear | capture-catchuiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| global-binduiappear | global-binduiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| binduidisappear | binduidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| catchuidisappear | catchuidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| capture-binduidisappear | capture-binduidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| capture-catchuidisappear | capture-catchuidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| global-binduidisappear | global-binduidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| bindaccessibilityaction | bindaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| catchaccessibilityaction | catchaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| capture-bindaccessibilityaction | capture-bindaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| capture-catchaccessibilityaction | capture-catchaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| global-bindaccessibilityaction | global-bindaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| bindtap | bindtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| catchtap | catchtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| capture-bindtap | capture-bindtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| capture-catchtap | capture-catchtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| global-bindtap | global-bindtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| bindlongtap | bindlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| catchlongtap | catchlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| capture-bindlongtap | capture-bindlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| capture-catchlongtap | capture-catchlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| global-bindlongtap | global-bindlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| main-thread:bindbgload | main-thread:bindbgload 配置 | `any` | — |
| main-thread:catchbgload | main-thread:catchbgload 配置 | `any` | — |
| main-thread:capture-bindbgload | main-thread:capture-bindbgload 配置 | `any` | — |
| main-thread:capture-catchbgload | main-thread:capture-catchbgload 配置 | `any` | — |
| main-thread:global-bindbgload | main-thread:global-bindbgload 配置 | `any` | — |
| main-thread:bindbgerror | main-thread:bindbgerror 配置 | `any` | — |
| main-thread:catchbgerror | main-thread:catchbgerror 配置 | `any` | — |
| main-thread:capture-bindbgerror | main-thread:capture-bindbgerror 配置 | `any` | — |
| main-thread:capture-catchbgerror | main-thread:capture-catchbgerror 配置 | `any` | — |
| main-thread:global-bindbgerror | main-thread:global-bindbgerror 配置 | `any` | — |
| main-thread:bindtouchstart | main-thread:bindtouchstart 配置 | `any` | — |
| main-thread:catchtouchstart | main-thread:catchtouchstart 配置 | `any` | — |
| main-thread:capture-bindtouchstart | main-thread:capture-bindtouchstart 配置 | `any` | — |
| main-thread:capture-catchtouchstart | main-thread:capture-catchtouchstart 配置 | `any` | — |
| main-thread:global-bindtouchstart | main-thread:global-bindtouchstart 配置 | `any` | — |
| main-thread:bindtouchmove | main-thread:bindtouchmove 配置 | `any` | — |
| main-thread:catchtouchmove | main-thread:catchtouchmove 配置 | `any` | — |
| main-thread:capture-bindtouchmove | main-thread:capture-bindtouchmove 配置 | `any` | — |
| main-thread:capture-catchtouchmove | main-thread:capture-catchtouchmove 配置 | `any` | — |
| main-thread:global-bindtouchmove | main-thread:global-bindtouchmove 配置 | `any` | — |
| main-thread:bindtouchcancel | main-thread:bindtouchcancel 配置 | `any` | — |
| main-thread:catchtouchcancel | main-thread:catchtouchcancel 配置 | `any` | — |
| main-thread:capture-bindtouchcancel | main-thread:capture-bindtouchcancel 配置 | `any` | — |
| main-thread:capture-catchtouchcancel | main-thread:capture-catchtouchcancel 配置 | `any` | — |
| main-thread:global-bindtouchcancel | main-thread:global-bindtouchcancel 配置 | `any` | — |
| main-thread:bindtouchend | main-thread:bindtouchend 配置 | `any` | — |
| main-thread:catchtouchend | main-thread:catchtouchend 配置 | `any` | — |
| main-thread:capture-bindtouchend | main-thread:capture-bindtouchend 配置 | `any` | — |
| main-thread:capture-catchtouchend | main-thread:capture-catchtouchend 配置 | `any` | — |
| main-thread:global-bindtouchend | main-thread:global-bindtouchend 配置 | `any` | — |
| main-thread:bindlongpress | main-thread:bindlongpress 配置 | `any` | — |
| main-thread:catchlongpress | main-thread:catchlongpress 配置 | `any` | — |
| main-thread:capture-bindlongpress | main-thread:capture-bindlongpress 配置 | `any` | — |
| main-thread:capture-catchlongpress | main-thread:capture-catchlongpress 配置 | `any` | — |
| main-thread:global-bindlongpress | main-thread:global-bindlongpress 配置 | `any` | — |
| main-thread:bindtransitionstart | main-thread:bindtransitionstart 配置 | `any` | — |
| main-thread:catchtransitionstart | main-thread:catchtransitionstart 配置 | `any` | — |
| main-thread:capture-bindtransitionstart | main-thread:capture-bindtransitionstart 配置 | `any` | — |
| main-thread:capture-catchtransitionstart | main-thread:capture-catchtransitionstart 配置 | `any` | — |
| main-thread:global-bindtransitionstart | main-thread:global-bindtransitionstart 配置 | `any` | — |
| main-thread:bindtransitioncancel | main-thread:bindtransitioncancel 配置 | `any` | — |
| main-thread:catchtransitioncancel | main-thread:catchtransitioncancel 配置 | `any` | — |
| main-thread:capture-bindtransitioncancel | main-thread:capture-bindtransitioncancel 配置 | `any` | — |
| main-thread:capture-catchtransitioncancel | main-thread:capture-catchtransitioncancel 配置 | `any` | — |
| main-thread:global-bindtransitioncancel | main-thread:global-bindtransitioncancel 配置 | `any` | — |
| main-thread:bindtransitionend | main-thread:bindtransitionend 配置 | `any` | — |
| main-thread:catchtransitionend | main-thread:catchtransitionend 配置 | `any` | — |
| main-thread:capture-bindtransitionend | main-thread:capture-bindtransitionend 配置 | `any` | — |
| main-thread:capture-catchtransitionend | main-thread:capture-catchtransitionend 配置 | `any` | — |
| main-thread:global-bindtransitionend | main-thread:global-bindtransitionend 配置 | `any` | — |
| main-thread:bindanimationstart | main-thread:bindanimationstart 配置 | `any` | — |
| main-thread:catchanimationstart | main-thread:catchanimationstart 配置 | `any` | — |
| main-thread:capture-bindanimationstart | main-thread:capture-bindanimationstart 配置 | `any` | — |
| main-thread:capture-catchanimationstart | main-thread:capture-catchanimationstart 配置 | `any` | — |
| main-thread:global-bindanimationstart | main-thread:global-bindanimationstart 配置 | `any` | — |
| main-thread:bindanimationiteration | main-thread:bindanimationiteration 配置 | `any` | — |
| main-thread:catchanimationiteration | main-thread:catchanimationiteration 配置 | `any` | — |
| main-thread:capture-bindanimationiteration | main-thread:capture-bindanimationiteration 配置 | `any` | — |
| main-thread:capture-catchanimationiteration | main-thread:capture-catchanimationiteration 配置 | `any` | — |
| main-thread:global-bindanimationiteration | main-thread:global-bindanimationiteration 配置 | `any` | — |
| main-thread:bindanimationcancel | main-thread:bindanimationcancel 配置 | `any` | — |
| main-thread:catchanimationcancel | main-thread:catchanimationcancel 配置 | `any` | — |
| main-thread:capture-bindanimationcancel | main-thread:capture-bindanimationcancel 配置 | `any` | — |
| main-thread:capture-catchanimationcancel | main-thread:capture-catchanimationcancel 配置 | `any` | — |
| main-thread:global-bindanimationcancel | main-thread:global-bindanimationcancel 配置 | `any` | — |
| main-thread:bindanimationend | main-thread:bindanimationend 配置 | `any` | — |
| main-thread:catchanimationend | main-thread:catchanimationend 配置 | `any` | — |
| main-thread:capture-bindanimationend | main-thread:capture-bindanimationend 配置 | `any` | — |
| main-thread:capture-catchanimationend | main-thread:capture-catchanimationend 配置 | `any` | — |
| main-thread:global-bindanimationend | main-thread:global-bindanimationend 配置 | `any` | — |
| main-thread:bindmousedown | main-thread:bindmousedown 配置 | `any` | — |
| main-thread:catchmousedown | main-thread:catchmousedown 配置 | `any` | — |
| main-thread:capture-bindmousedown | main-thread:capture-bindmousedown 配置 | `any` | — |
| main-thread:capture-catchmousedown | main-thread:capture-catchmousedown 配置 | `any` | — |
| main-thread:global-bindmousedown | main-thread:global-bindmousedown 配置 | `any` | — |
| main-thread:bindmouseup | main-thread:bindmouseup 配置 | `any` | — |
| main-thread:catchmouseup | main-thread:catchmouseup 配置 | `any` | — |
| main-thread:capture-bindmouseup | main-thread:capture-bindmouseup 配置 | `any` | — |
| main-thread:capture-catchmouseup | main-thread:capture-catchmouseup 配置 | `any` | — |
| main-thread:global-bindmouseup | main-thread:global-bindmouseup 配置 | `any` | — |
| main-thread:bindmousemove | main-thread:bindmousemove 配置 | `any` | — |
| main-thread:catchmousemove | main-thread:catchmousemove 配置 | `any` | — |
| main-thread:capture-bindmousemove | main-thread:capture-bindmousemove 配置 | `any` | — |
| main-thread:capture-catchmousemove | main-thread:capture-catchmousemove 配置 | `any` | — |
| main-thread:global-bindmousemove | main-thread:global-bindmousemove 配置 | `any` | — |
| main-thread:bindmouseenter | main-thread:bindmouseenter 配置 | `any` | — |
| main-thread:catchmouseenter | main-thread:catchmouseenter 配置 | `any` | — |
| main-thread:capture-bindmouseenter | main-thread:capture-bindmouseenter 配置 | `any` | — |
| main-thread:capture-catchmouseenter | main-thread:capture-catchmouseenter 配置 | `any` | — |
| main-thread:global-bindmouseenter | main-thread:global-bindmouseenter 配置 | `any` | — |
| main-thread:bindmouseleave | main-thread:bindmouseleave 配置 | `any` | — |
| main-thread:catchmouseleave | main-thread:catchmouseleave 配置 | `any` | — |
| main-thread:capture-bindmouseleave | main-thread:capture-bindmouseleave 配置 | `any` | — |
| main-thread:capture-catchmouseleave | main-thread:capture-catchmouseleave 配置 | `any` | — |
| main-thread:global-bindmouseleave | main-thread:global-bindmouseleave 配置 | `any` | — |
| main-thread:bindmouseclick | main-thread:bindmouseclick 配置 | `any` | — |
| main-thread:catchmouseclick | main-thread:catchmouseclick 配置 | `any` | — |
| main-thread:capture-bindmouseclick | main-thread:capture-bindmouseclick 配置 | `any` | — |
| main-thread:capture-catchmouseclick | main-thread:capture-catchmouseclick 配置 | `any` | — |
| main-thread:global-bindmouseclick | main-thread:global-bindmouseclick 配置 | `any` | — |
| main-thread:bindmousedblclick | main-thread:bindmousedblclick 配置 | `any` | — |
| main-thread:catchmousedblclick | main-thread:catchmousedblclick 配置 | `any` | — |
| main-thread:capture-bindmousedblclick | main-thread:capture-bindmousedblclick 配置 | `any` | — |
| main-thread:capture-catchmousedblclick | main-thread:capture-catchmousedblclick 配置 | `any` | — |
| main-thread:global-bindmousedblclick | main-thread:global-bindmousedblclick 配置 | `any` | — |
| main-thread:bindmouselongpress | main-thread:bindmouselongpress 配置 | `any` | — |
| main-thread:catchmouselongpress | main-thread:catchmouselongpress 配置 | `any` | — |
| main-thread:capture-bindmouselongpress | main-thread:capture-bindmouselongpress 配置 | `any` | — |
| main-thread:capture-catchmouselongpress | main-thread:capture-catchmouselongpress 配置 | `any` | — |
| main-thread:global-bindmouselongpress | main-thread:global-bindmouselongpress 配置 | `any` | — |
| main-thread:bindwheel | main-thread:bindwheel 配置 | `any` | — |
| main-thread:catchwheel | main-thread:catchwheel 配置 | `any` | — |
| main-thread:capture-bindwheel | main-thread:capture-bindwheel 配置 | `any` | — |
| main-thread:capture-catchwheel | main-thread:capture-catchwheel 配置 | `any` | — |
| main-thread:global-bindwheel | main-thread:global-bindwheel 配置 | `any` | — |
| main-thread:bindzoom | main-thread:bindzoom 配置 | `any` | — |
| main-thread:catchzoom | main-thread:catchzoom 配置 | `any` | — |
| main-thread:capture-bindzoom | main-thread:capture-bindzoom 配置 | `any` | — |
| main-thread:capture-catchzoom | main-thread:capture-catchzoom 配置 | `any` | — |
| main-thread:global-bindzoom | main-thread:global-bindzoom 配置 | `any` | — |
| main-thread:bindkeydown | main-thread:bindkeydown 配置 | `any` | — |
| main-thread:catchkeydown | main-thread:catchkeydown 配置 | `any` | — |
| main-thread:capture-bindkeydown | main-thread:capture-bindkeydown 配置 | `any` | — |
| main-thread:capture-catchkeydown | main-thread:capture-catchkeydown 配置 | `any` | — |
| main-thread:global-bindkeydown | main-thread:global-bindkeydown 配置 | `any` | — |
| main-thread:bindkeyup | main-thread:bindkeyup 配置 | `any` | — |
| main-thread:catchkeyup | main-thread:catchkeyup 配置 | `any` | — |
| main-thread:capture-bindkeyup | main-thread:capture-bindkeyup 配置 | `any` | — |
| main-thread:capture-catchkeyup | main-thread:capture-catchkeyup 配置 | `any` | — |
| main-thread:global-bindkeyup | main-thread:global-bindkeyup 配置 | `any` | — |
| main-thread:bindfocus | main-thread:bindfocus 配置 | `any` | — |
| main-thread:catchfocus | main-thread:catchfocus 配置 | `any` | — |
| main-thread:capture-bindfocus | main-thread:capture-bindfocus 配置 | `any` | — |
| main-thread:capture-catchfocus | main-thread:capture-catchfocus 配置 | `any` | — |
| main-thread:global-bindfocus | main-thread:global-bindfocus 配置 | `any` | — |
| main-thread:bindblur | main-thread:bindblur 配置 | `any` | — |
| main-thread:catchblur | main-thread:catchblur 配置 | `any` | — |
| main-thread:capture-bindblur | main-thread:capture-bindblur 配置 | `any` | — |
| main-thread:capture-catchblur | main-thread:capture-catchblur 配置 | `any` | — |
| main-thread:global-bindblur | main-thread:global-bindblur 配置 | `any` | — |
| main-thread:bindlayoutchange | main-thread:bindlayoutchange 配置 | `any` | — |
| main-thread:catchlayoutchange | main-thread:catchlayoutchange 配置 | `any` | — |
| main-thread:capture-bindlayoutchange | main-thread:capture-bindlayoutchange 配置 | `any` | — |
| main-thread:capture-catchlayoutchange | main-thread:capture-catchlayoutchange 配置 | `any` | — |
| main-thread:global-bindlayoutchange | main-thread:global-bindlayoutchange 配置 | `any` | — |
| main-thread:binduiappear | main-thread:binduiappear 配置 | `any` | — |
| main-thread:catchuiappear | main-thread:catchuiappear 配置 | `any` | — |
| main-thread:capture-binduiappear | main-thread:capture-binduiappear 配置 | `any` | — |
| main-thread:capture-catchuiappear | main-thread:capture-catchuiappear 配置 | `any` | — |
| main-thread:global-binduiappear | main-thread:global-binduiappear 配置 | `any` | — |
| main-thread:binduidisappear | main-thread:binduidisappear 配置 | `any` | — |
| main-thread:catchuidisappear | main-thread:catchuidisappear 配置 | `any` | — |
| main-thread:capture-binduidisappear | main-thread:capture-binduidisappear 配置 | `any` | — |
| main-thread:capture-catchuidisappear | main-thread:capture-catchuidisappear 配置 | `any` | — |
| main-thread:global-binduidisappear | main-thread:global-binduidisappear 配置 | `any` | — |
| main-thread:bindaccessibilityaction | main-thread:bindaccessibilityaction 配置 | `any` | — |
| main-thread:catchaccessibilityaction | main-thread:catchaccessibilityaction 配置 | `any` | — |
| main-thread:capture-bindaccessibilityaction | main-thread:capture-bindaccessibilityaction 配置 | `any` | — |
| main-thread:capture-catchaccessibilityaction | main-thread:capture-catchaccessibilityaction 配置 | `any` | — |
| main-thread:global-bindaccessibilityaction | main-thread:global-bindaccessibilityaction 配置 | `any` | — |
| main-thread:bindtap | main-thread:bindtap 配置 | `any` | — |
| main-thread:catchtap | main-thread:catchtap 配置 | `any` | — |
| main-thread:capture-bindtap | main-thread:capture-bindtap 配置 | `any` | — |
| main-thread:capture-catchtap | main-thread:capture-catchtap 配置 | `any` | — |
| main-thread:global-bindtap | main-thread:global-bindtap 配置 | `any` | — |
| main-thread:bindlongtap | main-thread:bindlongtap 配置 | `any` | — |
| main-thread:catchlongtap | main-thread:catchlongtap 配置 | `any` | — |
| main-thread:capture-bindlongtap | main-thread:capture-bindlongtap 配置 | `any` | — |
| main-thread:capture-catchlongtap | main-thread:capture-catchlongtap 配置 | `any` | — |
| main-thread:global-bindlongtap | main-thread:global-bindlongtap 配置 | `any` | — |
| id | The unique identifier of the element, ensuring the uniqueness of the entire page | `string` | — |
| className | 根节点自定义类名 | `string` | — |
| class | Used to specify one or more class names for the element. These class names can be used in CSS to apply styles | `string` | — |
| hidden | Element display, All elements is displayed by Default | `boolean` | — |
| animation | Animation Properties | `{ actions: Record<string, unknown>[] }` | — |
| flatten | Used to flatten the specified element, avoiding the creation of a real renderObject to accelerate rendering performance. Its default value is true on `<view>` | `boolean` | — |
| name | 名称或标识 | `string` | — |
| overlap | Used to control overlapRendering on Android | `boolean` | — |
| overlap-ios | Controls whether to overlap the drawing of the background and content to achieve the correct alpha blend effect | `boolean` | — |
| enableLayoutOnly | Layout only | `boolean` | — |
| cssAlignWithLegacyW3C | Legacy API | `boolean` | — |
| accessibility-label | Accessibility reading content | `string` | — |
| accessibility-traits | The combination of accessibility traits that best characterizes the accessibility element. | `\| 'text' \| 'image' \| 'button' \| 'link' \| 'header' \| 'search' \| 'selected' \| 'playable' \| 'keyboard' \| 'summary' \| 'disabled' \| 'updating' \| 'adjustable' \| 'tabbar' \| 'none'` | — |
| accessibility-element | A Boolean value that indicates whether the element is an accessibility element that an assistive app can access. | `boolean` | — |
| accessibility-value | A localized string that contains the value of the accessibility element. | `string` | — |
| accessibility-heading | Sets whether the node represents a heading. | `boolean` | — |
| accessibility-role-description | Sets the class this node comes from, or, sets the custom role description. | `'switch' \| 'checkbox' \| 'image' \| 'progressbar' \| string` | — |
| accessibility-actions | The custom actions of the current accessibility element. | `string[]` | — |
| accessibility-elements-hidden | Whether the element is hidden from the accessibility tree. | `boolean` | — |
| accessibility-exclusive-focus | Whether the element is the only focusable element in the accessibility tree. | `boolean` | — |
| ios-platform-accessibility-id | Used to specify the accessibility identifier of a UIView in iOS, which is only required when accessing the platform accessibility framework. | `string` | — |
| pan-intercept-direction | Direction used to start pan gesture interception. 0 means horizontal, and 1 means vertical. | `0 \| 1` | — |
| pan-intercept-scope | Scope used to decide which external gesture views can be intercepted. 0 means self, 1 means ancestors, 2 means descendants, 3 means self and ancestors, 4 means self and descendants, and 5 means all. | `0 \| 1 \| 2 \| 3 \| 4 \| 5` | — |
| ios-pan-intercept-gesture-class | UIGestureRecognizer's class name, used with `ios-pan-intercept-view-class` and `ios-pan-intercept-view-tag` to identify an external gesture that should be intercepted by pan-intercept. | `string` | — |
| ios-pan-intercept-view-class | UIView's class name, used with `ios-pan-intercept-gesture-class` and `ios-pan-intercept-view-tag` to identify the view bound to an external gesture that should be intercepted by pan-intercept. | `string` | — |
| ios-pan-intercept-view-tag | UIView's tag, used with `ios-pan-intercept-gesture-class` and `ios-pan-intercept-view-class` to identify the view bound to an external gesture that should be intercepted by pan-intercept. | `number` | — |
| focusable | Control whether the component can receive focus | `boolean` | — |
| focus-index | Use two-dimensional coordinates such as "0, 0" to represent the focus priority of the x and y axes respectively. Nodes with the same priority will switch focus based on their position. | `string` | — |
| next-focus-up | Manually specify the node ID that will receive focus when the user presses the "up" arrow key | `string` | — |
| next-focus-down | Manually specify the node ID that will receive focus when the user presses the "down" arrow key | `string` | — |
| next-focus-left | Manually specify the node ID that will receive focus when the user presses the "left" arrow key | `string` | — |
| next-focus-right | Manually specify the node id that receives focus when the user presses the "right" arrow key | `string` | — |
| __lynx_timing_flag | Custom timing flag | `string` | — |
| ios-background-shape-layer | We use CAShapeLayer to accelerate rendering of the component's backgrounds on iOS. | `boolean` | — |
| exposure-id | Specify whether the node needs exposure/un-exposure events | `string` | — |
| exposure-scene | Specify the scene of the node that needs exposure/un-exposure events | `string` | — |
| exposure-screen-margin-top | Specify the top extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-screen-margin-right | Specify the right extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-screen-margin-bottom | Specify the bottom extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-screen-margin-left | Specify the left extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-top | Specify the top boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-right | Specify the right boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-bottom | Specify the bottom boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-left | Specify the left boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-area | Specifies the viewport intersection ratio at which the target node can trigger an exposure event. An exposure event is triggered when the ratio is greater than this value, and an un-exposure event is triggered when the ratio is less than this value. By default, the exposure event is triggered as soon as the target node is visible. | ``${number}%`` | — |
| enable-exposure-ui-margin | Specifies whether the target node needs to extend the viewport intersection area for exposure detection. If set to true, the target node will be extended by the values specified in `exposure-ui-margin-top`, `exposure-ui-margin-right`, `exposure-ui-margin-bottom`, and `exposure-ui-margin-left`. The default value is `true` on Harmony | `boolean` | — |
| enable-exposure-ui-clip | Specify whether the exposure detection task takes into account the viewport clipping of the parent node. When set to true, nodes outside the parent node viewport cannot trigger exposure, and when set to false, nodes outside the parent node viewport can trigger exposure. | `boolean` | — |
| user-interaction-enabled | Specifies whether the target node and its child nodes can respond to Lynx touch events. This property does not affect platform gestures (such as scrolling of the `<scroll-view>`) | `boolean` | — |
| native-interaction-enabled | Specifies whether the target node and its child nodes can consume platform touch events. This property does not affect platform gestures (such as scrolling of the `<scroll-view>`). The default value is `true` on iOS and Harmony and `false` on Android. | `boolean` | — |
| block-native-event | Specifies whether the target node blocks platform gestures outside Lynx when it is on the event response chain, which can achieve an effect like blocking the platform swipe-back gesture. | `boolean` | — |
| block-native-event-areas | Specifies whether to block platform gestures outside Lynx when the target node is on the event response chain and the touch is within the specified area of the target node. This can achieve an effect similar to blocking the platform swipe-back gesture. The inner array is an array containing four numbers: x, y, width, and height, representing the position of the touch area within the target node. | `[`${number}px` \| `${number}%`, `${number}px` \| `${number}%`, `${number}px` \| `${number}%`, `${number}px` \| `${number}%`][]` | — |
| consume-slide-event | Specifies whether the platform gestures should respond when the target node is on the event response chain and a swipe occurs at a specific angle. This does not affect Lynx touch events and can be used to implement a front - end scroll container that consumes swipes in a specified direction. The inner array contains two numbers, start and end, representing the start and end angles respectively. | `[number, number][]` | — |
| event-through | Specifies whether the platform touch events should be dispatched to Lynx when the touch occurs on the target node. This can achieve an effect similar to displaying content without interaction. This property supports inheritance. This property can only ensure that Lynx does not consume platform touch events, but the parent view of LynxView may consume touch events, causing the penetration effect to fail. | `boolean` | — |
| enable-touch-pseudo-propagation | Specifies whether the target node supports the :active pseudo-class to continue bubbling up the event response chain when a touch event occurs. | `boolean` | — |
| hit-slop | Specify the touch event response hot zone of the target node without affecting platform gestures | ``${number}px` \| {top: `${number}px`, left: `${number}px`, right: `${number}px`, bottom: `${number}px`}` | — |
| ignore-focus | Specifies whether the target node should not抢占 focus when touched. By default, the node will抢占 focus when clicked, which can achieve an effect similar to preventing the keyboard from closing when clicking other areas. Additionally, it supports inheritance, meaning the default value of child nodes is the `ignore-focus` value of the parent node, and child nodes can override this value. | `boolean` | — |
| ios-enable-simultaneous-touch | Specifies whether to force the triggering of touch events when the target node is on the event response chain, which can solve the problem of touch events not being triggered on iOS | `boolean` | — |
| event-through-active-regions | Used in conjunction with `event-through` to specify the event penetration definition for the target node in specific areas. The inner array is in the form of [x, y, width, height], with units of px or %. The x/y positions are relative to the viewport coordinate system of the target node. | `[`${number}%` \| `${number}px`, `${number}%` \| `${number}px`, `${number}%` \| `${number}px`, `${number}%` \| `${number}px`][]` | — |
| ref | 组件实例引用 | `Ref<NodesRef>` | — |
| key | 稳定的数据标识 | `Key \| null \| undefined` | — |
| main-thread:ref | main-thread:ref 配置 | `Ref<MainThread.Element>` | — |
| main-thread:gesture | main-thread:gesture 配置 | `GestureKind` | — |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `PartStyle` | — |
| state | state 配置 | `PartState` | — |

### usePopupState

```ts
usePopupState(): Readonly<PopupState>
```

### DialogRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| show | 是否显示 | `boolean` | `false` |
| requestKey | 重复请求标识，变化时重置当前展示 | `number` | `0` |
| inputValue | inputValue 配置 | `string \| number` | `''` |
| type | 类型 | `'alert' \| 'confirm' \| 'prompt'` | `'alert'` |
| inputPattern | inputPattern 配置 | `RegExp` | — |
| inputValidate | inputValidate 配置 | `(value: string) => boolean \| string` | — |
| inputError | inputError 配置 | `string` | `''` |
| failedMessage | failedMessage 配置 | `string` | `'Confirmation failed'` |
| showErr | showErr 配置 | `boolean` | `false` |
| beforeConfirm | 确认前校验 | `(value: string) => boolean \| Promise<boolean>` | — |
| children | 自定义内容 | `ReactNode` | — |

### DialogInput

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| placeholder | 占位内容或输入提示 | `string` | — |
| maxlength | 最大输入长度，-1 表示不限制 | `number` | — |
| type | 类型 | `'text' \| 'number' \| 'digit' \| 'password' \| 'tel' \| 'email'` | — |
| multiline | multiline 配置 | `boolean` | — |
| maxlines | 最大显示行数 | `number` | — |

### DialogConfirm

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `PartStyle` | — |
| className | 根节点自定义类名 | `string \| ((state: Readonly<ButtonState>) => string)` | — |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | — |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | — |
| viewProps | viewProps 配置 | `ButtonRootViewProps` | — |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |

### DialogCancel

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `PartStyle` | — |
| className | 根节点自定义类名 | `string \| ((state: Readonly<ButtonState>) => string)` | — |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | — |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | — |
| viewProps | viewProps 配置 | `ButtonRootViewProps` | — |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |

### DialogClose

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `PartStyle` | — |
| className | 根节点自定义类名 | `string \| ((state: Readonly<ButtonState>) => string)` | — |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | — |
| tapMode | tapMode 配置 | `'bind' \| 'catch'` | — |
| viewProps | viewProps 配置 | `ButtonRootViewProps` | — |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |

### useDialogState

```ts
useDialogState(): Readonly<DialogState>
```

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| PopupHeader | ViewPartProps |
| PopupTitle | TextPartProps |
| PopupBody | ViewPartProps |
| SectionTitleRoot | ViewPartProps |
| SectionTitleEyebrow | TextPartProps |
| SectionTitleHeading | TextPartProps |
| SectionTitleDescription | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| ButtonRoot.onTap | 点击时触发 | () => void |
| SwitchRoot.onChange | 值发生变化时触发 | (event: { value: SwitchValue }) => void |
| Presence.onTap | 点击时触发 | () => void |
| Presence.onBeforeEnter | 进入动画开始前触发 | () => void |
| Presence.onEnter | 进入动画开始时触发 | () => void |
| Presence.onAfterEnter | 进入动画完成时触发 | () => void |
| Presence.onBeforeLeave | 离开动画开始前触发 | () => void |
| Presence.onLeave | 离开动画开始时触发 | () => void |
| Presence.onAfterLeave | 离开动画完成时触发 | () => void |
| PopupRoot.onChange | 值发生变化时触发 | (show: boolean) => void |
| PopupRoot.onClose | 关闭时触发 | (reason: PopupCloseReason) => void |
| PopupRoot.onClickModal | 点击遮罩时触发 | () => void |
| PopupBackdrop.onAfterLeave | 离开动画完成时触发 | () => void |
| PopupBackdrop.onBeforeEnter | 进入动画开始前触发 | () => void |
| PopupBackdrop.onEnter | 进入动画开始时触发 | () => void |
| PopupBackdrop.onAfterEnter | 进入动画完成时触发 | () => void |
| PopupBackdrop.onBeforeLeave | 离开动画开始前触发 | () => void |
| PopupBackdrop.onLeave | 离开动画开始时触发 | () => void |
| PopupContent.onTap | 点击时触发 | () => void |
| PopupContent.onAfterLeave | 离开动画完成时触发 | () => void |
| PopupContent.onBeforeEnter | 进入动画开始前触发 | () => void |
| PopupContent.onEnter | 进入动画开始时触发 | () => void |
| PopupContent.onAfterEnter | 进入动画完成时触发 | () => void |
| PopupContent.onBeforeLeave | 离开动画开始前触发 | () => void |
| PopupContent.onLeave | 离开动画开始时触发 | () => void |
| DialogRoot.onChange | 值发生变化时触发 | (show: boolean) => void |
| DialogRoot.onResult | 对应操作发生时触发 | (result: DialogResult) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| ButtonRoot.children | 自定义内容 | ReactNode |
| ButtonLabel.children | 自定义内容 | ReactNode |
| ButtonIcon.children | 自定义内容 | ReactNode |
| ButtonLoading.children | 自定义内容 | ReactNode |
| SwitchRoot.children | 自定义内容 | ReactNode |
| SwitchTrack.children | 自定义内容 | ReactNode |
| SwitchThumb.children | 自定义内容 | ReactNode |
| SwitchLabel.children | 自定义内容 | ReactNode |
| Presence.children | 自定义内容 | ReactNode |
| PopupRoot.children | 自定义内容 | ReactNode |
| PopupBackdrop.children | 自定义内容 | ReactNode |
| PopupContent.children | 自定义内容 | ReactNode |
| PopupClose.children | 自定义内容 | ReactNode |
| PopupAnchor.children | 自定义内容 | ReactNode |
| DialogRoot.children | 自定义内容 | ReactNode |
| DialogConfirm.children | 自定义内容 | ReactNode |
| DialogCancel.children | 自定义内容 | ReactNode |
| DialogClose.children | 自定义内容 | ReactNode |

## 数据类型

```tsx
export type ButtonState = {
  disabled: boolean;
  loading: boolean;
  pressed: boolean;
};

export type PartStyle = CSSProperties & {
  [key: `--${string}`]: string | number | undefined;
};

export type SwitchValue = boolean | string | number;

export type SwitchState = {
  checked: boolean;
  disabled: boolean;
  loading: boolean;
  pending: boolean;
  pressed: boolean;
  dragOffset?: number;
  value: SwitchValue;
  toggle: () => Promise<void>;
};

export type PresenceTarget = Record<
  string,
  string | number | (string | number)[]
>;

export type PresencePhase = 'hidden' | 'entering' | 'entered' | 'leaving';

export type PopupCloseReason = 'modal' | 'close';

export type PartState = {
  disabled?: boolean;
  loading?: boolean;
  pressed?: boolean;
  checked?: boolean;
  open?: boolean;
  leaving?: boolean;
  invalid?: boolean;
  readonly?: boolean;
};

export type DialogResult = {
  action: 'confirm' | 'cancel' | 'modal' | 'close' | 'action';
  value: string;
  index?: number;
};

export type PopupState = {
  show: boolean;
  layer: number;
  close: (reason: PopupCloseReason) => void;
  clickModal: () => void;
  release: () => void;
};
```

## 主题定制

页面主题可通过 [ConfigProvider 全局配置](config-provider.md) 统一设置。局部外观使用本组件属性表中的颜色、尺寸及自定义类名调整。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider theme="dark">
  {/* 页面内容 */}
</ConfigProvider>
```

### CSS 变量

以下变量可通过 ConfigProvider 的 themeVars 覆盖，未设置时使用当前主题与组件的默认样式。

| 变量 | 作用范围 |
| --- | --- |
| `--cso-ui-alert` | 共享主题 |
| `--cso-ui-alert-pressed` | 共享主题 |
| `--cso-ui-alert-soft` | 共享主题 |
| `--cso-ui-alert-soft-pressed` | 共享主题 |
| `--cso-ui-body-l-font-size` | 共享主题 |
| `--cso-ui-body-m-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-button-alert-bg` | 共享主题 |
| `--cso-ui-button-alert-pressed-bg` | 共享主题 |
| `--cso-ui-button-danger-bg` | 共享主题 |
| `--cso-ui-button-danger-pressed-bg` | 共享主题 |
| `--cso-ui-button-font-size` | 共享主题 |
| `--cso-ui-button-font-weight` | 共享主题 |
| `--cso-ui-button-height` | 共享主题 |
| `--cso-ui-button-pressed-opacity` | 共享主题 |
| `--cso-ui-button-primary-bg` | 共享主题 |
| `--cso-ui-button-primary-color` | 共享主题 |
| `--cso-ui-button-primary-pressed-bg` | 共享主题 |
| `--cso-ui-button-radius` | 共享主题 |
| `--cso-ui-button-success-bg` | 共享主题 |
| `--cso-ui-button-success-pressed-bg` | 共享主题 |
| `--cso-ui-button-warning-bg` | 共享主题 |
| `--cso-ui-button-warning-pressed-bg` | 共享主题 |
| `--cso-ui-canvas` | 共享主题 |
| `--cso-ui-comp-background-secondary` | 共享主题 |
| `--cso-ui-comp-background-tertiary` | 共享主题 |
| `--cso-ui-comp-divider` | 共享主题 |
| `--cso-ui-corner-radius-level10` | 共享主题 |
| `--cso-ui-corner-radius-level16` | 共享主题 |
| `--cso-ui-danger` | 共享主题 |
| `--cso-ui-danger-pressed` | 共享主题 |
| `--cso-ui-danger-soft` | 共享主题 |
| `--cso-ui-danger-soft-pressed` | 共享主题 |
| `--cso-ui-danger-text` | 共享主题 |
| `--cso-ui-dialog-max-height` | 共享主题 |
| `--cso-ui-dialog-max-width` | 共享主题 |
| `--cso-ui-dialog-message-align` | 共享主题 |
| `--cso-ui-dialog-message-color` | 共享主题 |
| `--cso-ui-dialog-message-font-size` | 共享主题 |
| `--cso-ui-dialog-message-line-height` | 共享主题 |
| `--cso-ui-dialog-radius` | 共享主题 |
| `--cso-ui-dialog-width` | 共享主题 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-16` | 共享主题 |
| `--cso-ui-font-20` | 共享主题 |
| `--cso-ui-font-primary` | 共享主题 |
| `--cso-ui-font-secondary` | 共享主题 |
| `--cso-ui-layer-close-bg` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-length-28` | 共享主题 |
| `--cso-ui-length-32` | 共享主题 |
| `--cso-ui-length-40` | 共享主题 |
| `--cso-ui-length-44` | 共享主题 |
| `--cso-ui-length-48` | 共享主题 |
| `--cso-ui-length-80` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-line-strong` | 共享主题 |
| `--cso-ui-on-alert` | 共享主题 |
| `--cso-ui-on-alert-pressed` | 共享主题 |
| `--cso-ui-on-danger` | 共享主题 |
| `--cso-ui-on-danger-pressed` | 共享主题 |
| `--cso-ui-on-primary` | 共享主题 |
| `--cso-ui-on-primary-pressed` | 共享主题 |
| `--cso-ui-on-success` | 共享主题 |
| `--cso-ui-on-success-pressed` | 共享主题 |
| `--cso-ui-on-warning` | 共享主题 |
| `--cso-ui-on-warning-pressed` | 共享主题 |
| `--cso-ui-popup-center-radius` | 共享主题 |
| `--cso-ui-popup-title-font-size` | 共享主题 |
| `--cso-ui-popup-title-font-weight` | 共享主题 |
| `--cso-ui-popup-title-line-height` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-pressed` | 共享主题 |
| `--cso-ui-primary-soft` | 共享主题 |
| `--cso-ui-primary-soft-pressed` | 共享主题 |
| `--cso-ui-safe-area-top` | 共享主题 |
| `--cso-ui-success` | 共享主题 |
| `--cso-ui-success-pressed` | 共享主题 |
| `--cso-ui-success-soft` | 共享主题 |
| `--cso-ui-success-soft-pressed` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-warning` | 共享主题 |
| `--cso-ui-warning-pressed` | 共享主题 |
| `--cso-ui-warning-soft` | 共享主题 |
| `--cso-ui-warning-soft-pressed` | 共享主题 |

## 源代码

[ButtonRoot 组件源码](./sources/primitives/Button.tsx.txt) · [ButtonLabel 组件源码](./sources/primitives/Button.tsx.txt) · [ButtonIcon 组件源码](./sources/primitives/Button.tsx.txt) · [ButtonLoading 组件源码](./sources/primitives/Button.tsx.txt) · [useButtonState 组件源码](./sources/primitives/Button.tsx.txt) · [SwitchRoot 组件源码](./sources/primitives/Switch.tsx.txt) · [SwitchTrack 组件源码](./sources/primitives/Switch.tsx.txt) · [SwitchThumb 组件源码](./sources/primitives/Switch.tsx.txt) · [SwitchLabel 组件源码](./sources/primitives/Switch.tsx.txt) · [useSwitchState 组件源码](./sources/primitives/Switch.tsx.txt) · [Presence 组件源码](./sources/primitives/Presence.tsx.txt) · [PopupRoot 组件源码](./sources/primitives/Popup.tsx.txt) · [PopupBackdrop 组件源码](./sources/primitives/Popup.tsx.txt) · [PopupContent 组件源码](./sources/primitives/Popup.tsx.txt) · [PopupClose 组件源码](./sources/primitives/Popup.tsx.txt) · [PopupAnchor 组件源码](./sources/primitives/Popup.tsx.txt) · [PopupHeader 组件源码](./sources/primitives/Popup.tsx.txt) · [PopupTitle 组件源码](./sources/primitives/Popup.tsx.txt) · [PopupBody 组件源码](./sources/primitives/Popup.tsx.txt) · [usePopupState 组件源码](./sources/primitives/Popup.tsx.txt) · [DialogRoot 组件源码](./sources/primitives/Dialog.tsx.txt) · [DialogInput 组件源码](./sources/primitives/Dialog.tsx.txt) · [DialogConfirm 组件源码](./sources/primitives/Dialog.tsx.txt) · [DialogCancel 组件源码](./sources/primitives/Dialog.tsx.txt) · [DialogClose 组件源码](./sources/primitives/Dialog.tsx.txt) · [useDialogState 组件源码](./sources/primitives/Dialog.tsx.txt) · [SectionTitleRoot 组件源码](./sources/primitives/structure.ts.txt) · [SectionTitleEyebrow 组件源码](./sources/primitives/structure.ts.txt) · [SectionTitleHeading 组件源码](./sources/primitives/structure.ts.txt) · [SectionTitleDescription 组件源码](./sources/primitives/structure.ts.txt) · [文档源码](./sources/primitives/docs.md.txt)
