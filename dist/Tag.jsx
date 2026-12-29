import { TagInput, TagGlyph, TagFrame, TagBorder, TagContent, TagLabel, TagIcon, TagClose, } from "./primitives/Tag.jsx";
import { TagRoot } from "./primitives/Tag.jsx";
import { useLocale } from './useLocale.js';
import { useEffect, useRef } from '@lynx-js/react';
import { Icon } from "./Icon.jsx";
import { nativeTextMaxLength } from './nativeTextInput.js';
/** Editor mounts afresh for each addition; native focus and confirm work in Flutter. */
function TagEditor({ finish }) {
    const { t: localeText } = useLocale();
    const input = useRef(null);
    const completed = useRef(false);
    useEffect(() => {
        input.current?.invoke({ method: 'focus' }).exec();
    }, []);
    const complete = (value) => {
        'background only';
        if (completed.current)
            return;
        completed.current = true;
        finish(value);
    };
    return (<TagInput ref={input} className="ui-tag-input" type="text" default-value="" value="" placeholder={localeText('tag.input')} maxlength={nativeTextMaxLength()} confirm-type="done" avoid-keyboard avoid-keyboard-spacing="12px" bindconfirm={(event) => {
            'background only';
            complete(event.detail.value);
        }} bindblur={() => {
            'background only';
            complete();
        }}/>);
}
export function Tag(props) {
    return <TagRoot {...props} render={(state) => <TagVisual {...state}/>}/>;
}
function TagVisual({ glyphSize, glyphColor, color, effectiveType, effectiveVariant, size, round, mark, dynamic, editing, className, rootStyle, tap, onTap, localeText, content, outlined, bgColor, finish, add, foreground, iconSlot, icon, closable, onClose, }) {
    const glyph = (name) => (<TagGlyph className="ui-tag-glyph">
      <Icon name={name} size={glyphSize} color={glyphColor} className="ui-tag-glyph-light"/>
      {!color && effectiveType === 'default' && effectiveVariant !== 'dark' ? (<Icon name={name} size={glyphSize} color="var(--cso-ui-text-regular)" className="ui-tag-glyph-dark"/>) : null}
    </TagGlyph>);
    return (<TagFrame className={`ui-tag ui-tag-${effectiveType} ui-tag-${effectiveVariant} ui-tag-size-${size} ${round ? 'ui-tag-round' : ''} ${mark ? 'ui-tag-mark' : ''} ${dynamic ? 'ui-tag-dynamic' : ''} ${editing && dynamic ? 'ui-tag-editing' : ''} ${!color && effectiveType === 'default' && effectiveVariant !== 'dark' ? 'ui-tag-auto-glyph' : ''} ${className}`} style={rootStyle} bindtap={tap} accessibility-element={dynamic || !!onTap} accessibility-traits={dynamic || onTap ? 'button' : 'text'} accessibility-label={dynamic ? localeText('tag.add') : typeof content === 'string' ? content : undefined}>
      {outlined ? <TagBorder className="ui-tag-border" style={{ borderColor: bgColor }} user-interaction-enabled={false} native-interaction-enabled={false}/> : null}
      {dynamic ? (editing ? (<TagEditor finish={finish}/>) : add !== undefined ? (<TagContent className="ui-tag-content" style={foreground}>
            {add}
          </TagContent>) : (<TagContent className="ui-tag-content" style={foreground}>
            {glyph('plus')}
            <TagLabel className="ui-tag-label" style={foreground}>
              {localeText('tag.add')}
            </TagLabel>
          </TagContent>)) : (<>
          {iconSlot !== undefined ? (<TagIcon className="ui-tag-icon" style={foreground}>
              {iconSlot}
            </TagIcon>) : icon ? (glyph(icon)) : null}
          {typeof content === 'string' || typeof content === 'number' ? (<TagLabel className="ui-tag-label" style={foreground}>
              {content}
            </TagLabel>) : (<TagContent className="ui-tag-content" style={foreground}>
              {content}
            </TagContent>)}
          {closable ? (<TagClose className="ui-tag-close" accessibility-element accessibility-traits="button" accessibility-label={localeText('tag.close')} catchtap={() => {
                    'background only';
                    onClose?.();
                }}>
              {glyph('close')}
            </TagClose>) : null}
        </>)}
    </TagFrame>);
}
