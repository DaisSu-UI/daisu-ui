import type { HapticFeedbackProps } from './haptics.js';
import { ActionSheetPanelScroll } from './primitives/ActionSheet.js';
import {
  ActionSheetHeader,
  ActionSheetTitle,
  ActionSheetPanels,
  ActionSheetPanelRow,
  ActionSheetPanelPart,
  ActionSheetPanelIcon,
  ActionSheetPanelImage,
  ActionSheetPanelTitle,
  ActionSheetActionPart,
  ActionSheetLine,
  ActionSheetName,
  ActionSheetDescription,
  ActionSheetCancelWrap,
  ActionSheetCancel,
} from './primitives/ActionSheet.js';
import { ActionSheetRoot } from './primitives/ActionSheet.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Popup } from './Popup.js';
import type { PopupProps } from './Popup.js';
import { Icon } from './Icon.js';
import { LayerCloseButton } from './LayerCloseButton.js';
import { useButtonEffect } from './buttonEffect.js';
import type { IconName } from './icons/paths.js';
import { Loading } from './Loading.js';

export type ActionSheetAction = {
  name?: string;
  description?: string;
  color?: string;
  disabled?: boolean;
  loading?: boolean;
};
export type ActionSheetPanel = {
  icon?: IconName | ReactNode;
  image?: string;
  title: string;
  color?: string;
  disabled?: boolean;
};
export type ActionSheetSelection =
  | { item: ActionSheetAction; index: number }
  | { item: ActionSheetPanel; index: number }
  | { item: ActionSheetPanel; rowIndex: number; colIndex: number };
export type ActionSheetProps = HapticFeedbackProps & Pick<
  PopupProps,
  | 'show'
  | 'onChange'
  | 'closeOnClickModal'
  | 'backdropBlur'
  | 'onClickModal'
  | 'duration'
  | 'zIndex'
  | 'lazyRender'
  | 'safeAreaInsetBottom'
  | 'safeAreaBottom'
  | 'rootPortal'
  | 'effect'
  | 'glass'
  | 'closeButtonEffect'
  | 'closeButtonGlass'
  | 'closeIconColor'
  | 'onEnter'
  | 'onAfterEnter'
  | 'onLeave'
  | 'onAfterLeave'
> & {
  actions?: readonly ActionSheetAction[];
  panels?: readonly ActionSheetPanel[] | readonly (readonly ActionSheetPanel[])[];
  title?: string;
  cancelText?: string;
  closeOnClickAction?: boolean;
  onClose?: () => void;
  onCancel?: () => void;
  onSelect?: (selection: ActionSheetSelection) => void;
  children?: ReactNode;
  renderClose?: (close: () => void) => ReactNode;
  titleClassName?: string;
  className?: string;
  style?: CSSProperties;
};

export function ActionSheet(props: ActionSheetProps) {
  const closeButtonEffect = useButtonEffect(props.closeButtonEffect, 'glass');
  return (
    <ActionSheetRoot
      {...props}
      render={({
        popup,
        show,
        duration,
        close,
        safeAreaInsetBottom,
        className,
        style,
        title,
        titleClassName,
        localeText,
        renderClose,
        children,
        panels,
        rows,
        actions,
        cancelText,
        handleActionSheetPanelPartTap,
        handleActionSheetActionPartTap,
        handleActionSheetCancelTap,
      }) => (
        <Popup
          {...popup}
          effect={props.effect}
          backdropBlur={props.backdropBlur}
          glass={props.glass}
          show={show}
          duration={duration}
          position="bottom"
          round
          lockScroll={false}
          onChange={close}
          safeAreaInsetBottom={safeAreaInsetBottom}
          className={`ui-action-sheet ${className}`}
          style={style}
        >
          {title ? (
            <ActionSheetHeader className={`ui-action-sheet-header ${titleClassName}`}>
              <ActionSheetTitle className="ui-action-sheet-title">{title}</ActionSheetTitle>
              <LayerCloseButton
                show={show}
                effect={renderClose ? 'default' : closeButtonEffect}
                glass={props.closeButtonGlass}
                iconColor={props.closeIconColor ?? 'var(--cso-ui-layer-close-color)'}
                className="ui-action-sheet-close"
                label={localeText('close.actionSheet')}
                onClose={close}
              >
                {renderClose?.(close)}
              </LayerCloseButton>
            </ActionSheetHeader>
          ) : null}
          {children ??
            (panels.length ? (
              <ActionSheetPanels className="ui-action-sheet-panels">
                {rows.map((row, rowIndex) => (
                  <ActionSheetPanelScroll
                    style={{ zIndex: 0 }}
                    key={rowIndex}
                    className="ui-action-sheet-panel-scroll"
                    scroll-orientation="horizontal"
                    scroll-x
                  >
                    <ActionSheetPanelRow className="ui-action-sheet-panel-row">
                      {row.map((item, colIndex) => (
                        <ActionSheetPanelPart
                          key={colIndex}
                          className={`ui-action-sheet-panel ${item.disabled ? 'ui-action-sheet-disabled' : ''}`}
                          bindtap={handleActionSheetPanelPartTap(item, rowIndex, colIndex)}
                          accessibility-element
                          accessibility-traits="button"
                          accessibility-label={item.title}
                        >
                          <ActionSheetPanelIcon className="ui-action-sheet-panel-icon">
                            {item.image ? (
                              <ActionSheetPanelImage
                                src={item.image}
                                mode="aspectFit"
                                className="ui-action-sheet-panel-image"
                              />
                            ) : typeof item.icon === 'string' ? (
                              <Icon name={item.icon as IconName} size={24} color={item.color} />
                            ) : (
                              item.icon
                            )}
                          </ActionSheetPanelIcon>
                          <ActionSheetPanelTitle className="ui-action-sheet-panel-title">
                            {item.title}
                          </ActionSheetPanelTitle>
                        </ActionSheetPanelPart>
                      ))}
                    </ActionSheetPanelRow>
                  </ActionSheetPanelScroll>
                ))}
              </ActionSheetPanels>
            ) : (
              <view>
                {actions.map((item, index) => (
                  <ActionSheetActionPart
                    key={index}
                    className={`ui-action-sheet-action ${item.disabled ? 'ui-action-sheet-disabled' : ''}`}
                    bindtap={handleActionSheetActionPartTap(item, index)}
                    accessibility-element
                    accessibility-traits="button"
                    accessibility-label={item.name ?? localeText('common.loading')}
                  >
                    {index ? <ActionSheetLine className="ui-action-sheet-line" /> : null}
                    {item.loading ? (
                      <Loading size={28} />
                    ) : (
                      <>
                        <ActionSheetName
                          className="ui-action-sheet-name"
                          style={item.color ? { color: item.color } : undefined}
                        >
                          {item.name}
                        </ActionSheetName>
                        {item.description ? (
                          <ActionSheetDescription className="ui-action-sheet-description">
                            {item.description}
                          </ActionSheetDescription>
                        ) : null}
                      </>
                    )}
                  </ActionSheetActionPart>
                ))}
              </view>
            ))}
          {cancelText ? (
            <ActionSheetCancelWrap className="ui-action-sheet-cancel-wrap">
              <ActionSheetLine className="ui-action-sheet-line" />
              <ActionSheetCancel
                className="ui-action-sheet-cancel"
                bindtap={handleActionSheetCancelTap}
              >
                <text>{cancelText}</text>
              </ActionSheetCancel>
            </ActionSheetCancelWrap>
          ) : null}
        </Popup>
      )}
    />
  );
}
