import {
  TagInput,
  TagGlyph,
  TagFrame,
  TagBorder,
  TagContent,
  TagLabel,
  TagIcon,
  TagClose,
} from './primitives/Tag.js';
import { TagRoot } from './primitives/Tag.js';
import type { TagRootState } from './primitives/Tag.js';

import { useLocale } from './useLocale.js';
import { useEffect, useRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, NodesRef } from '@lynx-js/types';

import { Icon } from './Icon.js';
import { nativeTextMaxLength } from './nativeTextInput.js';

export type TagTone = 'primary' | 'success' | 'info' | 'warning' | 'alert' | 'danger' | 'neutral';
export type TagType =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'alert'
  | 'danger'
  | 'volcano'
  | 'lightblue'
  | 'cyan'
  | 'pink'
  | 'purple';
export type TagSize = 'small' | 'medium' | 'default' | 'large' | 'extra-large';
export type TagVariant = 'light' | 'dark' | 'plain' | 'dashed' | 'text';
export type TagProps = {
  type?: TagType;
  size?: TagSize;
  variant?: TagVariant;
  /** Compatibility aliases. Explicit type / variant take priority. */
  tone?: TagTone;
  plain?: boolean;
  label?: string;
  children?: ReactNode;
  icon?: string;
  iconSlot?: ReactNode;
  add?: ReactNode;
  color?: string;
  bgColor?: string;
  round?: boolean;
  mark?: boolean;
  closable?: boolean;
  dynamic?: boolean;
  onTap?: () => void;
  onClose?: () => void;
  onConfirm?: (detail: { value: string }) => void;
  className?: string;
  style?: CSSProperties;
};

/** Editor mounts afresh for each addition; native focus and confirm work in Flutter. */
function TagEditor({ finish }: { finish: (value?: string) => void }) {
  const { t: localeText } = useLocale();

  const input = useRef<NodesRef>(null);
  const completed = useRef(false);
  useEffect(() => {
    input.current?.invoke({ method: 'focus' }).exec();
  }, []);
  const complete = (value?: string) => {
    'background only';
    if (completed.current) return;
    completed.current = true;
    finish(value);
  };
  return (
    <TagInput
      ref={input}
      className="ui-tag-input"
      type="text"
      default-value=""
      value=""
      placeholder={localeText('tag.input')}
      maxlength={nativeTextMaxLength()}
      confirm-type="done"
      avoid-keyboard
      avoid-keyboard-spacing="12px"
      bindconfirm={(event) => {
        'background only';
        complete(event.detail.value);
      }}
      bindblur={() => {
        'background only';
        complete();
      }}
    />
  );
}

export function Tag(props: TagProps) {
  return <TagRoot {...props} render={(state) => <TagVisual {...state} />} />;
}
function TagVisual({
  glyphSize,
  glyphColor,
  color,
  effectiveType,
  effectiveVariant,
  size,
  round,
  mark,
  dynamic,
  editing,
  className,
  rootStyle,
  tap,
  onTap,
  localeText,
  content,
  outlined,
  bgColor,
  finish,
  add,
  foreground,
  iconSlot,
  icon,
  closable,
  onClose,
}: TagRootState) {
  const glyph = (name: string) => (
    <TagGlyph className="ui-tag-glyph">
      <Icon name={name} size={glyphSize} color={glyphColor} className="ui-tag-glyph-light" />
      {!color && effectiveType === 'default' && effectiveVariant !== 'dark' ? (
        <Icon
          name={name}
          size={glyphSize}
          color="var(--cso-ui-text-regular)"
          className="ui-tag-glyph-dark"
        />
      ) : null}
    </TagGlyph>
  );
  return (
    <TagFrame
      className={`ui-tag ui-tag-${effectiveType} ui-tag-${effectiveVariant} ui-tag-size-${size} ${round ? 'ui-tag-round' : ''} ${mark ? 'ui-tag-mark' : ''} ${dynamic ? 'ui-tag-dynamic' : ''} ${editing && dynamic ? 'ui-tag-editing' : ''} ${!color && effectiveType === 'default' && effectiveVariant !== 'dark' ? 'ui-tag-auto-glyph' : ''} ${className}`}
      style={rootStyle}
      bindtap={tap}
      accessibility-element={dynamic || !!onTap}
      accessibility-traits={dynamic || onTap ? 'button' : 'text'}
      accessibility-label={
        dynamic ? localeText('tag.add') : typeof content === 'string' ? content : undefined
      }
    >
      {outlined ? <TagBorder className="ui-tag-border" style={{ borderColor: bgColor }} user-interaction-enabled={false} native-interaction-enabled={false} /> : null}
      {dynamic ? (
        editing ? (
          <TagEditor finish={finish} />
        ) : add !== undefined ? (
          <TagContent className="ui-tag-content" style={foreground}>
            {add}
          </TagContent>
        ) : (
          <TagContent className="ui-tag-content" style={foreground}>
            {glyph('plus')}
            <TagLabel className="ui-tag-label" style={foreground}>
              {localeText('tag.add')}
            </TagLabel>
          </TagContent>
        )
      ) : (
        <>
          {iconSlot !== undefined ? (
            <TagIcon className="ui-tag-icon" style={foreground}>
              {iconSlot}
            </TagIcon>
          ) : icon ? (
            glyph(icon)
          ) : null}
          {typeof content === 'string' || typeof content === 'number' ? (
            <TagLabel className="ui-tag-label" style={foreground}>
              {content}
            </TagLabel>
          ) : (
            <TagContent className="ui-tag-content" style={foreground}>
              {content}
            </TagContent>
          )}
          {closable ? (
            <TagClose
              className="ui-tag-close"
              accessibility-element
              accessibility-traits="button"
              accessibility-label={localeText('tag.close')}
              catchtap={() => {
                'background only';
                onClose?.();
              }}
            >
              {glyph('close')}
            </TagClose>
          ) : null}
        </>
      )}
    </TagFrame>
  );
}
