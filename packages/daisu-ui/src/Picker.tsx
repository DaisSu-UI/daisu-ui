import { PickerToolbar, PickerCancel, PickerTitle, PickerConfirm } from './primitives/Picker.js';
import { PickerRoot } from './primitives/Picker.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import { Popup } from './Popup.js';

import { Loading } from './Loading.js';
import { PickerView } from './PickerView.js';
import type { PickerViewProps, PickerViewRef } from './PickerView.js';
import { pickerSelection } from './pickerModel.js';
import type { PickerChange, PickerValue } from './pickerModel.js';
export { PickerView } from './PickerView.js';
export type { PickerViewProps, PickerViewRef } from './PickerView.js';
export { pickerColumns, pickerSelection } from './pickerModel.js';
export type {
  PickerChange,
  PickerValue,
  PickerOption,
  PickerColumnItem,
  PickerColumns,
  PickerFieldNames,
} from './pickerModel.js';
export type PickerProps = PickerViewProps & {
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  title?: ReactNode;
  confirmButtonText?: string;
  cancelButtonText?: string;
  beforeConfirm?: (value: PickerValue[]) => boolean | Promise<boolean>;
  onConfirm?: (event: PickerChange) => void;
  onCancel?: () => void;
  onClose?: () => void;
  onOpen?: () => void;
  closeOnClickModal?: boolean;
  /** 蒙层后方的模糊半径（px），默认 0。 */
  backdropBlur?: number;
  safeAreaInsetBottom?: boolean;
  viewClassName?: string;
  zIndex?: number;
  rootPortal?: boolean;
  safeAreaBottom?: number;
};
export type PickerRef = { open: () => void; close: () => void };
export const Picker = forwardRef<PickerRef, PickerProps>(function Picker(props, ref) {
  const { backdropBlur } = props;
  return (
    <PickerRoot
      {...props}
      ref={ref}
      render={({
        show,
        cancel,
        closeOnClickModal,
        zIndex,
        rootPortal,
        safeAreaInsetBottom,
        safeAreaBottom,
        cancelButtonText,
        title,
        confirmButtonText,
        confirm,
        busy,
        props,
        view,
        viewClassName,
        draft,
        disabled,
        setDraft,
      }) => (
        <Popup
          show={show}
          onClose={cancel}
          closeOnClickModal={closeOnClickModal}
          backdropBlur={backdropBlur}
          position="bottom"
          zIndex={zIndex}
          rootPortal={rootPortal}
          safeAreaInsetBottom={safeAreaInsetBottom}
          safeAreaBottom={safeAreaBottom}
          round
          className="ui-picker"
        >
          <PickerToolbar className="ui-picker-toolbar">
            <PickerCancel className="ui-picker-cancel" bindtap={cancel}>
              {cancelButtonText}
            </PickerCancel>
            <PickerTitle className="ui-picker-title">
              {typeof title === 'string' ? <text>{title}</text> : title}
            </PickerTitle>
            <PickerConfirm
              className="ui-picker-confirm"
              accessibility-element
              accessibility-label={confirmButtonText}
              bindtap={() => void confirm()}
            >
              {busy ? <Loading size={16} /> : <text>{confirmButtonText}</text>}
            </PickerConfirm>
          </PickerToolbar>
          <PickerView
            {...props}
            ref={view}
            className={[props.className, viewClassName].filter(Boolean).join(' ')}
            value={draft}
            disabled={disabled || busy}
            onChange={(event) => {
              'background only';
              setDraft(event.value);
            }}
          />
        </Popup>
      )}
    />
  );
});
