# PagedList 分页列表

PagedList 默认使用 Daisu 自有原生列表：backend="native"；App 保留 refreshMode="native" 原生刷新，Web 默认 refreshMode="mts"。App 可显式选择 MTS 主线程刷新，需在目标设备验收性能。保留原生节点回收与按需渲染，不经过 FeedList；支持单列、多列、瀑布流、预加载、吸顶、曝光、上下拉状态及自定义展示。refreshMode="native" 可切换原生refresh，Web也使用MTS，通过主线程触摸与鼠标事件适配输入。FeedList仅作为显式兼容后端保留。它不发送请求、不维护业务记录或分页参数；刷新成功整体替换，加载下一页追加，去重由调用方处理。

```tsx
import { PagedList, PagedListItem } from '@daisu-ui/ui';
import { PagedListRoot, DataListBody } from '@daisu-ui/ui/primitives';
```

## 源码对照与公开能力

本实现直接对照[官方FeedList源码](https://github.com/lynx-family/lynx-ui/tree/main/packages/lynx-ui-feed-list)、其中useRefreshAndBounce及底层List实现，基于本机安装的3.141.0类型与Lynx 4.0验证；不把上游main的新引擎能力当成4.0支持。提供相应列表选项、全部List/FeedList滚动方法及边缘弹性选项；官方refreshOptions对应Daisu的refreshEnabled/refreshMode/refreshHeader与刷新事件，bounceableOptions对应bounceOptions；状态使用Daisu公开枚举，不声称是同名API的直接替换。

| 官方能力 | Daisu入口 |
|---|---|
| List全部公开布局/滚动/平台选项 | 同名顶层选项、受保护的listProps扩展 |
| 定位条目及内部节点 | scrollTo、scrollIntoID，支持成功/失败回调 |
| 自动滚动与可见条目 | autoScroll、getVisibleCells |
| 底部状态切换 | hasMore优先；未传时changeHasMoreStatus可切换 |
| 甩动边缘弹性、短内容弹性 | enableBounceEventInFling、alwaysBouncing |
| 上下边缘内容及触发距离 | upperBounceItem/lowerBounceItem、start/endBounceTriggerDistance |
| 横向RTL | enableRTL镜像手势与位移，不反转业务数据 |
| 吸附、嵌套与平台配置 | itemSnap、scrollPropagationBehavior、iOS/Android选项 |

## 滚动方法

listRef.scrollTo(animated,alignTo,index=0,offset=0,success?,fail?)支持top/bottom/middle/none。scrollIntoID(animated,alignTo,listItemID,id,index,offset=0,success?,fail?)先滚到条目，再在该条目内测量节点并调整偏移；索引包括调用方插入的分组项。ID只支持字母、数字、下划线、横线，PagedListItem用id指定原生ID。目标不存在、旧列表后端不支持内部定位、操作被新命令/卸载取消时调用fail；不吞掉错误或让旧回调滚动新页面。

autoScroll(rate,start,autoStop)控制原生自动滚动，常用rate为80px（每秒）；负值反向，其他单位按平台引擎支持解析。新滚动命令、停止或卸载会结束前一次自动滚动，程序滚动不触发MTS甩动弹性。getVisibleCells(success?,fail?)返回原生条目数据，不把方法发出当作获取成功。changeHasMoreStatus(false)用于未传hasMore的调用；传入hasMore时保持受控值优先。

## 边缘弹性与平台配置

bounceOptions包含enableBounces、singleSidedBounce、alwaysBouncing、enableBounceEventInFling、startBounceTriggerDistance、endBounceTriggerDistance、upperBounceItem、lowerBounceItem、estimatedWidth/estimatedHeight、validAnimationVersion，以及Daisu的阻尼/距离/回弹参数。默认使用RAF，validAnimationVersion=false改用可清理的8ms定时器。刷新头优先于上边缘内容；自定义边缘节点应给明确尺寸，横向可用estimatedWidth。原生甩动到实际边缘时才进入MTS减速/回弹；惯性露出刷新头不会发送刷新请求，取消不会刷新。onScrollToBounces在超过对应阈值后每次动作通知一次，可放顶层或bounceOptions内，顶层优先。

itemSnap.factor取0..1、offset为px，由原生引擎实现吸附；onSnapToItem观察结果。listMaxSize按实际内容收缩并限制最大尺寸。scrollPropagationBehavior=propagate时保留父级滚动链，iOS自动选择支持传播的传统列表，因而scrollIntoID会明确报告需要重构列表；preventPropagate按iOS父容器class/tag和Android嵌套能力执行，宿主必须提供真实容器信息。平台不支持的原生属性不会因为开放API而自动变成支持，按兼容性说明和目标设备验收。listProps不能覆盖身份、样式、主线程手势或内部加载事件；原生滚动/布局观察回调会组合执行。

## 布局、事件与MTS

listType/spanCount控制单列、宫格、瀑布流；mainAxisGap/crossAxisGap控制间距。preloadBufferCount控制屏外预加载，waterfall由引擎决定。stickyOffset配合PagedListItem sticky或原生sticky-top。lowerThreshold为距离，lowerThresholdItemCount为条目数，条目阈值优先；未传任意底部阈值时默认1条。横向列表保留滚动、分页与MTS边缘弹性，不提供横向下拉刷新。

refreshMode="mts"使用自有MTS驱动；App必须在pluginReactLynx({ engineVersion: '4.0', enableNewGesture: true })中开启新手势并重新构建Bundle，否则列表能滚动但下拉刷新不会触发。App接入官方NativeGesture API，Web接入主线程触摸与鼠标事件。当前web-core的NativeGesture注册为空实现，但MTS本身受支持，因此Web不回退整套刷新驱动；没有复制或调用FeedList的MTS刷新Hook。位移、阻尼与回弹全部在main thread运行；后台只接收状态跨越和按需节流的事件。手势仅在边缘同轴拖动时接管，横向子手势、普通点击、列表中段滚动保留给原生。取消、禁用、卸载均释放interceptGesture并停止帧循环，不改变enable-scroll来抢占手势。Web只在列表范围关闭浏览器默认overscroll，保留列表正常滚动和原始触摸事件。main-thread:gesture在App与内部手势同时识别；应避免给外部手势配置全屏强制拦截。

原生模式的bounceOptions不接管系统回弹。FeedList兼容模式仅沿用其已有刷新/弹性能力；自定义阻尼与回弹参数使用自有后端并显式设置refreshMode="mts"。Android实测MTS有额外慢帧开销，所以App默认保留原生刷新；不能将MTS描述为默认性能升级。App的原生识别、iOS手势仲裁、长列表性能须真机验证，离线逻辑测试不替代这些验收。

## 下拉进入二楼

在启用下拉刷新的纵向 Daisu 列表传入 `secondFloor` 即可开启二楼。启用后使用 MTS 刷新驱动。App 宿主需要 Lynx 4.0 的新手势配置。达到普通刷新阈值时松手会刷新。达到二楼阈值时刷新头显示「松手进入二楼」，此时松手会展开覆盖列表视口的内容。拖回较短距离时按实际松手位置处理。

`secondFloor.threshold` 按阻尼后的位移计算，单位为 px。默认取 100px 和普通刷新阈值加 24px 中的较大值，配置值须大于普通刷新阈值。驱动为二楼预留足够的最大下拉位移。`readyHeader` 可替换进入提示，`render({ close })` 渲染内容并提供退出操作，`onChange(open)` 通知打开与关闭。`PagedListRef` 也提供 `openSecondFloor()` 和 `closeSecondFloor()`。

## 刷新与列表契约

刷新状态为 idle、pulling、ready、refreshing、success、error；底部为idle、loading、error、finished。bindheaderoffset只在跨越状态边界时更新React状态，不把逐帧拖动距离写回整页。refreshThreshold设置刷新头高度（默认50px），原生refresh以头部高度作为触发阈值。refreshCompleteDelay为完成反馈保留时间，默认失败1200ms、成功0；显式0可立即收起，上限5000ms，组件卸载清理。onRefresh推荐返回请求Promise：reject自动展示失败原因，即使离线请求快速失败且refreshing=true未独立渲染也能得到反馈；请求成功时resolve，业务catch后须重新抛出失败，不用void丢弃Promise。未返回Promise的调用继续通过refreshing/refreshError控制；错误反馈期间不会被迟到的状态重置为刷新中，旧请求与旧计时器不能收起新一轮。默认MTS模式在主线程直接更新transform，支持阻尼、最大拖动距离、回弹时长与spring/ease-out/linear曲线；原生模式的回弹由Lynx原生refresh处理。

原生后端的listRef使用从@daisu-ui/ui导入的PagedListRef，可调用startRefresh()、finishRefresh()、scrollTo(animated, alignTo, index, offset)；startRefresh先回到列表顶部，再展开刷新头。未传listRef时仍可正常下拉和自动结束刷新。已有FeedListRef与原调用方式保持兼容；backend默认native；refreshMode在App默认native、Web默认mts；显式backend="feed-list"可对照旧后端。切换后端或布局建议使用key重建列表，并保留业务记录。

首次请求直接执行数据请求并用refreshing锁定交互，不调用startRefresh，不展示下拉刷新反馈；仅用户下拉或明确调用startRefresh时展开刷新头。Web宿主从@daisu-ui/ui/web导入pagedListWebStyleRules，合并到lynx-view.injectStyleRules，避免原生refresh首次布局的平滑归位动画；首次交互后保持原生回弹。

Web原生refresh的statechange支持不完整，使用headeroffset推导下拉/松手状态。Android/iOS须分别验收真实拖动、阈值、回弹、关闭后滚动和长列表回收；浏览器通过不代表原生性能验收。

设计参考：[z-paging-x](https://github.com/SmileZXLee/uni-z-paging-x)，参考状态划分、刷新替换/分页追加与自定义插槽；实现使用ReactLynx及Lynx原生元素，未引入uni-app/UTS运行时。

## 基础用法

### 原生下拉刷新与加载更多

默认提供完整底部状态，无需再手写 footer。默认加载文案为“加载中”、结束文案为“没有更多数据”，业务页无自定义需求时不传loadingText/finishedText。示例只用可清理定时器模拟异步，实际回调通过统一请求层获取数据；必须同步置 refreshing/loading 为true，在finally恢复false。初次加载不等同于下拉刷新；上下拉互斥，失败后触底不自动重试。listId全页面唯一，父级高度明确，children为具有稳定key/item-key的list-item。

```tsx
import { useRef, useState, useEffect } from '@lynx-js/react';

import type { PagedListRef } from '@daisu-ui/ui';

const listRef = useRef<PagedListRef | null>(null);

const [refreshing, setRefreshing] = useState(false);

const [loading, setLoading] = useState(false);

const [count, setCount] = useState(20);

useEffect(() => {
  if (!refreshing && !loading) return;
  const timer = setTimeout(() => {
    if (refreshing) setCount(20);
    else setCount((value) => value + 20);
    setRefreshing(false);
    setLoading(false);
  }, 300);
  return () => clearTimeout(timer);
}, [refreshing, loading]);

<view style={{ height: '480px', display: 'flex', flexDirection: 'column' }}>
  <PagedList
    backend="native"
    listId="guide-paged-list"
    listRef={listRef}
    refreshing={refreshing}
    loading={loading}
    hasMore={count < 60}
    onRefresh={() => setRefreshing(true)}
    onLoadMore={() => setLoading(true)}
  >
    {Array.from({ length: count }, (_, index) => (
      <list-item key={String(index)} item-key={String(index)}>
        <view style={{ height: '64px' }}>
          <text>{index + 1}</text>
        </view>
      </list-item>
    ))}
  </PagedList>
</view>
```

## 空态与错误态

### 默认缺省页与自定义插槽

接口成功返回空数组使用empty，失败且无可展示记录使用error；loading/refreshing期间均不闪现缺省页。默认复用Empty，错误页提供重新加载按钮，优先onRetry，否则onRefresh；不要求开启加载更多。emptyProps/errorProps可配置插图和文案；emptyContent/errorContent替换整块内容，errorContent支持retry=>ReactNode，插槽内不包list-item。缺省页由列表按自身视口居中，自动占满多列；空态/错误态不展示分页底部。已有数据请求失败保留children，仅设置loadMoreError，不传error，不需要额外顶部错误提示。

```tsx
import { Button } from '@daisu-ui/ui';

const [failed, setFailed] = useState(false);

<view style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
  <Button label="切换请求错误" onTap={() => setFailed((value) => !value)} />
  <PagedList
    listId="guide-list-states"
    refreshing={false}
    loading={false}
    empty={!failed}
    error={failed ? '网络暂时不可用' : false}
    emptyProps={{ tip: '暂无符合条件的记录' }}
    loadMoreEnabled={false}
    onRefresh={() => setFailed(false)}
    onLoadMore={() => {}}
  />
</view>
```

## 缺省页插槽

### 业务自定义空态和错误重试

error优先于empty；emptyContent/errorContent为undefined时显示默认页，null显式隐藏内容。插槽是内容而非额外蒙层，保留下拉重试；请求错误和成功空数组必须分开判断。

```tsx
import { Empty } from '@daisu-ui/ui';

<view style={{ height: '320px' }}>
  <PagedList
    listId="guide-list-state-slots"
    refreshing={false}
    empty
    error="请求失败"
    onRefresh={() => {}}
    onLoadMore={() => {}}
    emptyContent={<Empty tip="自定义空态" />}
    errorContent={(retry) => (
      <view>
        <text>连接暂时不可用</text>
        <Button label="重新加载" onTap={retry} />
      </view>
    )}
  />
</view>
```

## 失败恢复

### 保留记录并显式重试

loadMoreError支持布尔值或错误文字；错误态阻止自动触底请求，点击重试优先调用onRetry，未设置时调用onLoadMore。页码只在请求成功后推进，失败后重试原页。refreshError控制本轮刷新结束反馈，不清空原记录。

```tsx
const listRef = useRef<PagedListRef | null>(null);

<view style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
  <PagedList
    backend="native"
    listId="guide-paged-error"
    listRef={listRef}
    refreshing={false}
    loading={false}
    loadMoreError="网络暂时不可用"
    onRefresh={() => {}}
    onLoadMore={() => {}}
    onRetry={() => {}}
  >
    <list-item key="saved" item-key="saved">
      <text>请求失败时仍保留已有记录</text>
    </list-item>
  </PagedList>
</view>
```

## 自定义展示

### 刷新头和底部状态插槽

refreshHeader可传静态ReactElement或状态渲染函数。renderFooter收到状态及操作函数；刷新头/底部渲染函数保持纯渲染，不发送请求、不调用宿主，也不标记background only；点击操作使用传入的后台回调。footer优先于标准底部与renderFooter，footer=null显式隐藏；footer自定义节点须自行包list-item。autoLoadMore=false关闭触底自动请求，仍可点击底部加载。refreshEnabled/loadMoreEnabled分别控制上下拉。

```tsx
<view style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
  <PagedList
    backend="native"
    listId="guide-paged-custom"
    refreshing={false}
    hasMore={false}
    onRefresh={() => {}}
    onLoadMore={() => {}}
    refreshHeader={(state) => <text>{state}</text>}
    renderFooter={(state, retry) => (
      <Button
        label={
          state === 'error'
            ? '点击重试'
            : state === 'finished'
              ? '没有更多了'
              : '加载更多'
        }
        disabled={state === 'loading' || state === 'finished'}
        onTap={retry}
      />
    )}
  >
    <list-item key="one" item-key="one">
      <text>自定义状态展示</text>
    </list-item>
  </PagedList>
</view>
```

## 下拉进入二楼

### 自定义二楼内容

threshold 是阻尼后的下拉位移。达到二楼阈值后松手进入，调用 render 提供的 close 返回列表。

```tsx
<view style={{ height: '400px' }}>
  <PagedList
    listId="guide-second-floor"
    refreshing={false}
    onRefresh={() => Promise.resolve()}
    onLoadMore={() => {}}
    hasMore={false}
    secondFloor={{
      threshold: 100,
      render: ({ close }) => (
        <view
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Button label="返回列表" onTap={close} />
        </view>
      ),
    }}
  >
    <PagedListItem itemKey="row">
      <text>列表内容</text>
    </PagedListItem>
  </PagedList>
</view>
```

## MTS与布局

### 主线程刷新、多列和曝光

App和Web默认均启用MTS；Web使用主线程触摸/鼠标输入，App使用NativeGesture，仍须分别验收。waterfall预加载策略、吸顶和可见信息以目标引擎为准。PagedListItem用于统一曝光回调，原生list-item仍可直接使用。

```tsx
const [refreshing, setRefreshing] = useState(false);

useEffect(() => {
  if (!refreshing) return;
  const timer = setTimeout(() => setRefreshing(false), 500);
  return () => clearTimeout(timer);
}, [refreshing]);

<view style={{ height: '480px' }}>
  <PagedList
    refreshMode="mts"
    listId="guide-mts-grid"
    refreshing={refreshing}
    onRefresh={() => setRefreshing(true)}
    onLoadMore={() => {}}
    listType="waterfall"
    spanCount={2}
    preloadBufferCount={4}
    mainAxisGap={8}
    crossAxisGap={8}
    lowerThreshold={120}
    stickyOffset={0}
    bounceOptions={{
      damping: 0.55,
      maxPullDistance: 180,
      reboundDuration: 280,
      reboundEasing: 'spring',
      singleSidedBounce: 'both',
    }}
    onItemAppear={(item) => {
      console.log('曝光', item.itemKey);
    }}
  >
    <PagedListItem
      itemKey="section"
      fullSpan
      sticky="top"
      estimatedSize={40}
    >
      <view style={{ height: '40px', backgroundColor: 'var(--cso-ui-bg)' }}>
        <text>固定分组</text>
      </view>
    </PagedListItem>
    {[80, 120, 100, 140].map((height, index) => (
      <PagedListItem
        key={String(index)}
        itemKey={String(index)}
        index={index}
        estimatedSize={height}
      >
        <view style={{ height: height + 'px' }}>
          <text>{index + 1}</text>
        </view>
      </PagedListItem>
    ))}
  </PagedList>
</view>
```

## 主线程回调

### 按拖动进度直接更新提示图标

main-thread回调必须声明main thread，节点放在useMainThreadRef中，不能直接使用后台ref或setState。业务请求留在onRefresh/onLoadMore。onRefreshOffsetChange为节流后的后台观测接口；onHeaderReleased只在真实松手时触发。示例用定时器模拟请求，实际接口仍在后台执行。

```tsx
import { useMainThreadRef } from '@lynx-js/react';

import type { MainThread } from '@lynx-js/types';

const marker = useMainThreadRef<MainThread.Element | null>(null);

const [refreshing, setRefreshing] = useState(false);

useEffect(() => {
  if (!refreshing) return;
  const timer = setTimeout(() => setRefreshing(false), 500);
  return () => clearTimeout(timer);
}, [refreshing]);

<view style={{ height: '320px' }}>
  <PagedList
    listId="guide-mts-motion"
    refreshing={refreshing}
    onRefresh={() => setRefreshing(true)}
    onLoadMore={() => {}}
    main-thread:onRefreshOffsetChange={(event) => {
      'main thread';
      marker.current?.setStyleProperty(
        'opacity',
        String(Math.min(1, event.percent)),
      );
    }}
    refreshHeader={
      <view main-thread:ref={marker}>
        <text>刷新进度</text>
      </view>
    }
  >
    <PagedListItem itemKey="content" estimatedSize={600}>
      <view style={{ height: '600px' }}>
        <text>拖动反馈留在主线程</text>
      </view>
    </PagedListItem>
  </PagedList>
</view>
```

## 完整滚动方法

### 内部定位、自动滚动和可见项

所有方法从公开PagedListRef调用。scrollIntoID的listItemID在目标id之前；不混用itemKey、数组索引和原生ID。自动滚动按px/s演示，结束后可停止，组件卸载也会清理。

```tsx
const list = useRef<PagedListRef | null>(null);

<view style={{ height: '480px', display: 'flex', flexDirection: 'column' }}>
  <view style={{ display: 'flex', flexDirection: 'row' }}>
    <Button
      label="定位第10项"
      onTap={() => {
        'background only';
        list.current?.scrollIntoID(
          true,
          'middle',
          'guide-row-10',
          'guide-field-10',
          9,
          0,
          () => console.log('定位完成'),
          (error) => console.error(error),
        );
      }}
    />
    <Button
      label="自动滚动"
      onTap={() => {
        'background only';
        list.current?.autoScroll('80px', true, true);
      }}
    />
    <Button
      label="停止"
      onTap={() => {
        'background only';
        list.current?.autoScroll('0px', false, true);
      }}
    />
    <Button
      label="可见项"
      onTap={() => {
        'background only';
        list.current?.getVisibleCells(
          (result) => console.log(result),
          (error) => console.error(error),
        );
      }}
    />
  </view>
  <PagedList
    listId="guide-list-methods"
    listRef={list}
    refreshing={false}
    refreshEnabled={false}
    hasMore={false}
    footer={null}
    onRefresh={() => {}}
    onLoadMore={() => {}}
    itemSnap={{ factor: 0, offset: 0 }}
  >
    {Array.from({ length: 30 }, (_, index) => (
      <PagedListItem
        key={String(index)}
        itemKey={String(index)}
        id={'guide-row-' + (index + 1)}
        estimatedSize={76}
      >
        <view id={'guide-field-' + (index + 1)} style={{ height: '76px' }}>
          <text>{index + 1}</text>
        </view>
      </PagedListItem>
    ))}
  </PagedList>
</view>
```

## 横向边缘

### RTL与自定义边缘内容

RTL镜像横向边缘手势与位移，不负责业务顺序。刷新只支持纵向，横向仍可做滚动、分页和边缘弹性；上下边缘表示逻辑起点/终点。

```tsx
<view style={{ height: '240px', display: 'flex', flexDirection: 'column' }}>
  <PagedList
    listId="guide-list-rtl"
    refreshing={false}
    refreshEnabled={false}
    onRefresh={() => {}}
    onLoadMore={() => {}}
    loadMoreEnabled={false}
    scrollOrientation="horizontal"
    enableRTL
    bounceOptions={{
      alwaysBouncing: true,
      enableBounceEventInFling: true,
      singleSidedBounce: 'both',
      estimatedWidth: 80,
      upperBounceItem: (
        <view style={{ width: '80px' }}>
          <text>开始边缘</text>
        </view>
      ),
      lowerBounceItem: (
        <view style={{ width: '80px' }}>
          <text>结束边缘</text>
        </view>
      ),
    }}
  >
    {[1, 2, 3, 4].map((item) => (
      <PagedListItem
        key={String(item)}
        itemKey={String(item)}
        estimatedSize={160}
      >
        <view style={{ width: '160px', height: '120px' }}>
          <text>{item}</text>
        </view>
      </PagedListItem>
    ))}
  </PagedList>
</view>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认true，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户手势首次跨过松手刷新阈值，同一次下拉抖动不重复；首次加载、命令刷新、加载更多不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<PagedList
  listId="haptic-list"
  refreshing={false}
  onRefresh={() => {}}
  onLoadMore={() => {}}
  enableHapticFeedback
  hapticFeedbackType="selection"
/>
```

## Attributes 属性

### PagedList

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| listId | 页面及保活场景内唯一的列表标识 | `string` | 必填 |
| refreshing | 下拉刷新状态，回调开始设 true，结束设 false | `boolean` | 必填 |
| catchLongPress | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `NativeListProps['catchlongpress']` | — |
| listType | single单列、flow宫格、waterfall瀑布流；默认single | `'single' \| 'flow' \| 'waterfall'` | — |
| spanCount | 多列布局列数，正整数；single固定为1 | `number` | — |
| scrollOrientation | vertical纵向或horizontal横向；横向关闭下拉刷新，仍可分页和弹性 | `'vertical' \| 'horizontal'` | — |
| preloadBufferCount | 屏外预加载条目数，默认0；waterfall由底层引擎控制 | `number` | — |
| mainAxisGap | 列表主轴间距，px，默认0 | `number` | — |
| crossAxisGap | 多列交叉轴间距，px，默认0 | `number` | — |
| stickyOffset | 吸顶偏移，px；配合PagedListItem sticky或原生sticky-top | `number` | — |
| initialScrollIndex | 首次滚动到的条目索引，不调用刷新；后续跳转使用listRef.scrollTo | `number` | — |
| enableScroll | 是否允许列表滚动；false同时禁用手势刷新并释放MTS拦截 | `boolean` | — |
| enableScrollBar | 是否显示滚动条，默认false | `boolean` | — |
| bounces | 是否启用边缘弹性，默认true；false仍允许明确启用的下拉刷新 | `boolean` | — |
| itemSnap | 原生条目吸附配置{factor:0..1,offset:px}，配合onSnapToItem观察；按目标引擎支持执行 | `NativeListProps['item-snap']` | — |
| upperThreshold | 距离顶部多少px触发到顶事件；设置条目阈值后以条目优先 | `number` | — |
| lowerThreshold | 距离底部多少px触发加载；未设置任意底部阈值时默认剩余1条 | `number` | — |
| upperThresholdItemCount | 顶部剩余条目阈值，优先于upperThreshold | `number` | — |
| lowerThresholdItemCount | 底部剩余条目阈值，优先于lowerThreshold | `number` | — |
| scrollEventThrottle | 滚动事件间隔，默认200ms；显式订阅主线程onScroll时MTS使用16ms，后台回调仍按此值节流 | `number` | — |
| showVisibleItemInfoInScrollEvent | 请求在滚动事件中附带可见条目数据；各端按引擎支持返回 | `boolean` | — |
| main-thread:onScroll | 主线程滚动回调，函数首行须为main thread；不得直接setState或请求接口 | `(event: PagedListMainThreadScrollEvent) => void` | — |
| main-thread:onScrollEnd | 主线程原生停止事件，detail/params.state=1时通知 | `(event: PagedListMainThreadScrollStateEvent) => void` | — |
| main-thread:onLayoutChange | 主线程尺寸变化事件，与MTS内部度量组合 | `(event: MainThread.LayoutChangeEvent) => void` | — |
| main-thread:onLayoutComplete | 主线程布局完成事件，与内部度量/自适应尺寸组合 | `(event: PagedListMainThreadLayoutEvent) => void` | — |
| main-thread:onTouchStart | 主线程触摸开始观察，不替换内部手势驱动 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onTouchMove | 主线程触摸移动观察，不替换内部手势驱动 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onTouchEnd | 主线程触摸结束观察，不替换内部手势驱动 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onTouchCancel | 主线程触摸取消观察；内部仍释放拦截 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onRefreshOffsetChange | 主线程逐帧刷新位移回调，直接驱动自定义动画；不得做业务请求 | `(event: PagedListRefreshOffset) => void` | — |
| main-thread:gesture | App上与内部边缘手势同时识别的额外Gesture；当前Web引擎手势注册为空实现，Web使用MTS触摸/鼠标输入 | `GestureKind` | — |
| refreshMode | App默认native原生refresh，Web默认mts主线程触摸/鼠标；App显式mts需开启enableNewGesture并验收性能 | `'native' \| 'mts'` | — |
| bounceOptions | MTS阻尼、距离、回弹、甩动、边缘内容和通知参数；refreshEnabled时刷新头优先于upperBounceItem | `PagedListBounceOptions` | — |
| refreshOffsetThrottle | 后台位移回调间隔，默认100ms；主线程回调不节流，状态跨越单独通知 | `number` | — |
| enableRTL | 镜像横向MTS手势和视觉位移，不反转业务数据；原生滚动位置作逻辑归一化 | `boolean` | — |
| debugLog | 打开状态/方法诊断日志，默认false | `boolean` | — |
| loading | 请求进行中；与refreshing互斥，首次请求用它锁定交互并避免闪现空态 | `boolean` | — |
| hasMore | 是否还有下一页；false显示结束状态并停止触底请求 | `boolean` | — |
| loadMoreError | 追加失败标记或错误文字；失败后仅显式点击重试 | `boolean \| string` | — |
| refreshError | 本轮刷新失败，用于刷新结束反馈 | `boolean` | — |
| refreshEnabled | 是否允许下拉刷新 | `boolean` | — |
| loadMoreEnabled | 是否允许加载更多及默认底部 | `boolean` | — |
| autoLoadMore | 是否触底自动请求；关闭后仍可点击底部手动加载 | `boolean` | — |
| refreshThreshold | 刷新头高度及原生触发阈值，默认50px，最小24px | `number` | — |
| refreshCompleteDelay | 完成反馈停留毫秒数；默认失败1200、成功0，显式0立即收起，上限5000，卸载清理 | `number` | — |
| refreshHeader | 静态刷新头或按刷新状态生成的ReactElement | `ReactElement \| ((state: PagedListRefreshState) => ReactElement)` | — |
| secondFloor | Enables the second floor on the vertical Daisu backend and selects MTS refresh. | `PagedListSecondFloorOptions` | — |
| footer | 覆盖标准底部；undefined使用标准状态，null隐藏；自定义节点须包list-item | `ReactElement \| null` | — |
| loadMoreFooter | 未结束时的自定义list-item底部，兼容官方命名；优先于renderFooter，footer覆盖一切 | `ReactElement` | — |
| noMoreDataFooter | 结束时自定义list-item底部；由受控hasMore或changeHasMoreStatus切换 | `ReactElement` | — |
| pullingText | 下拉提示文字 | `string` | — |
| releaseText | 松手刷新提示文字 | `string` | — |
| refreshingText | 刷新中文字 | `string` | — |
| refreshCompleteText | 刷新成功反馈 | `string` | — |
| refreshErrorText | 刷新失败反馈 | `string` | — |
| loadMoreText | 空闲底部文字 | `string` | — |
| loadingText | 加载中文字，默认加载中 | `string` | — |
| finishedText | 结束文字，默认没有更多数据，无需在业务页重复传入 | `string` | — |
| errorText | 覆盖追加失败文字 | `string` | — |
| empty | 请求成功无记录时传true；请求中不闪现空态，不从children推断数据 | `boolean` | — |
| emptyContent | 覆盖默认空态内容，无需包list-item；null显式隐藏内容 | `ReactNode` | — |
| emptyProps | 默认空态的Empty公开属性，可配置tip/image/bottom等 | `EmptyProps` | — |
| error | 没有可展示记录时的整页错误，支持布尔值或错误文字；有记录失败使用loadMoreError | `boolean \| string` | — |
| errorContent | 整页错误插槽，支持节点或(retry)=>ReactNode；无需包list-item | `ReactNode \| ((retry: () => void) => ReactNode)` | — |
| errorProps | 默认错误态的Empty公开属性，可定制插图、提示和操作 | `EmptyProps` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 原生列表项，提供一致且稳定的key与item-key | `ReactNode` | — |
| backend | 默认native自有列表；feed-list仅供显式兼容对照 | `'native' \| 'feed-list'` | — |
| listRef | 默认自有PagedListRef，提供完整滚动/刷新方法；兼容FeedListRef | `RefObject<PagedListRef \| null> \| RefObject<FeedListRef \| null>` | — |
| listProps | 原生扩展属性；身份/样式/主线程事件受保护，滚动和分页事件统一组合，顶层配置优先 | `Omit<NativeListProps, 'id' \| 'ref' \| 'children' \| 'style'>` | — |
| name | 原生列表名称 | `string` | — |
| enableScrollMonitor | 开启原生滚动监测，默认遵循引擎配置 | `boolean` | — |
| scrollMonitorTag | 原生滚动监测标识 | `string` | — |
| iosEnableSimultaneousTouch | iOS同时接收触摸，默认true；交互与容器兼容性需设备验证 | `boolean` | — |
| iosScrollsToTop | iOS点击状态栏回到列表顶部，默认true | `boolean` | — |
| shouldRequestStateRestore | 开启原生条目复用状态恢复及相关内部通知 | `boolean` | — |
| listMaxSize | 内容自适应最大主轴尺寸，px；内容不足时收缩，增长时恢复；不使用全屏尺寸代替实际内容 | `number` | — |
| useRefactorList | 默认true；iOS显式选择propagate时改为支持该策略的传统列表；scrollIntoID要求true | `boolean` | — |
| needLayoutCompleteInfo | 请求原生布局明细；MTS度量和listMaxSize会自动请求所需信息 | `boolean` | — |
| scrollPropagationBehavior | native默认策略、propagate向外传播、preventPropagate限制传播；iOSpropagate自动选择传统列表，其他平台遵循引擎支持 | `ScrollPropagationBehavior` | — |
| temporaryBlockScrollClass | iOS preventPropagate需宿主提供被阻止父容器类名；默认BDXLynxViewPager | `string` | — |
| temporaryBlockScrollTag | iOS preventPropagate需宿主配合的父容器UIView Tag，默认0 | `number` | — |
| temporaryAndroidEnableOverflow | Android原生列表overflow能力，默认true | `boolean` | — |
| debugLogLevel | 0关闭、1方法失败、2状态、3方法参数；不逐帧输出动画日志 | `0 \| 1 \| 2 \| 3` | — |
| exposureScene | 列表和PagedListItem曝光场景，默认条目继承listId | `string` | — |
| exposureID | 整个列表的原生曝光ID | `string` | — |
| catchTouchCancel | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |
| catchTouchStart | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |
| catchTouchEnd | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |
| catchTouchMove | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |

### PagedListItem

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| itemKey | 必传、列表内唯一、稳定的条目标识，同时用于曝光ID | `string` | 必填 |
| id | 条目原生ID；scrollIntoID用其限定目标范围，区别于itemKey | `string` | — |
| index | 业务条目索引，透传给曝光回调，不从原生回收索引推导 | `number` | — |
| estimatedSize | 条目主轴预估大小px；瀑布流尽量提供接近实际的高度 | `number` | — |
| fullSpan | 在多列布局中占满整行；默认底部始终占满整行 | `boolean` | — |
| sticky | top吸顶或bottom吸底；自动禁止该列表项flatten | `'top' \| 'bottom'` | — |
| recyclable | 是否允许原生回收，默认遵循引擎配置 | `boolean` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 原生列表项，提供一致且稳定的key与item-key | `ReactNode` | 必填 |

### PagedListRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| listId | 页面及保活场景内唯一的列表标识 | `string` | 必填 |
| refreshing | 下拉刷新状态，回调开始设 true，结束设 false | `boolean` | 必填 |
| catchLongPress | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `NativeListProps['catchlongpress']` | — |
| listType | single单列、flow宫格、waterfall瀑布流；默认single | `'single' \| 'flow' \| 'waterfall'` | — |
| spanCount | 多列布局列数，正整数；single固定为1 | `number` | — |
| scrollOrientation | vertical纵向或horizontal横向；横向关闭下拉刷新，仍可分页和弹性 | `'vertical' \| 'horizontal'` | — |
| preloadBufferCount | 屏外预加载条目数，默认0；waterfall由底层引擎控制 | `number` | — |
| mainAxisGap | 列表主轴间距，px，默认0 | `number` | — |
| crossAxisGap | 多列交叉轴间距，px，默认0 | `number` | — |
| stickyOffset | 吸顶偏移，px；配合PagedListItem sticky或原生sticky-top | `number` | — |
| initialScrollIndex | 首次滚动到的条目索引，不调用刷新；后续跳转使用listRef.scrollTo | `number` | — |
| enableScroll | 是否允许列表滚动；false同时禁用手势刷新并释放MTS拦截 | `boolean` | — |
| enableScrollBar | 是否显示滚动条，默认false | `boolean` | — |
| bounces | 是否启用边缘弹性，默认true；false仍允许明确启用的下拉刷新 | `boolean` | — |
| itemSnap | 原生条目吸附配置{factor:0..1,offset:px}，配合onSnapToItem观察；按目标引擎支持执行 | `NativeListProps['item-snap']` | — |
| upperThreshold | 距离顶部多少px触发到顶事件；设置条目阈值后以条目优先 | `number` | — |
| lowerThreshold | 距离底部多少px触发加载；未设置任意底部阈值时默认剩余1条 | `number` | — |
| upperThresholdItemCount | 顶部剩余条目阈值，优先于upperThreshold | `number` | — |
| lowerThresholdItemCount | 底部剩余条目阈值，优先于lowerThreshold | `number` | — |
| scrollEventThrottle | 滚动事件间隔，默认200ms；显式订阅主线程onScroll时MTS使用16ms，后台回调仍按此值节流 | `number` | — |
| showVisibleItemInfoInScrollEvent | 请求在滚动事件中附带可见条目数据；各端按引擎支持返回 | `boolean` | — |
| main-thread:onScroll | 主线程滚动回调，函数首行须为main thread；不得直接setState或请求接口 | `(event: PagedListMainThreadScrollEvent) => void` | — |
| main-thread:onScrollEnd | 主线程原生停止事件，detail/params.state=1时通知 | `(event: PagedListMainThreadScrollStateEvent) => void` | — |
| main-thread:onLayoutChange | 主线程尺寸变化事件，与MTS内部度量组合 | `(event: MainThread.LayoutChangeEvent) => void` | — |
| main-thread:onLayoutComplete | 主线程布局完成事件，与内部度量/自适应尺寸组合 | `(event: PagedListMainThreadLayoutEvent) => void` | — |
| main-thread:onTouchStart | 主线程触摸开始观察，不替换内部手势驱动 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onTouchMove | 主线程触摸移动观察，不替换内部手势驱动 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onTouchEnd | 主线程触摸结束观察，不替换内部手势驱动 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onTouchCancel | 主线程触摸取消观察；内部仍释放拦截 | `(event: MainThread.TouchEvent) => void` | — |
| main-thread:onRefreshOffsetChange | 主线程逐帧刷新位移回调，直接驱动自定义动画；不得做业务请求 | `(event: PagedListRefreshOffset) => void` | — |
| main-thread:gesture | App上与内部边缘手势同时识别的额外Gesture；当前Web引擎手势注册为空实现，Web使用MTS触摸/鼠标输入 | `GestureKind` | — |
| refreshMode | App默认native原生refresh，Web默认mts主线程触摸/鼠标；App显式mts需开启enableNewGesture并验收性能 | `'native' \| 'mts'` | — |
| bounceOptions | MTS阻尼、距离、回弹、甩动、边缘内容和通知参数；refreshEnabled时刷新头优先于upperBounceItem | `PagedListBounceOptions` | — |
| refreshOffsetThrottle | 后台位移回调间隔，默认100ms；主线程回调不节流，状态跨越单独通知 | `number` | — |
| enableRTL | 镜像横向MTS手势和视觉位移，不反转业务数据；原生滚动位置作逻辑归一化 | `boolean` | — |
| debugLog | 打开状态/方法诊断日志，默认false | `boolean` | — |
| loading | 请求进行中；与refreshing互斥，首次请求用它锁定交互并避免闪现空态 | `boolean` | — |
| hasMore | 是否还有下一页；false显示结束状态并停止触底请求 | `boolean` | — |
| loadMoreError | 追加失败标记或错误文字；失败后仅显式点击重试 | `boolean \| string` | — |
| refreshError | 本轮刷新失败，用于刷新结束反馈 | `boolean` | — |
| refreshEnabled | 是否允许下拉刷新 | `boolean` | — |
| loadMoreEnabled | 是否允许加载更多及默认底部 | `boolean` | — |
| autoLoadMore | 是否触底自动请求；关闭后仍可点击底部手动加载 | `boolean` | — |
| refreshThreshold | 刷新头高度及原生触发阈值，默认50px，最小24px | `number` | — |
| refreshCompleteDelay | 完成反馈停留毫秒数；默认失败1200、成功0，显式0立即收起，上限5000，卸载清理 | `number` | — |
| refreshHeader | 静态刷新头或按刷新状态生成的ReactElement | `ReactElement \| ((state: PagedListRefreshState) => ReactElement)` | — |
| secondFloor | Enables the second floor on the vertical Daisu backend and selects MTS refresh. | `PagedListSecondFloorOptions` | — |
| footer | 覆盖标准底部；undefined使用标准状态，null隐藏；自定义节点须包list-item | `ReactElement \| null` | — |
| loadMoreFooter | 未结束时的自定义list-item底部，兼容官方命名；优先于renderFooter，footer覆盖一切 | `ReactElement` | — |
| noMoreDataFooter | 结束时自定义list-item底部；由受控hasMore或changeHasMoreStatus切换 | `ReactElement` | — |
| pullingText | 下拉提示文字 | `string` | — |
| releaseText | 松手刷新提示文字 | `string` | — |
| refreshingText | 刷新中文字 | `string` | — |
| refreshCompleteText | 刷新成功反馈 | `string` | — |
| refreshErrorText | 刷新失败反馈 | `string` | — |
| loadMoreText | 空闲底部文字 | `string` | — |
| loadingText | 加载中文字，默认加载中 | `string` | — |
| finishedText | 结束文字，默认没有更多数据，无需在业务页重复传入 | `string` | — |
| errorText | 覆盖追加失败文字 | `string` | — |
| empty | 请求成功无记录时传true；请求中不闪现空态，不从children推断数据 | `boolean` | — |
| emptyContent | 覆盖默认空态内容，无需包list-item；null显式隐藏内容 | `ReactNode` | — |
| emptyProps | 默认空态的Empty公开属性，可配置tip/image/bottom等 | `EmptyProps` | — |
| error | 没有可展示记录时的整页错误，支持布尔值或错误文字；有记录失败使用loadMoreError | `boolean \| string` | — |
| errorContent | 整页错误插槽，支持节点或(retry)=>ReactNode；无需包list-item | `ReactNode \| ((retry: () => void) => ReactNode)` | — |
| errorProps | 默认错误态的Empty公开属性，可定制插图、提示和操作 | `EmptyProps` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 原生列表项，提供一致且稳定的key与item-key | `ReactNode` | — |
| backend | 默认native自有列表；feed-list仅供显式兼容对照 | `'native' \| 'feed-list'` | — |
| listRef | 默认自有PagedListRef，提供完整滚动/刷新方法；兼容FeedListRef | `RefObject<PagedListRef \| null> \| RefObject<FeedListRef \| null>` | — |
| listProps | 原生扩展属性；身份/样式/主线程事件受保护，滚动和分页事件统一组合，顶层配置优先 | `Omit<NativeListProps, 'id' \| 'ref' \| 'children' \| 'style'>` | — |
| name | 原生列表名称 | `string` | — |
| enableScrollMonitor | 开启原生滚动监测，默认遵循引擎配置 | `boolean` | — |
| scrollMonitorTag | 原生滚动监测标识 | `string` | — |
| iosEnableSimultaneousTouch | iOS同时接收触摸，默认true；交互与容器兼容性需设备验证 | `boolean` | — |
| iosScrollsToTop | iOS点击状态栏回到列表顶部，默认true | `boolean` | — |
| shouldRequestStateRestore | 开启原生条目复用状态恢复及相关内部通知 | `boolean` | — |
| listMaxSize | 内容自适应最大主轴尺寸，px；内容不足时收缩，增长时恢复；不使用全屏尺寸代替实际内容 | `number` | — |
| useRefactorList | 默认true；iOS显式选择propagate时改为支持该策略的传统列表；scrollIntoID要求true | `boolean` | — |
| needLayoutCompleteInfo | 请求原生布局明细；MTS度量和listMaxSize会自动请求所需信息 | `boolean` | — |
| scrollPropagationBehavior | native默认策略、propagate向外传播、preventPropagate限制传播；iOSpropagate自动选择传统列表，其他平台遵循引擎支持 | `ScrollPropagationBehavior` | — |
| temporaryBlockScrollClass | iOS preventPropagate需宿主提供被阻止父容器类名；默认BDXLynxViewPager | `string` | — |
| temporaryBlockScrollTag | iOS preventPropagate需宿主配合的父容器UIView Tag，默认0 | `number` | — |
| temporaryAndroidEnableOverflow | Android原生列表overflow能力，默认true | `boolean` | — |
| debugLogLevel | 0关闭、1方法失败、2状态、3方法参数；不逐帧输出动画日志 | `0 \| 1 \| 2 \| 3` | — |
| exposureScene | 列表和PagedListItem曝光场景，默认条目继承listId | `string` | — |
| exposureID | 整个列表的原生曝光ID | `string` | — |
| catchTouchCancel | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |
| catchTouchStart | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |
| catchTouchEnd | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |
| catchTouchMove | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | `(e: TouchEvent) => void` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| DataListBody | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| PagedList.onRefresh | 后台刷新回调，可返回请求Promise；reject自动展示失败原因，快速失败也不会被状态批处理吞掉 | () => void \| Promise<void> |
| PagedList.onLoadMore | 触底或点击底部时调用；组件检查loading/refreshing/hasMore及错误状态 | () => void |
| PagedList.onLayoutComplete | 底层原生列表布局完成事件 | (event: ListLayoutCompleteEvent) => void |
| PagedList.onLayoutChange | 原生列表尺寸变化事件 | NativeListProps['bindlayoutchange'] |
| PagedList.onTap | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | NativeListProps['bindtap'] |
| PagedList.onLongPress | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | NativeListProps['bindlongpress'] |
| PagedList.onScroll | 后台滚动事件，MTS模式只传可序列化的detail，不传主线程节点 | (event: ListScrollEvent) => void |
| PagedList.onScrollEnd | 原生滚动状态变为停止时通知；事件detail.state为1 | (event: ListScrollStateChangeEvent) => void |
| PagedList.onScrollStateChange | 底层原生滚动状态变化事件 | (event: ListScrollStateChangeEvent) => void |
| PagedList.onScrollToUpper | 到达配置的顶部阈值时通知 | (event: ListScrollToUpperEvent) => void |
| PagedList.onScrollToLower | 触底观察回调，与内部加载锁共同执行，不覆盖内部onLoadMore | (event: ListScrollToLowerEvent) => void |
| PagedList.onItemAppear | PagedListItem进入可见区域时返回itemKey/index；原生list-item可自行绑定uiappear | (item: PagedListItemExposure) => void |
| PagedList.onItemDisappear | PagedListItem离开可见区域时返回itemKey/index；不把节点回收误写成业务删除 | (item: PagedListItemExposure) => void |
| PagedList.onRefreshOffsetChange | 后台刷新位移：offset/percent/headerSize/isDragging，默认100ms节流 | (event: PagedListRefreshOffset) => void |
| PagedList.onHeaderReleased | 松手时返回刷新头位移；取消不触发刷新 | (event: PagedListRefreshOffset) => void |
| PagedList.onScrollToBounces | 超过边缘触发距离时每次动作通知一次：direction上/下边缘，source拖动或甩动 | (event: { direction: 'upper' \| 'lower'; source?: 'drag' \| 'fling' }) => void |
| PagedList.onRetry | 错误页或失败底部显式重试；错误页默认onRefresh，失败底部默认onLoadMore | () => void |
| PagedList.onRefreshStateChange | 刷新状态改变时通知，不逐帧回传拖动距离 | (state: PagedListRefreshState) => void |
| PagedList.onSnapToItem | 原生吸附到条目时通知，透传底层snap事件 | (e: ListSnapEvent) => void |
| PagedList.onWheel | Web/PC滚轮事件，按平台支持返回 | (e: CommonEvent) => void |
| PagedList.onTouchCancel | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedList.onTouchStart | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedList.onTouchEnd | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedList.onTouchMove | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedList.onUIAppear | 整个列表的曝光事件，不替代条目onItemAppear | (e: CommonEvent) => void |
| PagedList.onUIDisappear | 整个列表的离屏事件 | (e: CommonEvent) => void |
| PagedListItem.onAppear | 本条目曝光回调，与列表级onItemAppear同时通知 | (item: PagedListItemExposure) => void |
| PagedListItem.onDisappear | 本条目离屏回调，与列表级onItemDisappear同时通知 | (item: PagedListItemExposure) => void |
| PagedListRoot.onRefresh | 后台刷新回调，可返回请求Promise；reject自动展示失败原因，快速失败也不会被状态批处理吞掉 | () => void \| Promise<void> |
| PagedListRoot.onLoadMore | 触底或点击底部时调用；组件检查loading/refreshing/hasMore及错误状态 | () => void |
| PagedListRoot.onLayoutComplete | 底层原生列表布局完成事件 | (event: ListLayoutCompleteEvent) => void |
| PagedListRoot.onLayoutChange | 原生列表尺寸变化事件 | NativeListProps['bindlayoutchange'] |
| PagedListRoot.onTap | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | NativeListProps['bindtap'] |
| PagedListRoot.onLongPress | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | NativeListProps['bindlongpress'] |
| PagedListRoot.onScroll | 后台滚动事件，MTS模式只传可序列化的detail，不传主线程节点 | (event: ListScrollEvent) => void |
| PagedListRoot.onScrollEnd | 原生滚动状态变为停止时通知；事件detail.state为1 | (event: ListScrollStateChangeEvent) => void |
| PagedListRoot.onScrollStateChange | 底层原生滚动状态变化事件 | (event: ListScrollStateChangeEvent) => void |
| PagedListRoot.onScrollToUpper | 到达配置的顶部阈值时通知 | (event: ListScrollToUpperEvent) => void |
| PagedListRoot.onScrollToLower | 触底观察回调，与内部加载锁共同执行，不覆盖内部onLoadMore | (event: ListScrollToLowerEvent) => void |
| PagedListRoot.onItemAppear | PagedListItem进入可见区域时返回itemKey/index；原生list-item可自行绑定uiappear | (item: PagedListItemExposure) => void |
| PagedListRoot.onItemDisappear | PagedListItem离开可见区域时返回itemKey/index；不把节点回收误写成业务删除 | (item: PagedListItemExposure) => void |
| PagedListRoot.onRefreshOffsetChange | 后台刷新位移：offset/percent/headerSize/isDragging，默认100ms节流 | (event: PagedListRefreshOffset) => void |
| PagedListRoot.onHeaderReleased | 松手时返回刷新头位移；取消不触发刷新 | (event: PagedListRefreshOffset) => void |
| PagedListRoot.onScrollToBounces | 超过边缘触发距离时每次动作通知一次：direction上/下边缘，source拖动或甩动 | (event: { direction: 'upper' \| 'lower'; source?: 'drag' \| 'fling' }) => void |
| PagedListRoot.onRetry | 错误页或失败底部显式重试；错误页默认onRefresh，失败底部默认onLoadMore | () => void |
| PagedListRoot.onRefreshStateChange | 刷新状态改变时通知，不逐帧回传拖动距离 | (state: PagedListRefreshState) => void |
| PagedListRoot.onSnapToItem | 原生吸附到条目时通知，透传底层snap事件 | (e: ListSnapEvent) => void |
| PagedListRoot.onWheel | Web/PC滚轮事件，按平台支持返回 | (e: CommonEvent) => void |
| PagedListRoot.onTouchCancel | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedListRoot.onTouchStart | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedListRoot.onTouchEnd | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedListRoot.onTouchMove | 后台原生触摸事件；catch系列阻止冒泡，调用方应避免阻断嵌套控件必要的手势 | (e: TouchEvent) => void |
| PagedListRoot.onUIAppear | 整个列表的曝光事件，不替代条目onItemAppear | (e: CommonEvent) => void |
| PagedListRoot.onUIDisappear | 整个列表的离屏事件 | (e: CommonEvent) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| PagedList.renderFooter | 按idle/loading/error/finished生成底部内容；提供加载/重试操作 | (state: PagedListLoadState, retry: () => void) => ReactNode |
| PagedList.emptyContent | 覆盖默认空态内容，无需包list-item；null显式隐藏内容 | ReactNode |
| PagedList.errorContent | 整页错误插槽，支持节点或(retry)=>ReactNode；无需包list-item | ReactNode \| ((retry: () => void) => ReactNode) |
| PagedList.children | 原生列表项，提供一致且稳定的key与item-key | ReactNode |
| PagedListItem.children | 原生列表项，提供一致且稳定的key与item-key | ReactNode |
| PagedListRoot.renderFooter | 按idle/loading/error/finished生成底部内容；提供加载/重试操作 | (state: PagedListLoadState, retry: () => void) => ReactNode |
| PagedListRoot.emptyContent | 覆盖默认空态内容，无需包list-item；null显式隐藏内容 | ReactNode |
| PagedListRoot.errorContent | 整页错误插槽，支持节点或(retry)=>ReactNode；无需包list-item | ReactNode \| ((retry: () => void) => ReactNode) |
| PagedListRoot.children | 原生列表项，提供一致且稳定的key与item-key | ReactNode |
| PagedListRoot.render | 自定义区域内容 | (state: PagedListRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| scrollTo | Scroll the list to the specified position and offset. | ( /** * Scroll with animation * @zh 使用动画滚动 * @iOS * @Android * @Harmony */ animated: boolean, /** * The alignment of target item * @zh 目标项的对齐方式 * @iOS * @Android * @Harmony */ alignTo: 'top' \| 'bottom' \| 'middle' \| 'none', /** * Scroll to index * @zh 滚动到的索引 * @defaultValue 0 * @iOS * @Android * @Harmony */ index?: number, /** * Scroll to offset * @zh 滚动到的偏移量 * @defaultValue 0 * @iOS * @Android * @Harmony */ offset?: number, success?: (res: unknown) => void, fail?: (res: unknown) => void) => void |
| scrollIntoID | Extends standard list's scrollTo. This method uses worklet and supports parameter id like 'scrollIntoView' method for scroll-view. As list is lazy, index is necessary in this method to find where id's component located. `useRefactorList={true}` is required | ( /** * Scroll with animation * @zh 使用动画滚动 * @defaultValue false * @iOS * @Android * @Harmony */ animated: boolean, /** * The alignment of target item * @zh 目标项的对齐方式 * @defaultValue 'top' * @iOS * @Android * @Harmony */ alignTo: 'top' \| 'bottom' \| 'middle' \| 'none', listItemID: string, id: string, /** * Scroll to index * @zh 滚动到的索引 * @iOS * @Android * @Harmony */ index: number, /** * Scroll to offset * @zh 滚动到的偏移量 * @iOS * @Android * @Harmony */ offset?: number, success?: (res: unknown) => void, fail?: (res: unknown) => void) => void |
| autoScroll | Scroll the list to the specified position and offset. | ( /** * The scrolling interval per second, supports positive and negative. iOS value must be greater than 1/screen.scale px. * @zh 每秒的滚动间隔，支持正值和负值。iOS 值必须大于 1/screen.scale 像素。 * @iOS * @Android * @Harmony */ rate: `${number}px` \| `${number}rpx` \| `${number}ppx` \| `${number}rem` \| `${number}em` \| `${number}vw` \| `${number}vh`, /** * Start/stop automatic scrolling default->false * @zh 开始 / 停止自动滚动，默认 -> false * @iOS * @Android * @Harmony */ start: boolean, /** * Whether to automatically stop when sliding to the bottom * @zh 是否在滑到底部时自动停止。 * @iOS * @Android * @Harmony */ autoStop: boolean) => void |
| getVisibleCells | Scroll the list to the specified position and offset. | (success?: (res: unknown) => void, fail?: (res: unknown) => void) => void |
| startRefresh | 调用实例方法 | () => void |
| finishRefresh | 调用实例方法 | () => void |
| changeHasMoreStatus | 调用实例方法 | (hasMore: boolean) => void |
| openSecondFloor | 调用实例方法 | () => void |
| closeSecondFloor | 调用实例方法 | () => void |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type PagedListItemExposure = { itemKey: string; index?: number };

export type PagedListMainThreadScrollEvent = {
  currentTarget: MainThread.Element;
  detail?: ListScrollEvent['detail'];
  params?: ListScrollEvent['detail'];
};

export type PagedListMainThreadScrollStateEvent = {
  currentTarget?: MainThread.Element;
  detail?: { state: number };
  params?: { state: number };
};

export type PagedListMainThreadLayoutEvent = {
  currentTarget: MainThread.Element;
  detail?: Record<string, unknown>;
  params?: Record<string, unknown>;
};

export type PagedListRefreshOffset = {
  offset: number;
  percent: number;
  headerSize: number;
  isDragging: boolean;
};

export type PagedListBounceOptions = {
  damping?: number;
  maxPullDistance?: number;
  reboundDuration?: number;
  reboundEasing?: 'spring' | 'ease-out' | 'linear';
  singleSidedBounce?: 'upper' | 'lower' | 'both' | 'none';
  enableBounces?: boolean;
  enableBounceEventInFling?: boolean;
  startBounceTriggerDistance?: number;
  endBounceTriggerDistance?: number;
  upperBounceItem?: ReactElement;
  lowerBounceItem?: ReactElement;
  alwaysBouncing?: boolean;
  estimatedHeight?: number;
  estimatedWidth?: number;
  validAnimationVersion?: boolean;
  onScrollToBounces?: (event: {
    direction: 'upper' | 'lower';
    source?: 'drag' | 'fling';
  }) => void;
};

export type PagedListRefreshState =
  | 'idle'
  | 'pulling'
  | 'ready'
  | 'refreshing'
  | 'success'
  | 'error';

export type PagedListSecondFloorOptions = {
  /** Distance in px after damping. Defaults to 100px or 24px above the refresh threshold. */
  threshold?: number;
  readyHeader?: ReactElement;
  render: (actions: { close: () => void }) => ReactNode;
  onChange?: (open: boolean) => void;
};

export type PagedListLoadState = 'idle' | 'loading' | 'error' | 'finished';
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

[PagedList 组件源码](./sources/paged-list/PagedList.tsx.txt) · [PagedListItem 组件源码](./sources/paged-list/PagedListItem.tsx.txt) · [PagedListRoot 组件源码](./sources/paged-list/PagedList.tsx.txt) · [DataListBody 组件源码](./sources/paged-list/PagedList.tsx.txt) · [示例源码](./sources/paged-list/demo.tsx.txt) · [文档源码](./sources/paged-list/docs.md.txt)
