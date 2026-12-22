# KeyboardScrollView 键盘避让

KeyboardScrollView 统一处理 Input、Textarea、InputNumber 和 Search 的键盘避让。页面或弹层必须有明确的可用高度；无需逐字段配置 avoidKeyboard / softInputMode。只适用于纵向滚动。0.3.3 新增。

```tsx
import { KeyboardProvider, KeyboardScrollView, useKeyboard, useKeyboardAvoidance } from '@daisu-ui/ui';
import { KeyboardProviderRoot, KeyboardScrollViewRoot, KeyboardScrollViewport, KeyboardScrollSpace, KeyboardScrollCovered } from '@daisu-ui/ui/primitives';
```

## API 与宿主接入

KeyboardProvider 创建独立作用域，通常包在应用最外层。ConfigProvider 也提供默认作用域；嵌套 ConfigProvider 与原生 RootPortal 会继承来源作用域，显式嵌套 KeyboardProvider 才隔离。

KeyboardScrollView 的 mode 为 content（默认）或 overlay；flexible 默认为 true，填满父级 Flex 剩余空间，内容自适应弹层使用 false。其余属性透传给原生 scroll-view，className/style 作用在滚动节点。内容间隔为 12 CSS px，测量节流 32ms，失效的异步测量不会滚动新焦点或已卸载视口。避免嵌套多个纵向滚动视口。

useKeyboard() 返回 height（CSS px）、visible 和 reset()。宿主报告键盘已隐藏时调用 reset；reset 只清理布局状态，不关闭系统键盘。宿主键盘关闭订阅由业务实现，UI 不依赖 Flutter 协议。Android 原生高度按 SystemInfo.pixelRatio 转换；iOS 与 browserMedia=true 的 H5 使用 CSS px。H5 自定义宿主须注入 browserMedia=true。

固定搜索框或 Dialog 可在外层组件顶层调用 useKeyboardAvoidance()，将返回值传给 ConfigProvider.keyboardAvoidance。该 Hook 与 useKeyboard 必须处于同一 Provider 内，不在创建 Provider 的组件自身读取其后代作用域。KeyboardScrollView 的内部作用域会覆盖该 fallback。纯 Popup 的上移策略、保存按钮布局、业务字段仍由应用容器决定。

## 验收边界

自动测试覆盖单位换算、过期测量、键盘收起恢复、三类输入、覆盖式布局、独立作用域与原生 Portal 继承。浏览器无法证明 Android 键盘效果；原生 IME 回归单独执行。

## 表单内容

### 仅滚动内容区域

默认 mode="content"，增加可滚动空白并仅滚动被遮挡距离；键盘收起后恢复最初滚动位置。Navbar 和底部按钮放在视口之外。

```tsx
import { ConfigProvider, Navbar, Input, Textarea, Button } from '@daisu-ui/ui';

<KeyboardProvider>
  <ConfigProvider>
    <view
      style={{ height: '600px', display: 'flex', flexDirection: 'column' }}
    >
      <Navbar title="编辑" />
      <KeyboardScrollView>
        <Input placeholder="名称" />
        <Textarea placeholder="说明" />
      </KeyboardScrollView>
      <Button label="保存" />
    </view>
  </ConfigProvider>
</KeyboardProvider>
```

## 筛选弹层

### 按钮允许被键盘覆盖

overlay 固定原有外框，仅缩小键盘上方可见滚动区，覆盖区放在 scroll-view 外；不会把按钮推到键盘上方。Popup 本身不可同时设置键盘上移。

```tsx
import { Popup } from '@daisu-ui/ui';

<KeyboardProvider>
  <ConfigProvider>
    <Popup show position="bottom" title="筛选">
      <view
        style={{
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '500px',
        }}
      >
        <KeyboardScrollView mode="overlay" flexible={false}>
          <Input placeholder="关键词" />
        </KeyboardScrollView>
        <Button label="查询" />
      </view>
    </Popup>
  </ConfigProvider>
</KeyboardProvider>
```

## Attributes 属性

### KeyboardProvider

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |

### KeyboardScrollView

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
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
| scroll-orientation | Replacement of scroll-x and scroll-y | `'vertical' \| 'horizontal'` | — |
| bounces | Enable bounce effect | `boolean` | — |
| enable-scroll | Enable dragging | `boolean` | — |
| experimental-android-enable-new-overflow | Enables the experimental Android overflow clipping implementation for scroll-view. | `boolean` | — |
| scroll-bar-enable | Enable scrollbar | `boolean` | — |
| upper-threshold | Set upper threshold to bindscrolltoupper event. | `number` | — |
| lower-threshold | Set upper threshold to bindscrolltoupper event. | `number` | — |
| initial-scroll-offset | Initial scroll position, only effective once, in PX | `number` | — |
| initial-scroll-to-index | Scroll to specified child node on first screen, only effective once. All direct child nodes must be flatten=false. | `number` | — |
| bindscrolltoupper | This event is triggered when the upper/left edge of the scrolling area intersects with the visible area defined by the upperThreshold. | `(e: ScrollToUpperEvent) => void` | — |
| bindscrolltolower | This event is triggered when the lower/right edge of the scrolling area intersects with the visible area defined by the lowerThreshold. | `(e: ScrollToLowerEvent) => void` | — |
| bindscroll | This event is triggered when the scrollview is scrolling. | `(e: ScrollEvent) => void` | — |
| bindscrollend | This event is triggered when the scrollview's scroll ended. | `(e: ScrollEndEvent) => void` | — |
| bindcontentsizechanged | This event is triggered when the scrollview's content size changed. | `(e: ContentSizeChangedEvent) => void` | — |
| enable-scrollbar | Whether to display the scrollbar. | `boolean` | — |
| scroll-bar-auto-hide | Whether to hide the scrollbar automatically when it is inactive. | `boolean` | — |
| scroll-bar-width | Width of the scrollbar track, in px. | `number` | — |
| scroll-bar-thumb-width | Width of the scrollbar thumb, in px. | `number` | — |
| scroll-bar-thumb-min-length | Minimum length of the scrollbar thumb, in px. | `number` | — |
| scroll-bar-thumb-radius | Corner radius of the scrollbar thumb, in px. | `number` | — |
| scroll-bar-thumb-color | Color of the scrollbar thumb. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-thumb-active-color | Color of the scrollbar thumb while it is being dragged. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-thumb-hover-color | Color of the scrollbar thumb while the pointer is hovering over it. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-track-color | Color of the scrollbar track. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-auto-hide-delay | Delay before automatically hiding the scrollbar, in ms. | `number` | — |
| style | 根节点样式 | `CSSProperties` | — |
| mode | 展示或格式化模式 | `'content' \| 'overlay'` | — |
| flexible | Fill available space in a flex column. Disable for a content-sized sheet. | `boolean` | — |

### useKeyboard

```ts
useKeyboard(): KeyboardState
```

### useKeyboardAvoidance

```ts
useKeyboardAvoidance(): InputKeyboardAvoidance
```

### KeyboardProviderRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |

### KeyboardScrollViewRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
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
| scroll-orientation | Replacement of scroll-x and scroll-y | `'vertical' \| 'horizontal'` | — |
| bounces | Enable bounce effect | `boolean` | — |
| enable-scroll | Enable dragging | `boolean` | — |
| experimental-android-enable-new-overflow | Enables the experimental Android overflow clipping implementation for scroll-view. | `boolean` | — |
| scroll-bar-enable | Enable scrollbar | `boolean` | — |
| upper-threshold | Set upper threshold to bindscrolltoupper event. | `number` | — |
| lower-threshold | Set upper threshold to bindscrolltoupper event. | `number` | — |
| initial-scroll-offset | Initial scroll position, only effective once, in PX | `number` | — |
| initial-scroll-to-index | Scroll to specified child node on first screen, only effective once. All direct child nodes must be flatten=false. | `number` | — |
| bindscrolltoupper | This event is triggered when the upper/left edge of the scrolling area intersects with the visible area defined by the upperThreshold. | `(e: ScrollToUpperEvent) => void` | — |
| bindscrolltolower | This event is triggered when the lower/right edge of the scrolling area intersects with the visible area defined by the lowerThreshold. | `(e: ScrollToLowerEvent) => void` | — |
| bindscroll | This event is triggered when the scrollview is scrolling. | `(e: ScrollEvent) => void` | — |
| bindscrollend | This event is triggered when the scrollview's scroll ended. | `(e: ScrollEndEvent) => void` | — |
| bindcontentsizechanged | This event is triggered when the scrollview's content size changed. | `(e: ContentSizeChangedEvent) => void` | — |
| enable-scrollbar | Whether to display the scrollbar. | `boolean` | — |
| scroll-bar-auto-hide | Whether to hide the scrollbar automatically when it is inactive. | `boolean` | — |
| scroll-bar-width | Width of the scrollbar track, in px. | `number` | — |
| scroll-bar-thumb-width | Width of the scrollbar thumb, in px. | `number` | — |
| scroll-bar-thumb-min-length | Minimum length of the scrollbar thumb, in px. | `number` | — |
| scroll-bar-thumb-radius | Corner radius of the scrollbar thumb, in px. | `number` | — |
| scroll-bar-thumb-color | Color of the scrollbar thumb. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-thumb-active-color | Color of the scrollbar thumb while it is being dragged. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-thumb-hover-color | Color of the scrollbar thumb while the pointer is hovering over it. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-track-color | Color of the scrollbar track. Supported formats are named colors, #RGB, #RRGGBB, #RRGGBBAA, and comma-separated rgb(), rgba(), hsl(), and hsla(). | `string` | — |
| scroll-bar-auto-hide-delay | Delay before automatically hiding the scrollbar, in ms. | `number` | — |
| style | 根节点样式 | `CSSProperties` | — |
| mode | 展示或格式化模式 | `'content' \| 'overlay'` | `'content'` |
| flexible | Fill available space in a flex column. Disable for a content-sized sheet. | `boolean` | `true` |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| KeyboardScrollViewport | ScrollPartProps |
| KeyboardScrollSpace | ViewPartProps |
| KeyboardScrollCovered | ViewPartProps |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| KeyboardProvider.children | 自定义内容 | ReactNode |
| KeyboardScrollView.children | 自定义内容 | ReactNode |
| KeyboardProviderRoot.children | 自定义内容 | ReactNode |
| KeyboardScrollViewRoot.children | 自定义内容 | ReactNode |
| KeyboardScrollViewRoot.render | 自定义区域内容 | (state: KeyboardScrollViewRootState) => ReactNode |

## 数据类型

```tsx
export type KeyboardScrollViewRootState = {
  avoidance: InputKeyboardAvoidance;
  inset: number;
  overlay: ReturnType<typeof keyboardOverlayLayout> | null;
  frameStyle: CSSProperties;
  scrollProps: Omit<ComponentProps<'scroll-view'>, 'style'> & {
    style?: CSSProperties;
  };
};

export type KeyboardState = {
  /** Current keyboard height in CSS pixels. */
  height: number;
  visible: boolean;
  /** Clear layout state after a host keyboard-hidden event; does not close the OS keyboard. */
  reset: () => void;
};

export type InputKeyboardAvoidance = {
  onFocus?: (input: NodesRef) => void;
  onBlur?: (input: NodesRef) => void;
  onInput?: (input: NodesRef) => void;
  onKeyboardHeightChange?: (event: { height: number }) => void;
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

## 源代码

[KeyboardProvider 组件源码](./sources/keyboard-avoidance/KeyboardProvider.tsx.txt) · [KeyboardScrollView 组件源码](./sources/keyboard-avoidance/KeyboardScrollView.tsx.txt) · [useKeyboard 组件源码](./sources/keyboard-avoidance/useKeyboard.ts.txt) · [useKeyboardAvoidance 组件源码](./sources/keyboard-avoidance/useKeyboard.ts.txt) · [KeyboardProviderRoot 组件源码](./sources/keyboard-avoidance/KeyboardAvoidance.tsx.txt) · [KeyboardScrollViewRoot 组件源码](./sources/keyboard-avoidance/KeyboardAvoidance.tsx.txt) · [KeyboardScrollViewport 组件源码](./sources/keyboard-avoidance/KeyboardAvoidance.tsx.txt) · [KeyboardScrollSpace 组件源码](./sources/keyboard-avoidance/KeyboardAvoidance.tsx.txt) · [KeyboardScrollCovered 组件源码](./sources/keyboard-avoidance/KeyboardAvoidance.tsx.txt) · [示例源码](./sources/keyboard-avoidance/demo.tsx.txt) · [文档源码](./sources/keyboard-avoidance/docs.md.txt)
