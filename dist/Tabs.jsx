import { TabsStandard, TabsStandardHeader, TabsNavScroll, TabsNavTrack, TabsNavItem, TabsNavLabel, TabsLine, TabsMapToggle, TabsMapTitle, TabsMapItems, TabsMapItem, TabsContent, TabsPanels, TabsPane, TabsMapMask, } from "./primitives/Tabs.jsx";
import { TabsRoot } from "./primitives/Tabs.jsx";
import { forwardRef, useState } from '@lynx-js/react';
import { Badge } from "./Badge.jsx";
import { Icon } from "./Icon.jsx";
import { Transition } from "./Transition.jsx";
import { useConfigProvider } from './configContext.js';
import { nextTab } from './tabsModel.js';
const unit = (n) => (typeof n === 'number' ? `${n}px` : n);
export const Tabs = forwardRef(function Tabs(props, ref) {
    const [mapVisible, setMapVisible] = useState(false);
    const { motion } = useConfigProvider();
    return (<TabsRoot {...props} ref={ref} render={({ className, style, setViewport, sticky, offsetTop, scroll, scrolling, showScrollbar, withMap, color, inactiveColor, localeText, setWidths, setLabels, left, activeWidth, lineTheme, lineW, lineH, mapTitle, hasContent, swipeable, animated, heights, selected, touch, setDrag, items, viewport, select, drag, milliseconds, size, setHeights, loaded, map, setMap, }) => (<TabsStandard className={`ui-tabs-standard ${map || mapVisible ? 'ui-tabs-map-open' : ''} ${className}`} style={style} bindlayoutchange={(e) => {
                'background only';
                setViewport(e.detail.width);
            }}>
          <TabsStandardHeader className={`ui-tabs-standard-header ${sticky ? 'ui-tabs-sticky' : ''}`} style={{
                position: sticky ? 'sticky' : 'relative',
                top: sticky ? `${offsetTop}px` : 'auto',
                zIndex: sticky ? 3 : 2,
            }}>
            <TabsNavScroll ref={scroll} className="ui-tabs-nav-scroll" scroll-orientation="horizontal" scroll-x={scrolling} enable-scroll={scrolling} scroll-bar-enable={showScrollbar} user-interaction-enabled={!map && !mapVisible} native-interaction-enabled={!map && !mapVisible} accessibility-elements-hidden={map || mapVisible} style={{ zIndex: 0, marginRight: withMap ? '44px' : undefined }}>
              <TabsNavTrack className={`ui-tabs-nav-track ${scrolling ? 'ui-tabs-nav-slidable' : ''}`}>
                {items.map((item, index) => (<TabsNavItem key={`${typeof item.name}:${item.name ?? index}`} className={`ui-tabs-nav-item ${selected === index ? 'ui-tabs-nav-active' : ''} ${item.disabled ? 'ui-tabs-nav-disabled' : ''}`} style={{
                    color: item.disabled ? undefined : selected === index ? color : inactiveColor,
                }} flatten={false} bindlayoutchange={(e) => size(setWidths, index, e.detail.width)} bindtap={() => select(index, true)} accessibility-element accessibility-traits="button" accessibility-label={`${item.title}${selected === index ? localeText('common.selected') : ''}${item.disabled ? localeText('common.disabled') : ''}`}>
                    <Badge {...item.badgeProps}>
                      <TabsNavLabel className="ui-tabs-nav-label" style={{
                    color: item.disabled
                        ? undefined
                        : selected === index
                            ? color
                            : inactiveColor,
                }} bindlayoutchange={(e) => size(setLabels, index, e.detail.width)}>
                        {item.title}
                      </TabsNavLabel>
                    </Badge>
                  </TabsNavItem>))}
                {selected >= 0 ? (<TabsLine className={`ui-tabs-line ui-tabs-line-${lineTheme}`} user-interaction-enabled={false} native-interaction-enabled={false} style={{
                    left: `${left + activeWidth / 2}px`,
                    width: unit(lineW),
                    height: unit(lineH),
                    backgroundColor: color,
                    transitionDuration: `${milliseconds}ms`,
                }}/>) : null}
              </TabsNavTrack>
            </TabsNavScroll>
            {withMap || mapVisible ? (<TabsMapTitle className="ui-tabs-map-title" style={{
                    opacity: map ? 1 : 0,
                    transitionDuration: `${motion.enabled ? Math.min(milliseconds, motion.reducedMotion ? 150 : Infinity) : 0}ms`,
                }} user-interaction-enabled={false} native-interaction-enabled={false} accessibility-elements-hidden={!map}>
                {mapTitle || localeText('tabs.all')}
              </TabsMapTitle>) : null}
            {withMap ? (<TabsMapToggle className="ui-tabs-map-toggle" bindtap={() => {
                    'background only';
                    setMap(!map);
                }} accessibility-element accessibility-traits="button" accessibility-label={localeText('tabs.map')}>
                <view className="ui-tabs-map-arrow" style={{
                    transform: map ? 'rotate(180deg)' : 'rotate(0deg)',
                    transitionDuration: `${motion.enabled && !motion.reducedMotion ? milliseconds : 0}ms`,
                }}>
                  <Icon name="down" size={16}/>
                </view>
              </TabsMapToggle>) : null}
            <Transition show={map} name={[]} initial={{ transform: 'scaleY(0)' }} enter={{ transform: 'scaleY(1)' }} exit={{ transform: 'scaleY(0)' }} onBeforeEnter={() => {
                'background only';
                setMapVisible(true);
            }} onAfterLeave={() => {
                'background only';
                setMapVisible(false);
            }} duration={milliseconds} lazyRender className="ui-tabs-map">
              <TabsMapItems className="ui-tabs-map-items">
                {items.map((item, i) => (<TabsMapItem key={i} className={`ui-tabs-map-item ${i === selected ? 'ui-tabs-map-active' : ''} ${item.disabled ? 'ui-tabs-map-disabled' : ''}`} bindtap={() => select(i, true)}>
                    <text>{item.title}</text>
                  </TabsMapItem>))}
              </TabsMapItems>
            </Transition>
          </TabsStandardHeader>
          {hasContent ? (<TabsContent className={`ui-tabs-content ${swipeable ? 'ui-tabs-swipeable' : ''}`} style={{
                    height: animated && heights[selected] !== undefined
                        ? `${heights[selected]}px`
                        : undefined,
                }} consume-slide-event={swipeable
                    ? [
                        [-30, 30],
                        [150, 180],
                        [-180, -150],
                    ]
                    : undefined} bindtouchstart={swipeable ? undefined : () => {
                    'background only';
                    touch.current = null;
                }} catchtouchstart={!swipeable ? undefined : (e) => {
                    'background only';
                    const t = e.touches[0];
                    touch.current = t ? { x: t.clientX, y: t.clientY } : null;
                }} bindtouchmove={(e) => {
                    'background only';
                    const t = e.touches[0], start = touch.current;
                    if (!t || !start || e.touches.length !== 1)
                        return;
                    const dx = t.clientX - start.x, dy = t.clientY - start.y;
                    if (!start.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 5)
                        start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
                    if (start.axis === 'x' && animated)
                        setDrag(nextTab(items, selected, dx > 0 ? -1 : 1) === selected ? dx / 3 : dx);
                }} bindtouchend={(e) => {
                    'background only';
                    const start = touch.current, t = e.changedTouches[0];
                    touch.current = null;
                    setDrag(0);
                    if (t &&
                        start &&
                        Math.abs(t.clientX - start.x) > Math.max(40, viewport / 5) &&
                        Math.abs(t.clientX - start.x) > Math.abs(t.clientY - start.y))
                        select(nextTab(items, selected, t.clientX < start.x ? 1 : -1));
                }} bindtouchcancel={() => {
                    'background only';
                    touch.current = null;
                    setDrag(0);
                }}>
              <TabsPanels className={`ui-tabs-panels ${animated ? 'ui-tabs-panels-animated' : ''}`} style={animated
                    ? {
                        transform: `translateX(${-Math.max(0, selected) * viewport + drag}px)`,
                        transitionDuration: `${drag ? 0 : milliseconds}ms`,
                    }
                    : undefined}>
                {items.map((item, index) => (<TabsPane key={`${typeof item.name}:${item.name ?? index}`} className={`ui-tabs-pane ${!animated && selected !== index ? 'ui-tabs-pane-hidden' : ''} ${item.className ?? ''}`} style={animated ? { width: `${viewport}px` } : undefined} user-interaction-enabled={selected === index} accessibility-elements-hidden={selected !== index} bindlayoutchange={(e) => size(setHeights, index, e.detail.height)}>
                    {animated || item.lazy === false || selected === index || loaded.includes(index)
                        ? item.children
                        : null}
                  </TabsPane>))}
              </TabsPanels>
            </TabsContent>) : null}
          {(map || mapVisible) && hasContent ? (<TabsMapMask className="ui-tabs-map-mask" bindtap={() => {
                    'background only';
                    setMap(false);
                }}/>) : null}
        </TabsStandard>)}/>);
});
