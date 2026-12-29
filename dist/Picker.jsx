import { PickerToolbar, PickerCancel, PickerTitle, PickerConfirm } from "./primitives/Picker.jsx";
import { PickerRoot } from "./primitives/Picker.jsx";
import { forwardRef } from '@lynx-js/react';
import { Popup } from "./Popup.jsx";
import { Loading } from "./Loading.jsx";
import { PickerView } from "./PickerView.jsx";
import { pickerSelection } from './pickerModel.js';
export { PickerView } from "./PickerView.jsx";
export { pickerColumns, pickerSelection } from './pickerModel.js';
export const Picker = forwardRef(function Picker(props, ref) {
    const { backdropBlur } = props;
    return (<PickerRoot {...props} ref={ref} render={({ show, cancel, closeOnClickModal, zIndex, rootPortal, safeAreaInsetBottom, safeAreaBottom, cancelButtonText, title, confirmButtonText, confirm, busy, props, view, viewClassName, draft, disabled, setDraft, }) => (<Popup show={show} onClose={cancel} closeOnClickModal={closeOnClickModal} backdropBlur={backdropBlur} position="bottom" zIndex={zIndex} rootPortal={rootPortal} safeAreaInsetBottom={safeAreaInsetBottom} safeAreaBottom={safeAreaBottom} round className="ui-picker">
          <PickerToolbar className="ui-picker-toolbar">
            <PickerCancel className="ui-picker-cancel" bindtap={cancel}>
              {cancelButtonText}
            </PickerCancel>
            <PickerTitle className="ui-picker-title">
              {typeof title === 'string' ? <text>{title}</text> : title}
            </PickerTitle>
            <PickerConfirm className="ui-picker-confirm" accessibility-element accessibility-label={confirmButtonText} bindtap={() => void confirm()}>
              {busy ? <Loading size={16}/> : <text>{confirmButtonText}</text>}
            </PickerConfirm>
          </PickerToolbar>
          <PickerView {...props} ref={view} className={[props.className, viewClassName].filter(Boolean).join(' ')} value={draft} disabled={disabled || busy} onChange={(event) => {
                'background only';
                setDraft(event.value);
            }}/>
        </Popup>)}/>);
});
