import type { HapticFeedbackProps } from './haptics.js';
import {
  CascaderConfirm,
  CascaderContent,
  CascaderScroll,
  CascaderOptionPart,
  CascaderOptionContent,
  CascaderOptionLabel,
  CascaderTip,
  CascaderLoading,
} from './primitives/Cascader.js';
import { CascaderRoot } from './primitives/Cascader.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { ActionSheet } from './ActionSheet.js';
import { Button } from './Button.js';
import { Checkbox } from './Checkbox.js';
import { Tag } from './Tag.js';
import { Tabs } from './Tabs.js';
import type { TabsLineTheme } from './Tabs.js';
import { Icon } from './Icon.js';
import { Loading } from './Loading.js';

import type {
  CascaderFields,
  CascaderInput,
  CascaderOption,
  CascaderScalar,
  CascaderValue,
} from './cascaderModel.js';
export type { CascaderOption, CascaderValue } from './cascaderModel.js';
export type CascaderSelection = { value: CascaderValue; selectedOptions: CascaderOption[] };
export type CascaderLazyLoad = (
  option: CascaderOption | null,
  tabIndex: number,
  resolve: (options: readonly CascaderInput[]) => void,
) => void | Promise<void>;
export type CascaderRef = { open: () => void; close: () => void };
export type CascaderSheet = {
  show: boolean;
  title: string;
  onClose: () => void;
  onAfterLeave?: () => void;
  closeOnClickModal: boolean;
  backdropBlur?: number;
  children: ReactNode;
};
export type CascaderProps = HapticFeedbackProps & CascaderFields & {
  value?: CascaderValue;
  options?: readonly CascaderInput[];
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  title?: string;
  placeholder?: string;
  checkStrictly?: boolean;
  multiple?: boolean;
  selectedPaths?: readonly (readonly CascaderOption[])[];
  onConfirmMultiple?: (paths: readonly (readonly CascaderOption[])[]) => void;
  confirmText?: string;
  lazyLoad?: CascaderLazyLoad;
  beforeConfirm?: (value: CascaderScalar, options: CascaderOption[]) => boolean | Promise<boolean>;
  onChange?: (event: CascaderSelection) => void;
  onConfirm?: (event: CascaderSelection) => void;
  onClose?: () => void;
  onAfterLeave?: () => void;
  onCancel?: () => void;
  onOpen?: () => void;
  onLoadError?: (error: unknown) => void;
  disabled?: boolean;
  loading?: boolean;
  loadingColor?: string;
  lineTheme?: TabsLineTheme;
  lineWidth?: number | string;
  lineHeight?: number | string;
  listClassName?: string;
  optionDivider?: boolean;
  renderSheet?: (sheet: CascaderSheet) => ReactNode;
  closeOnClickModal?: boolean;
  /** 蒙层后方的模糊半径（px），默认 0。 */
  backdropBlur?: number;
  rootPortal?: boolean;
  safeAreaInsetBottom?: boolean;
  safeAreaBottom?: number;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
};

export const Cascader = forwardRef<CascaderRef, CascaderProps>(function Cascader(props, ref) {
  return (
    <CascaderRoot
      {...props}
      ref={ref}
      render={({
        show,
        cancel,
        title,
        localeText,
        checkStrictly,
        multiple,
        draftPaths,
        canExpand,
        isChecked,
        canCheck,
        toggle,
        remove,
        confirmMultiple,
        failed,
        retry,
        className,
        style,
        closeOnClickModal,
        rootPortal,
        safeAreaInsetBottom,
        safeAreaBottom,
        zIndex,
        path,
        disabled,
        confirm,
        confirmText,
        busy,
        tab,
        fetching,
        setTab,
        lineTheme,
        lineWidth,
        lineHeight,
        levels,
        placeholder,
        loading,
        choose,
        loadingColor,
      }) => {
        const panelTitle = title || localeText('common.select');
        const children = <view className={`ui-cascader-panel${multiple ? ' ui-cascader-panel-multiple' : ''}`}>
          <CascaderContent className="ui-cascader-content">
            <Tabs
              value={tab}
              onChange={(value) => {
                'background only';
                if (!busy && !fetching) setTab(Number(value));
              }}
              slidable="always"
              animated
              lineTheme={lineTheme}
              lineWidth={lineWidth}
              lineHeight={lineHeight}
              items={levels.map((items, index) => ({
                title: path[index]?.text ?? placeholder,
                name: index,
                children: (
                  <CascaderScroll
                    style={{ zIndex: 0 }}
                    className={`ui-cascader-scroll ${props.listClassName ?? ''} ${loading || fetching ? 'ui-cascader-is-loading' : ''}`}
                    scroll-orientation="vertical"
                    scroll-bar-enable={false}
                    enable-scroll={!loading && !fetching}
                  >
                    {items.map((option, optionIndex) => {
                      const active = path[index]?.value === option.value;
                      const checked = multiple && isChecked(option, index);
                      const label = `${option.text}${option.disabled ? localeText('common.disabled') : ''}`;
                      const content = <>
                        <CascaderOptionLabel className="ui-cascader-option-label">{option.text}</CascaderOptionLabel>
                        {option.tip ? <CascaderTip className="ui-cascader-tip">{option.tip}</CascaderTip> : null}
                      </>;
                      const tap = () => {
                        'background only';
                        void choose(option, index);
                      };
                      return <CascaderOptionPart
                        key={`${typeof option.value}:${option.value}`}
                        className={`ui-cascader-option ${multiple ? 'ui-cascader-option-multiple' : ''} ${active || checked ? 'ui-cascader-option-active' : ''} ${option.disabled ? 'ui-cascader-option-disabled' : ''}`}
                        bindtap={multiple ? undefined : tap}
                        accessibility-element={!multiple}
                        accessibility-traits={multiple ? undefined : 'button'}
                        accessibility-label={multiple ? undefined : label}
                      >
                        {multiple && canCheck(option) ? (
                          <Checkbox className="ui-cascader-checkbox" labelClassName="ui-cascader-checkbox-label"
                            value={checked} disabled={option.disabled || disabled || loading || fetching}
                            enableHapticFeedback={false}
                            onChange={() => { 'background only'; toggle(option, index); }}
                          >{option.text}</Checkbox>
                        ) : null}
                        <CascaderOptionContent className="ui-cascader-option-content"
                          bindtap={multiple ? tap : undefined} accessibility-element={multiple}
                          accessibility-traits={multiple ? 'button' : undefined}
                          accessibility-label={multiple ? label : undefined}
                        >
                          {multiple ? <view className="ui-cascader-option-text">{content}</view> : content}
                          {multiple && canExpand(option) ? (
                            <view className="ui-cascader-option-trailing">
                              <Icon className="ui-cascader-option-arrow" name="right" size={18} color="var(--cso-ui-cascader-arrow-color, var(--cso-ui-icon-tertiary))" />
                            </view>
                          ) : null}
                        </CascaderOptionContent>
                        {!multiple && active ? (
                          <Icon name="check" size={20} color="var(--cso-ui-primary)" />
                        ) : null}
                        {props.optionDivider && optionIndex < items.length - 1 ? (
                          <view className="ui-cascader-divider" user-interaction-enabled={false} native-interaction-enabled={false} />
                        ) : null}
                      </CascaderOptionPart>;
                    })}
                    {multiple && !items.length && !loading && !fetching && !failed ? (
                      <CascaderOptionLabel className="ui-cascader-message">{localeText('common.empty')}</CascaderOptionLabel>
                    ) : null}
                  </CascaderScroll>
                ),
              }))}
            />
            {loading || fetching ? (
              <CascaderLoading className="ui-cascader-loading">
                <Loading size={48} color={loadingColor} />
              </CascaderLoading>
            ) : multiple && failed ? (
              <CascaderLoading className="ui-cascader-loading">
                <Button variant="text" label={`${localeText('loadmore.failed')} · ${localeText('common.retry')}`} onTap={retry} />
              </CascaderLoading>
            ) : null}
          </CascaderContent>
          {multiple ? <view className="ui-cascader-footer">
            {draftPaths.length ? <view className="ui-cascader-summary">
              <CascaderScroll className="ui-cascader-chips" style={{ zIndex: 0 }} scroll-orientation="horizontal" scroll-bar-enable={false}>
                {draftPaths.map(entry => (
                  <Tag key={JSON.stringify(entry.map(option => option.value))} variant="light" round
                    className="ui-cascader-chip" label={entry.map(option => option.text).join('/')}
                    closable={!disabled} onClose={() => { 'background only'; remove(entry); }}
                  />
                ))}
              </CascaderScroll>
            </view> : null}
            <Button block label={confirmText} disabled={disabled || loading || fetching} onTap={confirmMultiple} />
          </view> : props.renderSheet && checkStrictly ? (
            <view className="ui-cascader-footer">
              <Button block label={confirmText} loading={busy} disabled={!path.length || disabled || loading || fetching}
                onTap={() => { 'background only'; void confirm(); }} />
            </view>
          ) : null}
        </view>;
        if (props.renderSheet) {
          return props.renderSheet({
            show, title: panelTitle, onClose: cancel, onAfterLeave: props.onAfterLeave, closeOnClickModal, backdropBlur: props.backdropBlur, children,
          });
        }
        return (
          <ActionSheet
            show={show}
            onClose={cancel}
            onAfterLeave={props.onAfterLeave}
            title={panelTitle}
            titleClassName={`ui-cascader-header ${checkStrictly && !multiple ? 'ui-cascader-header-confirm' : ''}`}
            className={`ui-cascader ${className}`}
            style={style}
            closeOnClickModal={closeOnClickModal}
            backdropBlur={props.backdropBlur}
            rootPortal={rootPortal}
            safeAreaInsetBottom={safeAreaInsetBottom}
            safeAreaBottom={safeAreaBottom}
            zIndex={zIndex}
            renderClose={checkStrictly && !multiple ? () => (
              <CascaderConfirm
                className={`ui-cascader-confirm ${!path.length || disabled ? 'ui-cascader-confirm-disabled' : ''}`}
                catchtap={() => { 'background only'; void confirm(); }}
                accessibility-element
                accessibility-traits="button"
                accessibility-label={confirmText}
              >
                {busy ? <Loading size={20} /> : <text>{confirmText}</text>}
              </CascaderConfirm>
            ) : undefined}
          >
            {children}
          </ActionSheet>
        );
      }}
    />
  );
});
