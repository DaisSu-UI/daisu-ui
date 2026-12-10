import type { HapticFeedbackProps } from './haptics.js';
import { useLocale } from './useLocale.js';
import { useThemeColor } from './themeColor.js';
import type { PartStyle } from './primitives/parts.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
export type ChoiceValue = string | number | boolean;
export type ChoiceType = 'circle' | 'square' | 'dot' | 'button';
export type ChoiceStyle = HapticFeedbackProps & { type?: ChoiceType; checkedColor?: string; uncheckedColor?: string; disabled?: boolean | null; readonly?: boolean | null; placement?: 'left' | 'right'; direction?: 'horizontal' | 'vertical'; size?: 'large'; maxWidth?: string; labelClassName?: string; className?: string; style?: CSSProperties; renderIcon?: (state: { isChecked: boolean }) => ReactNode; children?: ReactNode };
export function choiceDefaults(props?: ChoiceStyle): ChoiceStyle { if (!props) return {}; const { type, checkedColor, uncheckedColor, disabled, readonly, placement, direction, size, maxWidth, enableHapticFeedback, hapticFeedbackType } = props; return { type, checkedColor, uncheckedColor, disabled, readonly, placement, direction, size, maxWidth, enableHapticFeedback, hapticFeedbackType }; }
export function Choice({ checked, indeterminate = false, type = 'circle', disabled = false, readonly = false, placement = 'left', direction = 'vertical', checkedColor, uncheckedColor, size, maxWidth, labelClassName = '', className = '', style, renderIcon, children, onTap }: ChoiceStyle & { checked: boolean; indeterminate?: boolean; onTap: () => void }) {
  const { t: localeText } = useLocale();
  const primary = useThemeColor(checkedColor, '--cso-ui-primary');
  const rootStyle: PartStyle = { '--ui-choice-color': primary, ...style };

  const glyph = indeterminate && type !== 'button' ? 'minus-circle-fill' : type === 'button' ? 'check' : checked ? type === 'dot' ? 'check-circle-radio-fill' : type === 'square' ? 'check-square-fill' : 'check-circle-fill' : type === 'square' ? 'uncheck-square' : 'uncheck-circle';
  const active = checked || indeterminate;
  const color = active ? primary : uncheckedColor, dimension = type === 'button' ? 10 : size === 'large' ? 26 : 22;
  const icon = renderIcon ? renderIcon({ isChecked: checked }) : type !== 'button' || checked ? (
    <view className="ui-choice-shape">
      {color || type === 'button' ? (
        <Icon name={glyph} size={dimension} color={type === 'button' ? 'var(--cso-ui-on-primary)' : color} />
      ) : (
        <>
          <Icon className="ui-choice-light" name={glyph} size={dimension} color="var(--cso-ui-comp-divider)" />
          <Icon className="ui-choice-dark" name={glyph} size={dimension} color="var(--cso-ui-icon-secondary)" />
        </>
      )}
    </view>
  ) : null;
  return <view className={`ui-choice ui-choice-${type} ui-choice-${placement} ui-choice-${direction} ${active ? 'ui-choice-checked' : ''} ${disabled ? 'ui-choice-disabled' : ''} ${size === 'large' ? 'ui-choice-large' : ''} ${className}`} style={rootStyle} catchtap={() => { 'background only'; if (!disabled && !readonly) onTap(); }} accessibility-element accessibility-traits="button" accessibility-label={`${typeof children === 'string' ? children : ''}${checked ? localeText('common.selected') : localeText('common.unselected')}${disabled ? localeText('common.disabled') : ''}`}>
    {children !== undefined ? <view className={`ui-choice-label ${labelClassName}`} style={maxWidth ? { maxWidth } : undefined}>{typeof children === 'string' || typeof children === 'number' ? <text>{children}</text> : children}</view> : null}{icon}
  </view>;
}
