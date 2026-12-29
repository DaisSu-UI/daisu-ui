import { PasswordInputFrame, PasswordInputSecurity, PasswordInputItem, PasswordInputCursor, PasswordInputDot, PasswordInputValue, PasswordInputInfo, } from "./primitives/PasswordInput.jsx";
import { PasswordInputRoot } from "./primitives/PasswordInput.jsx";
/** Display only: pair with a controlled Keyboard to handle input. */
export function PasswordInput(props) {
    return (<PasswordInputRoot {...props} render={({ disabled, className, style, localeText, mask, characters, count, gap, focused, errorInfo, info, handlePasswordInputSecurityTap, }) => (<PasswordInputFrame className={`ui-password-input ${disabled ? 'ui-password-input-disabled' : ''} ${className}`} style={style}>
          <PasswordInputSecurity className="ui-password-input-security" accessibility-element accessibility-traits={disabled ? 'none' : 'button'} accessibility-label={localeText('password.progress', {
                label: mask ? localeText('password.label') : localeText('password.code'),
                entered: characters.length,
                total: count,
                value: mask || !characters.length ? '' : `, ${characters.join('')}`,
                disabled: disabled ? localeText('common.isDisabled') : '',
            })} bindtap={handlePasswordInputSecurityTap}>
            {Array.from({ length: count }, (_, index) => (<PasswordInputItem key={index} className={`ui-password-input-item ${gap.spaced ? '' : 'ui-password-input-bordered'} ${index === 0 ? 'ui-password-input-first' : ''} ${index === count - 1 ? 'ui-password-input-last' : ''}`} style={index > 0 && gap.spaced ? { marginLeft: gap.value } : undefined}>
                {focused && !disabled && index === characters.length ? (<PasswordInputCursor className="ui-password-input-cursor"/>) : characters[index] ? (mask ? (<PasswordInputDot className="ui-password-input-dot"/>) : (<PasswordInputValue className="ui-password-input-value">
                      {characters[index]}
                    </PasswordInputValue>)) : null}
              </PasswordInputItem>))}
          </PasswordInputSecurity>
          {errorInfo || info ? (<PasswordInputInfo className={`ui-password-input-info ${errorInfo ? 'ui-password-input-error' : ''}`} accessibility-element accessibility-label={errorInfo || info}>
              {errorInfo || info}
            </PasswordInputInfo>) : null}
        </PasswordInputFrame>)}/>);
}
