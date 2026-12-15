import { TextRoot } from './primitives/structure.js';
import type { ReactNode } from '@lynx-js/react';
import { formatUiText } from './textModel.js';
import type { TextMode } from './textModel.js';
import { useConfigProvider } from './configContext.js';
import { scaledFontLength, scaledLineLength } from './environmentModel.js';
import { designTypography } from './designTokens.js';

/** Phone roles; Caption_S=8 is an explicit project extension. */
export type TextTypography = keyof typeof designTypography;

export type TextProps = {
  text: string | number;
  typography?: TextTypography;
  type?: 'primary' | 'error' | 'warning' | 'alert' | 'success' | 'default';
  mode?: TextMode;
  format?: boolean;
  color?: string;
  size?: string | number;
  bold?: boolean;
  lines?: number;
  /** Enable text selection and copying. @default false */
  selectable?: boolean;
  lineHeight?: string | number;
  decoration?: 'none' | 'underline' | 'line-through';
  prefix?: ReactNode;
  suffix?: ReactNode;
  className?: string;
  onTap?: () => void;
};

export function Text({
  text,
  typography,
  type = 'default',
  mode = 'text',
  format = false,
  color,
  size,
  bold,
  lines,
  selectable,
  lineHeight,
  decoration,
  prefix,
  suffix,
  className = '',
  onTap,
}: TextProps) {
  const { environment } = useConfigProvider();
  const role = typography && designTypography[typography];
  return (
    <TextRoot
      className={`ui-text ui-text-${type} ${role ? 'ui-text-typography' : ''} ${bold ? 'ui-text-bold' : ''} ${className}`}
      text-maxline={
        lines === undefined ? undefined : String(Math.max(1, Math.min(5, Math.floor(lines) || 1)))
      }
      text-selection={selectable || undefined}
      flatten={selectable ? false : undefined}
      style={{
        color,
        fontSize: size === undefined && role
          ? `var(${role.token}-font-size, ${scaledFontLength(role.fontSize, environment)})`
          : scaledFontLength(size, environment),
        ...(role ? { '--ui-text-role-font-weight': `var(${role.token}-font-weight, ${role.fontWeight})` } : {}),
        fontWeight: bold === undefined ? undefined : bold ? '700' : '400',
        // Natural metrics avoid clipping large roles; no invented fixed role line heights.
        lineHeight: lineHeight === undefined && role ? 'normal' : scaledLineLength(lineHeight, environment),
        textDecoration: decoration,
      }}
      bindtap={onTap}
    >
      {prefix}
      {formatUiText(text, mode, format)}
      {suffix}
    </TextRoot>
  );
}
