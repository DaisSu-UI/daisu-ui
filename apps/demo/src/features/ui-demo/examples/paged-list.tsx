import { useEffect, useRef, useState } from '@lynx-js/react';
import { Button, Empty, PagedList, PagedListItem, Text } from '@daisu-ui/ui';
import type { PagedListRef, PagedListLoadState } from '@daisu-ui/ui';
import { useDemoLocale } from '../demoLocale.js';

export function PagedListExample() {
  const { text: t } = useDemoLocale();
  const list = useRef<PagedListRef | null>(null);
  const [rows, setRows] = useState(Array.from({ length: 20 }, (_, index) => index + 1));
  const [refreshing, setRefreshing] = useState(false), [loading, setLoading] = useState(false);
  const [error, setError] = useState(false), [refreshError, setRefreshError] = useState(false);
  const [custom, setCustom] = useState(false), [hint, setHint] = useState('下拉刷新，上拉加载更多');
  const [mode, setMode] = useState<'native' | 'mts'>('mts');
  const [layout, setLayout] = useState<'single' | 'flow' | 'waterfall'>('single');
  const [slow, setSlow] = useState(false);
  const [previewState, setPreviewState] = useState<'list' | 'empty' | 'error'>('list');
  const [customState, setCustomState] = useState(false);
  const [advanced, setAdvanced] = useState(false), [horizontal, setHorizontal] = useState(false), [rtl, setRtl] = useState(false), [snap, setSnap] = useState(false);
  const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
  const secondFloor = mode === 'mts' && !horizontal;
  const lock = useRef(false), failNext = useRef(false), failRefresh = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>();
  useEffect(() => () => { if (timer.current !== undefined) clearTimeout(timer.current); }, []);
  const refresh = () => {
    'background only';
    if (lock.current) return;
    lock.current = true; setRefreshing(true); setRefreshError(false);
    timer.current = setTimeout(() => {
      'background only';
      timer.current = undefined; lock.current = false;
      if (failRefresh.current) { failRefresh.current = false; setRefreshError(true); setHint('刷新失败，保留原列表'); }
      else { setRows(Array.from({ length: 20 }, (_, index) => index + 1)); setPreviewState('list'); setError(false); setHint('刷新完成'); }
      setRefreshing(false);
    }, 700);
  };
  const more = () => {
    'background only';
    if (lock.current || rows.length >= 60) return;
    lock.current = true; setLoading(true); setError(false);
    timer.current = setTimeout(() => {
      'background only';
      timer.current = undefined; lock.current = false;
      if (failNext.current) { failNext.current = false; setError(true); setHint('加载失败，点击底部重试'); }
      else setRows(previous => [...previous, ...Array.from({ length: 20 }, (_, index) => previous.length + index + 1)]);
      setLoading(false);
    }, 700);
  };
  const renderFooter = (state: PagedListLoadState, retry: () => void) => {
    return <view className="demo-paged-custom"><Button label={t(state === 'error' ? '点击重试' : state === 'loading' ? '加载中' : state === 'finished' ? '没有更多了' : '加载更多')}
      disabled={state === 'loading' || state === 'finished'} variant="text" onTap={retry} /></view>;
  };
  return <view className="demo-paged-list-page">
    <view className="demo-paged-toolbar"><Text text={t('下拉刷新与加载更多')} typography="Subtitle_M" lineHeight={24} />
      <Text text={t(secondFloor && hint === '下拉刷新，上拉加载更多' ? '在列表顶部继续下拉，松手进二楼' : hint)} typography="Body_M" lineHeight={20} color="var(--cso-ui-font-secondary)" />
      <Text text={t(mode === 'mts' ? browser ? 'Web MTS：主线程触摸与鼠标拖动' : 'MTS 主线程拖动与回弹' : '原生刷新模式')}
        typography="Caption_L" color="var(--cso-ui-font-secondary)" />
      <view className="demo-native-actions">
        <Button size="small" label={t('刷新')} disabled={loading || refreshing} onTap={() => { 'background only'; list.current?.startRefresh(); }} />
        {secondFloor ? (
          <Button size="small" label={t('打开二楼')} disabled={loading || refreshing} variant="plain"
            onTap={() => { 'background only'; list.current?.openSecondFloor(); }} />
        ) : null}
        <Button size="small" label={t('下一页失败')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; failNext.current = true; more(); }} />
        <Button size="small" label={t('刷新失败')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; failRefresh.current = true; list.current?.startRefresh(); }} />
        <Button size="small" label={t(custom ? '默认底部' : '自定义底部')} variant="text" onTap={() => { 'background only'; setCustom(value => !value); }} />
      </view>
      <view className="demo-native-actions">
        <Button size="small" label={t(mode === 'mts' ? '切换原生' : '切换 MTS')} disabled={loading || refreshing} variant="plain"
          onTap={() => { 'background only'; setMode(value => value === 'mts' ? 'native' : 'mts'); }} />
        <Button size="small" label={t(layout === 'single' ? '单列' : layout === 'flow' ? '双列' : '瀑布流')} disabled={loading || refreshing} variant="plain"
          onTap={() => { 'background only'; setLayout(value => value === 'single' ? 'flow' : value === 'flow' ? 'waterfall' : 'single'); }} />
        <Button size="small" label={t(slow ? '慢速回弹' : '默认回弹')} disabled={loading || refreshing} variant="text"
          onTap={() => { 'background only'; setSlow(value => !value); }} />
        <Button size="small" label={t('高级功能')} variant="text" onTap={() => { 'background only'; setAdvanced(value => !value); }} />
      </view>
      {advanced ? <><view className="demo-native-actions">
        <Button size="small" label={t('默认空态')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; setPreviewState('empty'); }} />
        <Button size="small" label={t('默认错误态')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; setPreviewState('error'); }} />
        <Button size="small" label={t(customState ? '默认状态' : '自定义状态')} variant="text" onTap={() => { 'background only'; setCustomState(value => !value); }} />
        <Button size="small" label={t('恢复列表')} variant="text" onTap={() => { 'background only'; setPreviewState('list'); }} />
      </view><view className="demo-native-actions">
        <Button size="small" label={t(horizontal ? '横向列表' : '纵向列表')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; setHorizontal(value => !value); }} />
        <Button size="small" label={t(rtl ? 'RTL 开' : 'RTL 关')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; setRtl(value => !value); setHorizontal(true); }} />
        <Button size="small" label={t(snap ? '吸附开启' : '吸附关闭')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; setSnap(value => !value); }} />
        <Button size="small" label={t('可见条目')} variant="text" onTap={() => { 'background only'; list.current?.getVisibleCells(result => {
          'background only'; const values = Array.isArray(result) ? result : (result as { cells?: unknown[] })?.cells ?? [];
          setHint(`${t('可见条目')} ${values.length}`);
        }, () => { 'background only'; setHint(t('查询失败')); }); }} />
      </view><view className="demo-native-actions">
        <Button size="small" label={t('定位第10项')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; list.current?.scrollIntoID(true, 'middle', 'paged-row-10', 'paged-target-10', 10, 0,
          () => { 'background only'; setHint(t('定位完成')); }, () => { 'background only'; setHint(t('定位失败')); }); }} />
        <Button size="small" label={t('自动滚动')} disabled={loading || refreshing} variant="plain" onTap={() => { 'background only'; list.current?.autoScroll('80px', true, true); }} />
        <Button size="small" label={t('停止滚动')} variant="text" onTap={() => { 'background only'; list.current?.autoScroll('0px', false, true); }} />
      </view></> : null}
    </view>
    <PagedList key={`${mode}-${layout}-${horizontal}-${rtl}`} backend="native" refreshMode={mode} listId="demo-paged-list-native" listRef={list} refreshing={refreshing} loading={loading}
      secondFloor={secondFloor ? { render: ({ close }) => (
        <view className="demo-paged-second-floor">
          <Text text={t('二楼')} typography="Title_M" />
          <Button label={t('返回列表')} onTap={close} />
        </view>
      ) } : undefined}
      scrollOrientation={horizontal ? 'horizontal' : 'vertical'} enableRTL={rtl} itemSnap={snap ? { factor: 0, offset: 0 } : undefined}
      listType={layout} spanCount={layout === 'single' ? 1 : 2} preloadBufferCount={4} mainAxisGap={layout === 'single' ? 0 : 8} crossAxisGap={8}
      lowerThresholdItemCount={2} stickyOffset={0} bounceOptions={{ damping: .55, maxPullDistance: 180, reboundDuration: slow ? 650 : 280, reboundEasing: 'spring', enableBounceEventInFling: true,
        estimatedWidth: 80, estimatedHeight: 50,
        upperBounceItem: <view style={{ width: '80px', height: '50px' }}><Text text={t('起始边缘')} typography="Caption_L" /></view>,
        lowerBounceItem: <view style={{ width: '80px', height: '50px' }}><Text text={t('结束边缘')} typography="Caption_L" /></view> }}
      hasMore={rows.length < 60} loadMoreError={error} refreshError={refreshError}
      empty={previewState === 'empty'} error={previewState === 'error' ? t('暂时无法加载') : false}
      emptyContent={customState ? <Empty tip={t('自定义空态')} /> : undefined}
      errorContent={customState ? retry => <view className="demo-paged-custom"><Text text={t('自定义错误态')} typography="Body_L" bold={false} lineHeight={24} /><Button label={t('重新加载')} variant="plain" onTap={retry} /></view> : undefined}
      onRefresh={refresh} onLoadMore={more} onRetry={previewState === 'error' ? refresh : more} renderFooter={custom ? renderFooter : undefined}>
      {previewState === 'list' ? <>
      <PagedListItem itemKey="group-header" fullSpan sticky="top" estimatedSize={horizontal ? 80 : 40}>
        <view className="demo-paged-sticky" style={{ width: horizontal ? '80px' : '100%' }}><Text text={t('固定分组标题')} typography="Subtitle_M" lineHeight={24} /></view>
      </PagedListItem>
      {rows.map((row, index) => <PagedListItem key={`row-${row}`} id={`paged-row-${row}`} itemKey={`row-${row}`} index={index}
        estimatedSize={horizontal ? 160 : layout === 'waterfall' ? 64 + row % 3 * 24 : 64}>
        <view id={`paged-target-${row}`} className="demo-paged-row" style={{ width: horizontal ? '160px' : '100%', height: horizontal ? '160px' : `${layout === 'waterfall' ? 64 + row % 3 * 24 : 64}px` }}><Text text={`${t('记录')} ${row}`} typography="Body_L" bold={false} lineHeight={24} /></view>
      </PagedListItem>)}
      </> : null}
    </PagedList>
  </view>;
}
