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
import type { CSSProperties } from '@lynx-js/types';
import { ActionSheet } from './ActionSheet.js';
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
export type CascaderProps = HapticFeedbackProps & CascaderFields & {
  value?: CascaderValue;
  options?: readonly CascaderInput[];
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  title?: string;
  placeholder?: string;
  checkStrictly?: boolean;
  confirmText?: string;
  lazyLoad?: CascaderLazyLoad;
  beforeConfirm?: (value: CascaderScalar, options: CascaderOption[]) => boolean | Promise<boolean>;
  onChange?: (event: CascaderSelection) => void;
  onConfirm?: (event: CascaderSelection) => void;
  onClose?: () => void;
  onCancel?: () => void;
  onOpen?: () => void;
  onLoadError?: (error: unknown) => void;
  disabled?: boolean;
  loading?: boolean;
  loadingColor?: string;
  lineTheme?: TabsLineTheme;
  lineWidth?: number | string;
  lineHeight?: number | string;
  closeOnClickModal?: boolean;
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
      }) => (
        <ActionSheet
          show={show}
          onClose={cancel}
          title={title || localeText('common.select')}
          titleClassName={`ui-cascader-header ${checkStrictly ? 'ui-cascader-header-confirm' : ''}`}
          className={`ui-cascader ${className}`}
          style={style}
          closeOnClickModal={closeOnClickModal}
          rootPortal={rootPortal}
          safeAreaInsetBottom={safeAreaInsetBottom}
          safeAreaBottom={safeAreaBottom}
          zIndex={zIndex}
          renderClose={
            checkStrictly
              ? () => (
                  <CascaderConfirm
                    className={`ui-cascader-confirm ${!path.length || disabled ? 'ui-cascader-confirm-disabled' : ''}`}
                    catchtap={() => {
                      'background only';
                      void confirm();
                    }}
                    accessibility-element
                    accessibility-traits="button"
                    accessibility-label={confirmText}
                  >
                    {busy ? <Loading size={20} /> : <text>{confirmText}</text>}
                  </CascaderConfirm>
                )
              : undefined
          }
        >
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
                    className={`ui-cascader-scroll ${loading || fetching ? 'ui-cascader-is-loading' : ''}`}
                    scroll-orientation="vertical"
                    scroll-bar-enable={false}
                    enable-scroll={!loading && !fetching}
                  >
                    {items.map((option) => (
                      <CascaderOptionPart
                        key={`${typeof option.value}:${option.value}`}
                        className={`ui-cascader-option ${path[index]?.value === option.value ? 'ui-cascader-option-active' : ''} ${option.disabled ? 'ui-cascader-option-disabled' : ''}`}
                        bindtap={() => {
                          'background only';
                          void choose(option, index);
                        }}
                        accessibility-element
                        accessibility-traits="button"
                        accessibility-label={`${option.text}${option.disabled ? localeText('common.disabled') : ''}`}
                      >
                        <CascaderOptionContent className="ui-cascader-option-content">
                          <CascaderOptionLabel className="ui-cascader-option-label">
                            {option.text}
                          </CascaderOptionLabel>
                          {option.tip ? (
                            <CascaderTip className="ui-cascader-tip">{option.tip}</CascaderTip>
                          ) : null}
                        </CascaderOptionContent>
                        {path[index]?.value === option.value ? (
                          <Icon name="check" size={20} color="var(--cso-ui-primary)" />
                        ) : null}
                      </CascaderOptionPart>
                    ))}
                  </CascaderScroll>
                ),
              }))}
            />
            {loading || fetching ? (
              <CascaderLoading className="ui-cascader-loading">
                <Loading size={48} color={loadingColor} />
              </CascaderLoading>
            ) : null}
          </CascaderContent>
        </ActionSheet>
      )}
    />
  );
});
