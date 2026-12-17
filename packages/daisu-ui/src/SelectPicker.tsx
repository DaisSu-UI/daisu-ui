import type { HapticFeedbackProps } from './haptics.js';
import {
  SelectPickerLabel,
  SelectPickerTextActive,
  SelectPickerContent,
  SelectPickerScroll,
  PickerEmpty,
  SelectPickerLoading,
  SelectPickerFooter,
  SelectPickerFooterLine,
} from './primitives/SelectPicker.js';
import { SelectPickerRoot } from './primitives/SelectPicker.js';
import type { SelectPickerRootState } from './primitives/SelectPicker.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { ActionSheet } from './ActionSheet.js';
import { Radio, RadioGroup } from './Radio.js';
import { Checkbox, CheckboxGroup } from './Checkbox.js';
import { Search } from './Search.js';
import { Button } from './Button.js';
import { Loading } from './Loading.js';

import type { ChoiceValue } from './choice.js';
export type SelectPickerOption = { value: ChoiceValue; label: string; disabled?: boolean };
export type SelectPickerValue = ChoiceValue | readonly ChoiceValue[];
export type SelectPickerProps = HapticFeedbackProps & {
  value?: SelectPickerValue;
  onChange?: (event: { value: ChoiceValue | ChoiceValue[] }) => void;
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  columns: readonly (SelectPickerOption | Readonly<Record<string, unknown>>)[];
  type?: 'checkbox' | 'radio';
  title?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  loading?: boolean;
  filterable?: boolean;
  filterPlaceholder?: string;
  confirmButtonText?: string;
  showConfirm?: boolean;
  valueKey?: string;
  labelKey?: string;
  checkedColor?: string;
  selectSize?: 'large';
  loadingColor?: string;
  beforeConfirm?: (value: ChoiceValue | ChoiceValue[]) => boolean | Promise<boolean>;
  onConfirm?: (event: {
    value: ChoiceValue | ChoiceValue[];
    selectedItems: SelectPickerOption[];
  }) => void;
  onCancel?: () => void;
  onClose?: () => void;
  onOpen?: () => void;
  closeOnClickModal?: boolean;
  /** 蒙层后方的模糊半径（px），默认 0。 */
  backdropBlur?: number;
  scrollIntoView?: boolean;
  rootPortal?: boolean;
  zIndex?: number;
  safeAreaInsetBottom?: boolean;
  safeAreaBottom?: number;
  className?: string;
  style?: CSSProperties;
  contentClassName?: string;
};
export type SelectPickerRef = { open: () => void; close: () => void };
export const SelectPicker = forwardRef<SelectPickerRef, SelectPickerProps>(
  function SelectPicker(props, ref) {
    return (
      <SelectPickerRoot
        {...props}
        ref={ref}
        render={(state) => <SelectPickerVisual {...state} backdropBlur={props.backdropBlur} />}
      />
    );
  },
);
function SelectPickerVisual({
  query,
  show,
  cancel,
  reveal,
  title,
  closeOnClickModal,
  rootPortal,
  zIndex,
  safeAreaInsetBottom,
  safeAreaBottom,
  className,
  style,
  filterable,
  setQuery,
  offset,
  scroll,
  filterPlaceholder,
  loading,
  busy,
  contentClassName,
  type,
  draft,
  min,
  max,
  disabled,
  update,
  selectSize,
  checkedColor,
  items,
  localeText,
  loadingColor,
  showConfirm,
  confirmButtonText,
  confirm,
  backdropBlur,
}: SelectPickerRootState & Pick<SelectPickerProps, 'backdropBlur'>) {
  const label = (item: SelectPickerOption) => {
    const index = item.label.toLowerCase().indexOf(query.toLowerCase());
    return query && index >= 0 ? (
      <SelectPickerLabel className="ui-select-picker-label" text-maxline="1">
        {item.label.slice(0, index)}
        <SelectPickerTextActive className="ui-select-picker-text-active">
          {item.label.slice(index, index + query.length)}
        </SelectPickerTextActive>
        {item.label.slice(index + query.length)}
      </SelectPickerLabel>
    ) : (
      item.label
    );
  };
  return (
    <ActionSheet
      show={show}
      onClose={cancel}
      onAfterEnter={reveal}
      title={title}
      titleClassName="ui-select-picker-header"
      closeOnClickModal={closeOnClickModal}
      backdropBlur={backdropBlur}
      rootPortal={rootPortal}
      zIndex={zIndex}
      safeAreaInsetBottom={safeAreaInsetBottom}
      safeAreaBottom={safeAreaBottom}
      className={`ui-select-picker ${className}`}
      style={style}
    >
      {filterable ? (
        <Search
          value={query}
          onChange={({ value }) => {
            'background only';
            setQuery(value);
            offset.current = 0;
            scroll.current
              ?.invoke({ method: 'scrollTo', params: { offset: 0, smooth: false } })
              .exec();
          }}
          placeholder={filterPlaceholder}
          hideCancel
          placeholderLeft
          disabled={loading || busy}
        />
      ) : null}
      <SelectPickerContent className="ui-select-picker-content">
        <SelectPickerScroll
          style={{ zIndex: 0 }}
          ref={scroll}
          className={`ui-select-picker-scroll ${loading ? 'ui-select-picker-is-loading' : ''} ${contentClassName}`}
          scroll-orientation="vertical"
          enable-scroll={!loading}
          scroll-bar-enable={false}
          bindscroll={(event) => {
            'background only';
            offset.current = event.detail.scrollTop;
          }}
        >
          {type === 'checkbox' ? (
            <CheckboxGroup
              enableHapticFeedback={false}
              value={Array.isArray(draft) ? draft : []}
              min={min}
              max={max}
              disabled={disabled || busy}
              readonly={loading}
              onChange={({ value }) => update(value)}
              placement="right"
              type="square"
              size={selectSize}
              checkedColor={checkedColor}
            >
              {items.map((item) => (
                <Checkbox
                  key={`${typeof item.value}:${item.value}`}
                  name={item.value}
                  disabled={item.disabled}
                  className="ui-select-picker-option"
                  labelClassName="ui-select-picker-choice-label"
                >
                  {label(item)}
                </Checkbox>
              ))}
            </CheckboxGroup>
          ) : (
            <RadioGroup<ChoiceValue>
              enableHapticFeedback={false}
              value={Array.isArray(draft) ? null : draft}
              disabled={disabled || busy}
              readonly={loading}
              placement="right"
              size={selectSize}
              checkedColor={checkedColor}
              onChange={(value) => {
                'background only';
                if (value !== null) update(value);
              }}
            >
              {items.map((item) => (
                <Radio
                  key={`${typeof item.value}:${item.value}`}
                  value={item.value}
                  disabled={item.disabled}
                  className="ui-select-picker-option"
                  labelClassName="ui-select-picker-choice-label"
                >
                  {label(item)}
                </Radio>
              ))}
            </RadioGroup>
          )}
          {!items.length ? (
            <PickerEmpty className="ui-picker-empty">{localeText('common.empty')}</PickerEmpty>
          ) : null}
        </SelectPickerScroll>
        {loading ? (
          <SelectPickerLoading className="ui-select-picker-loading">
            <Loading size={48} color={loadingColor} />
          </SelectPickerLoading>
        ) : null}
      </SelectPickerContent>
      {type === 'checkbox' || showConfirm ? (
        <SelectPickerFooter className="ui-select-picker-footer">
          <SelectPickerFooterLine className="ui-select-picker-footer-line" />
          <Button
            block
            size="large"
            label={confirmButtonText}
            loading={busy}
            disabled={disabled || loading || busy}
            onTap={() => void confirm()}
          />
        </SelectPickerFooter>
      ) : null}
    </ActionSheet>
  );
}
