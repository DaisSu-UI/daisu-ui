import {
  DialogContainer,
  DialogBody,
  DialogHeading,
  DialogTitle,
  DialogMessage,
  DialogInputFrame,
  DialogError,
  DialogActions,
  DialogAction,
} from './primitives/Dialog.js';
import { useLocale } from './useLocale.js';
import type { ReactNode } from '@lynx-js/react';
import { useRef, useState } from '@lynx-js/react';
import { useConfigProvider, useMotionDuration } from './configContext.js';
import { controlGeometry } from './designTokens.js';
import type { CSSProperties, NodesRef } from '@lynx-js/types';
import { Popup } from './Popup.js';
import type { PopupProps } from './Popup.js';
import { Button } from './Button.js';
import type { ButtonProps } from './Button.js';
import { Icon } from './Icon.js';
import { DialogRoot, DialogInput, useDialogState } from './primitives/Dialog.js';
import type { DialogResult, DialogInputProps } from './dialogTypes.js';
export type { DialogResult, DialogInputProps } from './dialogTypes.js';

export type DialogAction = Omit<ButtonProps, 'onTap' | 'label'> & {
  text: string;
  action?: 'confirm' | 'cancel' | 'action';
};
export type DialogOptions = Pick<PopupProps, 'closeButtonEffect' | 'closeButtonGlass' | 'closeIconColor' | 'effect' | 'glass' | 'backdropBlur'> & {
  title?: ReactNode;
  msg?: string;
  type?: 'alert' | 'confirm' | 'prompt';
  theme?: 'button' | 'text';
  actionLayout?: 'horizontal' | 'vertical';
  actions?: readonly DialogAction[];
  showCancelButton?: boolean;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonProps?: Partial<DialogAction> | string | null;
  cancelButtonProps?: Partial<DialogAction> | string | null;
  inputValue?: string | number;
  inputProps?: DialogInputProps;
  inputPattern?: RegExp;
  inputValidate?: (value: string) => boolean | string;
  inputError?: string;
  showErr?: boolean;
  beforeConfirm?: (value: string) => boolean | Promise<boolean>;
  icon?: string;
  iconColor?: string;
  headerImage?: string;
  closeOnClickModal?: boolean;
  showClose?: boolean;
  zIndex?: number;
  lazyRender?: boolean;
};
export type DialogProps = DialogOptions & {
  /** 确认框出入场时长，单位为毫秒。 */
  duration?: number;
  requestKey?: number;
  show?: boolean;
  onChange?: (show: boolean) => void;
  onResult?: (result: DialogResult) => void;
  rootPortal?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  header?: ReactNode;
  renderActions?: (controls: {
    confirm: () => void;
    cancel: () => void;
    close: () => void;
    pending: boolean;
  }) => ReactNode;
};

/** Daisu visual composition over the shared dialog controller. */
export function Dialog(props: DialogProps) {
  const { t } = useLocale();
  return (
    <DialogRoot
      {...props}
      inputError={props.inputError ?? t('dialog.invalid')}
      failedMessage={t('dialog.failed')}
    >
      <DialogVisual {...props} />
    </DialogRoot>
  );
}

function DialogVisual({
  duration,
  requestKey = 0,
  show = false,
  onChange,
  onResult,
  title,
  msg,
  type = 'alert',
  theme = 'button',
  actionLayout,
  actions,
  showCancelButton = type !== 'alert',
  confirmButtonText,
  cancelButtonText,
  confirmButtonProps,
  cancelButtonProps,
  inputValue = '',
  inputProps,
  inputPattern,
  inputValidate,
  inputError,
  showErr = false,
  beforeConfirm,
  icon,
  iconColor,
  headerImage,
  closeOnClickModal = false,
  backdropBlur,
  showClose = false,
  closeButtonEffect,
  closeButtonGlass,
  closeIconColor,
  effect,
  glass,
  zIndex = 99,
  lazyRender = true,
  rootPortal = false,
  className = '',
  style,
  children,
  header,
  renderActions,
}: DialogProps) {
  const { t: localeText } = useLocale();
  const { environment, tokens } = useConfigProvider();
  const defaultDuration = useMotionDuration('dialog');
  const [contentLayout, setContentLayout] = useState({ requestKey, height: 0 });
  const contentHeight = contentLayout.requestKey === requestKey ? contentLayout.height : 0;
  const container = useRef<NodesRef>(null);
  const visible = useRef(show);
  visible.current = show;
  const measureHeight = (height: number) => {
    'background only';
    if (Number.isFinite(height) && height > 0) setContentLayout(previous => previous.requestKey !== requestKey || Math.abs(previous.height - height) > 0.5 ? { requestKey, height } : previous);
  };
  const windowHeight = environment.viewportHeight || environment.screenHeight;
  const bottom = tokens['--cso-ui-safe-area-bottom'];
  const safeBottom = bottom && /^\d+(?:\.\d+)?px$/.test(bottom) ? Number.parseFloat(bottom) : 0;
  const maximumHeight = windowHeight > 0
    ? Math.max(0, windowHeight - (environment.statusBarHeight ?? 0) - safeBottom) * controlGeometry.dialogHeightRatio
    : 0;
  confirmButtonText ??= localeText('common.confirm');
  cancelButtonText ??= localeText('common.cancel');
  inputError ??= localeText('dialog.invalid');

  const { error, pending, finish, confirm } = useDialogState();
  const normalize = (
    props: Partial<DialogAction> | string | null | undefined,
    fallback: DialogAction,
  ): DialogAction | null =>
    props === null
      ? null
      : typeof props === 'string'
        ? { ...fallback, text: props }
        : { ...fallback, ...props };
  const buttons =
    actions ??
    [
      showCancelButton
        ? normalize(cancelButtonProps, {
            text: cancelButtonText,
            action: 'cancel',
            tone: 'info',
            variant: 'plain',
          })
        : null,
      normalize(confirmButtonProps, {
        text: confirmButtonText,
        action: 'confirm',
        tone: 'primary',
      }),
    ].filter((item): item is DialogAction => item !== null);
  const iconNames: Record<string, string> = {
    success: 'check-circle-fill',
    danger: 'close-circle-fill',
    warning: 'exclamation-circle-fill',
    alert: 'exclamation-circle-fill',
    info: 'info-circle-fill',
  };
  const iconName = iconNames[icon ?? ''] ?? icon;
  const closeInBody = showClose && !header && !headerImage;
  return (
    <Popup
      show={show}
      onClose={(reason) => finish(reason)}
      position="center"
      transition="zoom-in"
      duration={duration ?? defaultDuration}
      onAfterEnter={() => {
        'background only';
        const node = container.current;
        // Web layout events during zoom can report a transformed rectangle.
        // Measure the settled container once, without replacing inputs or actions.
        if (!visible.current || !node) return;
        node.invoke({ method: 'boundingClientRect', success: (value: { height: number }) => {
          'background only';
          if (visible.current && container.current === node) measureHeight(value.height);
        } }).exec();
      }}
      modal
      backdropBlur={backdropBlur}
      zIndex={zIndex}
      lazyRender={lazyRender}
      rootPortal={rootPortal}
      closable={showClose}
      closeButtonEffect={closeButtonEffect}
      closeButtonGlass={closeButtonGlass}
      closeIconColor={closeIconColor}
      closeOnClickModal={closeOnClickModal}
      effect={effect}
      glass={glass}
      round={effect === 'glass'}
      className={`ui-dialog ${className}`}
      style={{ backgroundColor: 'transparent', ...style }}
    >
      <scroll-view
        className="ui-dialog-scroll"
        scroll-orientation="vertical"
        scroll-bar-enable={false}
        scroll-top={show ? 0 : undefined}
        style={{
          zIndex: 0,
          // A zoomed Web layout event reports a transformed rectangle. Short
          // dialogs keep their natural layout instead of feeding that scaled
          // height back into the viewport and cropping the entering actions.
          // Long dialogs still get an explicit bounded native scroll viewport.
          // Explicit auto also clears a previous request's native pixel height.
          height: maximumHeight > 0 && contentHeight > maximumHeight ? `${maximumHeight}px` : 'auto',
          maxHeight: maximumHeight > 0 ? `${maximumHeight}px` : undefined,
        }}
      >
      <DialogContainer ref={container} className={`ui-dialog-container ui-dialog-theme-${theme} ${effect === 'glass' ? 'ui-dialog-container-glass' : ''}`} bindlayoutchange={(event) => {
        'background only';
        measureHeight(event.detail.height);
      }}>
        {header ??
          (headerImage ? (
            <image className="ui-dialog-header-image" src={headerImage} mode="aspectFill" />
          ) : null)}
        {title || msg || type === 'prompt' || children || icon ? (
          <DialogBody
            className={`ui-dialog-body ${closeInBody && !title && !iconName ? 'ui-dialog-body-close-only' : ''}`}
          >
            {iconName ? (
              <view className="ui-dialog-icon">
                <Icon name={iconName} size={40} color={iconColor} />
              </view>
            ) : null}
            {title ? (
              <DialogHeading
                className={`ui-dialog-heading ${closeInBody && !iconName ? 'ui-dialog-heading-closable' : ''}`}
              >
                {typeof title === 'string' || typeof title === 'number' ? (
                  <DialogTitle className="ui-dialog-title">{title}</DialogTitle>
                ) : (
                  title
                )}
              </DialogHeading>
            ) : null}
            {children ?? (
              <>
                {msg ? (
                  <DialogMessage
                    className={`ui-dialog-message ${title ? 'ui-dialog-message-titled' : ''}`}
                  >
                    {msg}
                  </DialogMessage>
                ) : null}
                {type === 'prompt' ? (
                  <DialogInputFrame
                    className={`ui-dialog-input-wrap ${error ? 'ui-dialog-input-error' : ''}`}
                  >
                    <DialogInput {...inputProps} className="ui-dialog-input" />
                  </DialogInputFrame>
                ) : null}
              </>
            )}
            {error ? <DialogError className="ui-dialog-error">{error}</DialogError> : null}
          </DialogBody>
        ) : null}
        {renderActions ? (
          renderActions({
            confirm: () => {
              void confirm();
            },
            cancel: () => finish('cancel'),
            close: () => finish('close'),
            pending,
          })
        ) : buttons.length ? (
          <DialogActions className={`ui-dialog-actions ui-dialog-actions-${actionLayout ?? (buttons.length >= 3 ? 'vertical' : 'horizontal')}`}>
            {buttons.map(({ text, action = 'action', ...props }, index) => (
              <DialogAction key={index} className="ui-dialog-action">
                <Button
                  {...props}
                  round={props.round ?? false}
                  block
                  label={text}
                  loading={props.loading || (pending && action !== 'cancel')}
                  disabled={props.disabled || (pending && action === 'cancel')}
                  variant={theme === 'text' ? 'text' : props.variant}
                  onTap={() => {
                    if (action === 'cancel') finish('cancel', index);
                    else void confirm(action, index);
                  }}
                />
              </DialogAction>
            ))}
          </DialogActions>
        ) : null}
      </DialogContainer>
      </scroll-view>
    </Popup>
  );
}
