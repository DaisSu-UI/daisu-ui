import { DropMenuFrame, DropMenuLayer, DropMenuScroll, DropMenuContent, DropMenuOptions, DropMenuOptionPart, DropMenuOptionCopy, DropMenuOptionLabel, DropMenuOptionTip, DropMenuItemFrame, DropMenuTitle, DropMenuTitleText, DropMenuArrow, } from "./primitives/DropMenu.jsx";
import { DropMenuRoot } from "./primitives/DropMenu.jsx";
import { DropMenuItemRoot } from "./primitives/DropMenu.jsx";
import { forwardRef } from '@lynx-js/react';
import { Icon } from "./Icon.jsx";
import { Overlay } from "./Overlay.jsx";
import { RootPortal } from "./RootPortal.jsx";
import { Transition } from "./Transition.jsx";
import { GlassBackdrop } from "./GlassSurface.jsx";
function anchorStyle(rect, direction, topOffset = 0) {
    return direction === 'down'
        ? { top: `${Math.max(0, rect?.bottom ?? 0)}px`, bottom: 0 }
        : {
            top: `${Math.max(0, topOffset)}px`,
            bottom: `calc(100% - ${Math.max(0, rect?.top ?? 0)}px)`,
        };
}
export function DropMenu(props) {
    return (<DropMenuRoot {...props} render={({ context, node, className, style, activeRef, measure, setRect, children, modal, active, lastPortal, zIndex, duration, rect, direction, topOffset, closeOnClickModal, }) => (<>
          <DropMenuFrame ref={node} flatten={false} className={`ui-drop-menu ${className}`} style={style} bindlayoutchange={() => {
                'background only';
                const current = activeRef.current;
                if (current)
                    void measure().then((next) => {
                        'background only';
                        if (next && current === activeRef.current)
                            setRect(next);
                    });
            }}>
            {children}
          </DropMenuFrame>
          {modal ? (<Overlay show={!!active} rootPortal={lastPortal.current} zIndex={zIndex} duration={duration} style={anchorStyle(rect, direction, topOffset)} onTap={() => {
                    'background only';
                    if (closeOnClickModal)
                        activeRef.current?.close();
                }}/>) : null}
        </>)}/>);
}
function SelectedIcon({ name, size, color }) {
    return color ? (<Icon name={name} size={size} color={color}/>) : (<>
      <Icon name={name} size={size} color="var(--cso-ui-primary)" className="ui-drop-menu-primary-light"/>
      <Icon name={name} size={size} color="var(--cso-ui-primary)" className="ui-drop-menu-primary-dark"/>
    </>);
}
export const DropMenuItem = forwardRef(function DropMenuItem(props, ref) {
    return (<DropMenuItemRoot {...props} ref={ref} render={(state) => <DropMenuItemVisual {...state} effect={props.effect} glass={props.glass}/>}/>);
});
function DropMenuItemVisual({ present, menu, hidden, show, popupClassName, popupStyle, onOpen, onOpened, onClose, setHidden, onClosed, popupHeight, height, setHeight, children, options, valueKey, current, select, labelKey, localeText, activeColor, tipKey, iconName, disabled, className, style, request, pending, label, icon, iconSize, rootPortal, effect, glass, }) {
    const layer = present ? (<DropMenuLayer className={`ui-drop-menu-layer ui-drop-menu-layer-${menu.direction}`} style={{
            ...anchorStyle(menu.rect, menu.direction, menu.topOffset),
            zIndex: menu.zIndex + 1,
            display: hidden ? 'none' : 'flex',
        }} event-through>
      <Transition show={show} name={menu.direction === 'down' ? 'slide-down' : 'slide-up'} duration={menu.duration} lazyRender destroy={false} interactiveDuringLeave className={`ui-drop-menu-popup ${effect === 'glass' ? 'ui-drop-menu-popup-glass' : ''} ${popupClassName}`} style={popupStyle} onBeforeEnter={onOpen} onAfterEnter={onOpened} onBeforeLeave={onClose} onAfterLeave={() => {
            'background only';
            setHidden(true);
            onClosed?.();
        }}>
        {effect === 'glass' ? <GlassBackdrop glass={glass} active={show} thick/> : null}
        <DropMenuScroll className="ui-drop-menu-scroll" scroll-orientation="vertical" scroll-y scroll-bar-enable={false} style={{
            zIndex: 0,
            height: popupHeight === undefined
                ? `${height}px`
                : typeof popupHeight === 'number'
                    ? `${Math.max(0, popupHeight)}px`
                    : popupHeight,
        }}>
          <DropMenuContent className="ui-drop-menu-content" event-through={false} flatten={false} bindlayoutchange={(event) => {
            'background only';
            const next = event.detail.height;
            if (Number.isFinite(next) && next !== height)
                setHeight(next);
        }} catchtap={() => { }}>
            {children ?? (<DropMenuOptions className="ui-drop-menu-options">
                {options.map((option, index) => {
                const active = option[valueKey] === current;
                return (<DropMenuOptionPart key={`${typeof option[valueKey]}:${String(option[valueKey])}:${index}`} className={`ui-drop-menu-option ${active ? 'ui-drop-menu-option-selected' : ''}`} bindtap={() => select(option)} accessibility-element accessibility-traits="button" accessibility-label={`${String(option[labelKey] ?? '')}${active ? localeText('common.selected') : ''}`}>
                      <DropMenuOptionCopy className="ui-drop-menu-option-copy">
                        <DropMenuOptionLabel className="ui-drop-menu-option-label" style={active ? { color: activeColor } : undefined} text-maxline="1" text-overflow="ellipsis">
                          {String(option[labelKey] ?? '')}
                        </DropMenuOptionLabel>
                        {option[tipKey] ? (<DropMenuOptionTip className="ui-drop-menu-option-tip" style={active ? { color: activeColor } : undefined} text-maxline="1" text-overflow="ellipsis">
                            {String(option[tipKey])}
                          </DropMenuOptionTip>) : null}
                      </DropMenuOptionCopy>
                      {active && iconName ? (<SelectedIcon name={iconName} size={20} color={activeColor}/>) : null}
                    </DropMenuOptionPart>);
            })}
              </DropMenuOptions>)}
          </DropMenuContent>
        </DropMenuScroll>
      </Transition>
    </DropMenuLayer>) : null;
    return (<>
      <DropMenuItemFrame className={`ui-drop-menu-item ${show ? 'ui-drop-menu-item-open' : ''} ${disabled ? 'ui-drop-menu-item-disabled' : ''} ${className}`} style={style} catchtap={() => request(!(pending.current ?? show))} accessibility-element accessibility-traits="button" accessibility-label={`${label}${disabled ? localeText('common.isDisabled') : show ? localeText('common.expanded') : localeText('common.collapsed')}`}>
        <DropMenuTitle className="ui-drop-menu-title">
          <DropMenuTitleText className="ui-drop-menu-title-text" style={show ? { color: activeColor } : undefined} text-maxline="1" text-overflow="ellipsis">
            {label}
          </DropMenuTitleText>
          {icon ? (<DropMenuArrow className="ui-drop-menu-arrow" style={{
                transform: `rotate(${show ? 180 : 0}deg)`,
                transitionDuration: `${menu.duration}ms`,
            }}>
              {show ? (<SelectedIcon name={icon} size={iconSize} color={activeColor}/>) : (<>
                  <Icon name={icon} size={iconSize} color="var(--cso-ui-disclosure)" className="ui-drop-menu-primary-light"/>
                  <Icon name={icon} size={iconSize} color="var(--cso-ui-disclosure)" className="ui-drop-menu-primary-dark"/>
                </>)}
            </DropMenuArrow>) : null}
        </DropMenuTitle>
      </DropMenuItemFrame>
      {rootPortal ? <RootPortal>{layer}</RootPortal> : layer}
    </>);
}
