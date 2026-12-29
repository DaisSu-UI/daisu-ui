import { SearchGlyph, SearchFrame, SearchBlock, SearchOutline, SearchPrefix, SearchField, SearchEditArea, SearchCover, SearchPlaceholder, SearchClear, SearchInputSuffix, SearchSuffix, SearchCancel, } from "./primitives/Search.jsx";
import { SearchRoot } from "./primitives/Search.jsx";
import { forwardRef } from '@lynx-js/react';
import { Icon } from "./Icon.jsx";
import { Input } from "./Input.jsx";
import { GlassBackdrop } from "./GlassSurface.jsx";
const content = (node) => typeof node === 'string' || typeof node === 'number' ? <text>{node}</text> : node;
function Glyph({ clear = false }) {
    const name = clear ? 'close-circle-fill' : 'search-line';
    return (<SearchGlyph className={`ui-search-glyph ${clear ? 'ui-search-clear-glyph' : ''}`}>
      <Icon name={name} size={clear ? 20 : 18} color={clear ? 'var(--cso-ui-disabled-text)' : 'var(--cso-ui-text-regular)'} className="ui-search-glyph-light"/>
      <Icon name={name} size={clear ? 20 : 18} color={clear ? 'var(--cso-ui-disabled-text)' : 'var(--cso-ui-text-regular)'} className="ui-search-glyph-dark"/>
    </SearchGlyph>);
}
export const Search = forwardRef(function Search(props, ref) {
    const isGlass = props.effect === 'glass';
    return (<SearchRoot {...props} ref={ref} render={({ variant, disabled, className, style, onTap, prefix, cover, input, type, text, update, placeholder, placeholderColor, limit, inputClassName, blurTimer, setActive, onFocus, onBlur, onSearch, requestFocus, clear, localeText, inputSuffix, hideCancel, suffix, onCancel, cancelTxt, }) => (<SearchFrame className={`ui-search ui-search-${variant} ${isGlass ? 'ui-search-glass' : ''} ${disabled ? 'ui-search-disabled' : ''} ${className}`} style={style}>
          <SearchBlock className="ui-search-block" bindtap={() => {
                'background only';
                if (disabled)
                    onTap?.();
            }}>
            {isGlass ? <GlassBackdrop glass={props.glass}/> : null}
            {variant === 'plain' && !isGlass ? (<SearchOutline className="ui-search-outline" user-interaction-enabled={false} native-interaction-enabled={false}/>) : null}
            {prefix !== undefined ? (<SearchPrefix className="ui-search-prefix">{content(prefix)}</SearchPrefix>) : null}
            <SearchField className="ui-search-field">
              {!cover ? <Glyph /> : null}
              <SearchEditArea className="ui-search-edit-area">
                <Input ref={input} compact type={type} value={text} onChange={update} placeholder={cover ? '' : placeholder} placeholderColor={placeholderColor} maxlength={Number.isFinite(limit) ? limit : -1} disabled={disabled} confirmType="search" className={`ui-search-editor${cover ? ' ui-search-editor-covered' : ''}`} inputClassName={inputClassName} onFocus={(event) => {
                'background only';
                clearTimeout(blurTimer.current);
                setActive(true);
                onFocus?.(event);
            }} onBlur={(event) => {
                'background only';
                clearTimeout(blurTimer.current);
                blurTimer.current = setTimeout(() => {
                    setActive(false);
                    onBlur?.(event);
                }, 150);
            }} onConfirm={(event) => {
                'background only';
                if (!disabled)
                    onSearch?.({ value: event.value });
            }}/>
                {cover ? (<SearchCover className="ui-search-cover" bindtap={requestFocus} accessibility-element accessibility-traits="button" accessibility-label={placeholder}>
                    <Glyph />
                    <SearchPlaceholder className="ui-search-placeholder" style={placeholderColor ? { color: placeholderColor } : undefined}>
                      {placeholder}
                    </SearchPlaceholder>
                  </SearchCover>) : null}
              </SearchEditArea>
              {text && !disabled ? (<SearchClear className="ui-search-clear" catchtap={clear} accessibility-element accessibility-traits="button" accessibility-label={localeText('search.clear')}>
                  <Glyph clear/>
                </SearchClear>) : null}
              {inputSuffix !== undefined ? (<SearchInputSuffix className="ui-search-input-suffix">
                  {content(inputSuffix)}
                </SearchInputSuffix>) : null}
            </SearchField>
          </SearchBlock>
          {!hideCancel ? (suffix !== undefined ? (<SearchSuffix className="ui-search-suffix">{content(suffix)}</SearchSuffix>) : (<SearchCancel className="ui-search-cancel" bindtap={() => {
                    'background only';
                    onCancel?.({ value: text });
                }}>
                {cancelTxt}
              </SearchCancel>)) : null}
        </SearchFrame>)}/>);
});
