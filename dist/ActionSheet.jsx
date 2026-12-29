import { ActionSheetPanelScroll } from "./primitives/ActionSheet.jsx";
import { ActionSheetHeader, ActionSheetTitle, ActionSheetPanels, ActionSheetPanelRow, ActionSheetPanelPart, ActionSheetPanelIcon, ActionSheetPanelImage, ActionSheetPanelTitle, ActionSheetActionPart, ActionSheetLine, ActionSheetName, ActionSheetDescription, ActionSheetCancelWrap, ActionSheetCancel, } from "./primitives/ActionSheet.jsx";
import { ActionSheetRoot } from "./primitives/ActionSheet.jsx";
import { Popup } from "./Popup.jsx";
import { Icon } from "./Icon.jsx";
import { LayerCloseButton } from "./LayerCloseButton.jsx";
import { useButtonEffect } from './buttonEffect.js';
import { Loading } from "./Loading.jsx";
export function ActionSheet(props) {
    const closeButtonEffect = useButtonEffect(props.closeButtonEffect, 'glass');
    return (<ActionSheetRoot {...props} render={({ popup, show, duration, close, safeAreaInsetBottom, className, style, title, titleClassName, localeText, renderClose, children, panels, rows, actions, cancelText, handleActionSheetPanelPartTap, handleActionSheetActionPartTap, handleActionSheetCancelTap, }) => (<Popup {...popup} effect={props.effect} backdropBlur={props.backdropBlur} glass={props.glass} show={show} duration={duration} position="bottom" round lockScroll={false} onChange={close} safeAreaInsetBottom={safeAreaInsetBottom} className={`ui-action-sheet ${className}`} style={style}>
          {title ? (<ActionSheetHeader className={`ui-action-sheet-header ${titleClassName}`}>
              <ActionSheetTitle className="ui-action-sheet-title">{title}</ActionSheetTitle>
              <LayerCloseButton show={show} effect={renderClose ? 'default' : closeButtonEffect} glass={props.closeButtonGlass} iconColor={props.closeIconColor ?? 'var(--cso-ui-layer-close-color)'} className="ui-action-sheet-close" label={localeText('close.actionSheet')} onClose={close}>
                {renderClose?.(close)}
              </LayerCloseButton>
            </ActionSheetHeader>) : null}
          {children ??
                (panels.length ? (<ActionSheetPanels className="ui-action-sheet-panels">
                {rows.map((row, rowIndex) => (<ActionSheetPanelScroll style={{ zIndex: 0 }} key={rowIndex} className="ui-action-sheet-panel-scroll" scroll-orientation="horizontal" scroll-x>
                    <ActionSheetPanelRow className="ui-action-sheet-panel-row">
                      {row.map((item, colIndex) => (<ActionSheetPanelPart key={colIndex} className={`ui-action-sheet-panel ${item.disabled ? 'ui-action-sheet-disabled' : ''}`} bindtap={handleActionSheetPanelPartTap(item, rowIndex, colIndex)} accessibility-element accessibility-traits="button" accessibility-label={item.title}>
                          <ActionSheetPanelIcon className="ui-action-sheet-panel-icon">
                            {item.image ? (<ActionSheetPanelImage src={item.image} mode="aspectFit" className="ui-action-sheet-panel-image"/>) : typeof item.icon === 'string' ? (<Icon name={item.icon} size={24} color={item.color}/>) : (item.icon)}
                          </ActionSheetPanelIcon>
                          <ActionSheetPanelTitle className="ui-action-sheet-panel-title">
                            {item.title}
                          </ActionSheetPanelTitle>
                        </ActionSheetPanelPart>))}
                    </ActionSheetPanelRow>
                  </ActionSheetPanelScroll>))}
              </ActionSheetPanels>) : (<view>
                {actions.map((item, index) => (<ActionSheetActionPart key={index} className={`ui-action-sheet-action ${item.disabled ? 'ui-action-sheet-disabled' : ''}`} bindtap={handleActionSheetActionPartTap(item, index)} accessibility-element accessibility-traits="button" accessibility-label={item.name ?? localeText('common.loading')}>
                    {index ? <ActionSheetLine className="ui-action-sheet-line"/> : null}
                    {item.loading ? (<Loading size={28}/>) : (<>
                        <ActionSheetName className="ui-action-sheet-name" style={item.color ? { color: item.color } : undefined}>
                          {item.name}
                        </ActionSheetName>
                        {item.description ? (<ActionSheetDescription className="ui-action-sheet-description">
                            {item.description}
                          </ActionSheetDescription>) : null}
                      </>)}
                  </ActionSheetActionPart>))}
              </view>))}
          {cancelText ? (<ActionSheetCancelWrap className="ui-action-sheet-cancel-wrap">
              <ActionSheetLine className="ui-action-sheet-line"/>
              <ActionSheetCancel className="ui-action-sheet-cancel" bindtap={handleActionSheetCancelTap}>
                <text>{cancelText}</text>
              </ActionSheetCancel>
            </ActionSheetCancelWrap>) : null}
        </Popup>)}/>);
}
