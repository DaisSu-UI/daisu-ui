import { useMotionDuration } from './configContext.js';
import {
  KeyboardKeyWrap,
  KeyboardKeyPart,
  KeyboardFrame,
  KeyboardHeader,
  KeyboardTitle,
  KeyboardClose,
  KeyboardBody,
  KeyboardKeys,
  KeyboardSidebar,
} from './primitives/Keyboard.js';
import { KeyboardRoot } from './primitives/Keyboard.js';
import { useLocale } from './useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, TouchEvent } from '@lynx-js/types';
import { Popup } from './Popup.js';
import { Icon } from './Icon.js';
import { Loading } from './Loading.js';

import type { HapticFeedbackProps } from './haptics.js';
import type { CarKeyboardLang, KeyboardKey, KeyboardMode } from './keyboardModel.js';
export type { CarKeyboardLang, KeyboardMode } from './keyboardModel.js';

export type KeyboardProps = HapticFeedbackProps & {
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  mode?: KeyboardMode;
  title?: ReactNode;
  extraKey?: string | readonly string[];
  maxlength?: number;
  /** 数字键盘允许的小数位数。配置为 0 时禁用小数点。 */
  precision?: number;
  showDeleteKey?: boolean;
  deleteText?: string;
  closeText?: string;
  closeButtonLoading?: boolean;
  randomKeyOrder?: boolean;
  carLang?: CarKeyboardLang;
  onCarLangChange?: (lang: CarKeyboardLang) => void;
  autoSwitchLang?: boolean;
  /** 弹层出入场时长，单位为毫秒。 */
  duration?: number;
  modal?: boolean;
  /** 蒙层后方的模糊半径（px），默认 0。 */
  backdropBlur?: number;
  hideOnClickOutside?: boolean;
  lockScroll?: boolean;
  safeAreaInsetBottom?: boolean;
  safeAreaBottom?: number;
  zIndex?: number;
  rootPortal?: boolean;
  disabled?: boolean;
  onInput?: (key: string) => void;
  onDelete?: () => void;
  onClose?: () => void;
  className?: string;
  style?: CSSProperties;
};

function Key({
  item,
  car = false,
  large = false,
  loading = false,
  disabled,
  onPress,
}: {
  item: KeyboardKey;
  car?: boolean;
  large?: boolean;
  loading?: boolean;
  disabled: boolean;
  onPress: (item: KeyboardKey) => void;
}) {
  const { t: localeText } = useLocale();

  const label =
    item.type === 'extra' && item.text === '省份' ? localeText('keyboard.provinces') : item.text;
  const [pressed, setPressed] = useState(false);
  const touch = useRef<{ x: number; y: number }>(),
    cancelled = useRef(false);
  useEffect(() => {
    if (disabled) {
      setPressed(false);
      touch.current = undefined;
    }
  }, [disabled]);
  const release = () => {
    'background only';
    setPressed(false);
    touch.current = undefined;
  };
  return (
    <KeyboardKeyWrap
      className={`ui-keyboard-key-wrap ${item.wider ? 'ui-keyboard-key-wider' : ''} ${car ? 'ui-keyboard-key-car-wrap' : ''} ${large ? 'ui-keyboard-key-large-wrap' : ''}`}
    >
      <KeyboardKeyPart
        className={`ui-keyboard-key ui-keyboard-key-${item.type ?? 'input'} ${car ? 'ui-keyboard-key-car' : ''} ${large ? 'ui-keyboard-key-large' : ''} ${pressed && !disabled ? 'ui-keyboard-key-pressed' : ''} ${disabled && !loading ? 'ui-keyboard-key-disabled' : ''}`}
        accessibility-element={item.type !== 'blank'}
        accessibility-traits={disabled ? 'disabled' : 'button'}
        accessibility-label={
          item.type === 'delete'
            ? item.text || localeText('keyboard.delete')
            : item.type === 'extra' && !item.text
              ? localeText('keyboard.collapse')
              : label
        }
        bindtouchstart={(event: TouchEvent) => {
          'background only';
          cancelled.current = false;
          const point = event.touches[0];
          if (!disabled && point) {
            touch.current = { x: point.clientX, y: point.clientY };
            setPressed(true);
          }
        }}
        bindtouchmove={(event: TouchEvent) => {
          'background only';
          const start = touch.current,
            point = event.touches[0];
          if (
            start &&
            point &&
            Math.max(Math.abs(point.clientX - start.x), Math.abs(point.clientY - start.y)) > 6
          ) {
            cancelled.current = true;
            release();
          }
        }}
        bindtouchend={release}
        bindtouchcancel={() => {
          'background only';
          cancelled.current = true;
          release();
        }}
        bindmousedown={() => {
          'background only';
          cancelled.current = false;
          if (!disabled) setPressed(true);
        }}
        bindmouseleave={release}
        global-bindmouseup={pressed ? release : undefined}
        catchtap={() => {
          'background only';
          release();
          if (!disabled && !cancelled.current && item.type !== 'blank') onPress(item);
        }}
      >
        {loading ? (
          <Loading size={20} color="var(--cso-ui-on-primary)" />
        ) : item.type === 'delete' && !item.text ? (
          <Icon name="del" size={22} />
        ) : item.type === 'extra' && !item.text ? (
          <Icon name="keyboard" size={22} />
        ) : (
          <text>{label}</text>
        )}
      </KeyboardKeyPart>
    </KeyboardKeyWrap>
  );
}

export function Keyboard(props: KeyboardProps) {
  const defaultDuration = useMotionDuration('keyboard');
  return (
    <KeyboardRoot
      {...props}
      render={({
        visible,
        onVisibleChange,
        onClose,
        zIndex,
        hideOnClickOutside,
        modal,
        lockScroll,
        rootPortal,
        disabled,
        className,
        safe,
        style,
        header,
        title,
        headerClose,
        close,
        closeText,
        mode,
        keys,
        isKeyLimited,
        press,
        showDeleteKey,
        deleteText,
        closeButtonLoading,
      }) => (
        <Popup
          show={visible}
          onChange={onVisibleChange}
          onClose={onClose}
          position="bottom"
          duration={props.duration ?? defaultDuration}
          zIndex={zIndex}
          modal={hideOnClickOutside}
          backdropBlur={props.backdropBlur}
          modalStyle={modal ? undefined : { backgroundColor: 'transparent' }}
          lockScroll={lockScroll}
          rootPortal={rootPortal}
          className="ui-keyboard-popup"
        >
          <KeyboardFrame
            className={`ui-keyboard ${disabled ? 'ui-keyboard-disabled' : ''} ${className}`}
            style={{ paddingBottom: `${safe}px`, ...style }}
          >
            {header ? (
              <KeyboardHeader className="ui-keyboard-header">
                <KeyboardTitle className="ui-keyboard-title">
                  {typeof title === 'string' ? <text>{title}</text> : title}
                </KeyboardTitle>
                {headerClose ? (
                  <KeyboardClose className="ui-keyboard-close" catchtap={close}>
                    <text>{closeText}</text>
                  </KeyboardClose>
                ) : null}
              </KeyboardHeader>
            ) : null}
            <KeyboardBody
              className={`ui-keyboard-body ${header ? 'ui-keyboard-body-with-header' : ''}`}
            >
              <KeyboardKeys
                className={`ui-keyboard-keys ${mode === 'car' ? 'ui-keyboard-car-keys' : ''}`}
              >
                {keys.map((item, index) => (
                  <Key
                    key={`${item.type ?? 'input'}-${item.text}-${index}`}
                    item={item}
                    car={mode === 'car'}
                    disabled={disabled || !visible || isKeyLimited(item)}
                    onPress={press}
                  />
                ))}
              </KeyboardKeys>
              {mode === 'custom' ? (
                <KeyboardSidebar className="ui-keyboard-sidebar">
                  {showDeleteKey ? (
                    <Key
                      item={{ text: deleteText, type: 'delete' }}
                      large
                      disabled={disabled || !visible}
                      onPress={press}
                    />
                  ) : null}
                  <Key
                    item={{ text: closeText, type: 'close' }}
                    large
                    loading={closeButtonLoading}
                    disabled={disabled || !visible || closeButtonLoading}
                    onPress={press}
                  />
                </KeyboardSidebar>
              ) : null}
            </KeyboardBody>
          </KeyboardFrame>
        </Popup>
      )}
    />
  );
}
