import {
  TourViewport,
  TourBlocker,
  TourHighlight,
  TourPopover,
  TourInfo,
  TourButtons,
} from './primitives/Tour.js';
import { TourRoot, positive } from './primitives/Tour.js';
import type { TourRootState } from './primitives/Tour.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Button } from './Button.js';
import { RootPortal } from './RootPortal.js';
import { Transition } from './Transition.js';

import type { BubbleRect } from './bubblePosition.js';

export type TourStep = {
  element: string;
  content: string;
  padding?: number;
  offset?: number;
  placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
};
export type TourStepEvent = {
  prevCurrent: number;
  current: number;
  total: number;
  isElementInTop: boolean;
};
export type TourEndEvent = { current: number; total: number };
export type TourRenderState = {
  current: number;
  total: number;
  step: TourStep;
  elementInfo: BubbleRect;
  prev: () => void;
  next: () => void;
  skip: () => void;
  finish: () => void;
};
export type TourRef = {
  handlePrev: () => void;
  handleNext: () => void;
  handleSkip: () => void;
  handleFinish: () => void;
  updatePosition: () => void;
};
export type TourProps = {
  show?: boolean;
  onShowChange?: (show: boolean) => void;
  steps: readonly TourStep[];
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (current: number) => void;
  onChange?: (event: { current: number }) => void;
  mask?: boolean;
  maskColor?: string;
  offset?: number;
  duration?: number;
  borderRadius?: number;
  padding?: number;
  prevText?: string;
  nextText?: string;
  skipText?: string;
  finishText?: string;
  highlightStyle?: CSSProperties;
  clickMaskNext?: boolean;
  zIndex?: number;
  showTourButtons?: boolean;
  rootPortal?: boolean;
  missingStrategy?: 'skip' | 'stop' | 'hide';
  /** Await host/scroll-view positioning before native target measurement. */
  scrollToTarget?: (step: TourStep, index: number) => void | Promise<void>;
  /** Optional scoped native measurement, e.g. a NodesRef from the caller. */
  getTargetRect?: (step: TourStep, index: number) => BubbleRect | null | Promise<BubbleRect | null>;
  onPrev?: (event: TourStepEvent) => void;
  onNext?: (event: TourStepEvent) => void;
  onFinish?: (event: TourEndEvent) => void;
  onSkip?: (event: TourEndEvent) => void;
  onError?: (event: { message: string; element: string }) => void;
  renderContent?: (state: TourRenderState) => ReactNode;
  renderHighlight?: (state: TourRenderState) => ReactNode;
  renderPrev?: (state: TourRenderState) => ReactNode;
  renderNext?: (state: TourRenderState) => ReactNode;
  renderSkip?: (state: TourRenderState) => ReactNode;
  renderFinish?: (state: TourRenderState) => ReactNode;
  className?: string;
  style?: CSSProperties;
};

export const Tour = forwardRef<TourRef, TourProps>(function Tour(props, ref) {
  return <TourRoot {...props} ref={ref} render={(state) => <TourVisual {...state} />} />;
});
function TourVisual({
  viewport,
  show,
  updatePosition,
  ready,
  duration,
  className,
  zIndex,
  style,
  clickMaskNext,
  navigate,
  hole,
  borderRadius,
  mask,
  bounds,
  maskColor,
  highlightStyle,
  renderHighlight,
  state,
  position,
  actionsWidth,
  setPanelSize,
  renderContent,
  step,
  showTourButtons,
  setActionsWidth,
  selected,
  renderPrev,
  prevText,
  renderSkip,
  skipText,
  steps,
  renderFinish,
  finishText,
  renderNext,
  nextText,
  rootPortal,
}: TourRootState) {
  const layer = (
    <>
      <TourViewport
        ref={viewport}
        className="ui-tour-viewport"
        flatten={false}
        user-interaction-enabled={false} native-interaction-enabled={false}
        bindlayoutchange={() => {
          'background only';
          if (show) updatePosition();
        }}
      />
      <Transition
        show={ready}
        lazyRender
        destroy={false}
        duration={positive(duration)}
        name="fade"
        className={`ui-tour ${className}`}
        style={{ zIndex, ...style }}
        onTap={() => {
          'background only';
          if (clickMaskNext) navigate(1);
        }}
      >
        <TourBlocker
          className="ui-tour-blocker"
          consume-slide-event={[[-180, 180]]}
          catchtouchmove={() => {}}
        />
        <TourHighlight
          className="ui-tour-highlight"
          catchtap={() => {}}
          style={{
            left: `${hole.left}px`,
            top: `${hole.top}px`,
            width: `${hole.width}px`,
            height: `${hole.height}px`,
            borderRadius: `${positive(borderRadius)}px`,
            boxShadow: mask
              ? `0 0 0 ${Math.max(bounds.width, bounds.height) * 2}px ${maskColor}`
              : undefined,
            transitionDuration: `${positive(duration)}ms`,
            ...highlightStyle,
          }}
        >
          {ready && renderHighlight ? renderHighlight(state) : null}
        </TourHighlight>
        <TourPopover
          className="ui-tour-popover"
          flatten={false}
          catchtap={() => {}}
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            width: `${Math.min(Math.max(224, actionsWidth + 24), Math.max(0, bounds.width - 24))}px`,
          }}
          bindlayoutchange={(e) => {
            'background only';
            const { width, height } = e.detail;
            setPanelSize((old) =>
              old.width === width && old.height === height ? old : { width, height },
            );
          }}
        >
          {ready ? (
            <>
              {renderContent ? (
                renderContent(state)
              ) : (
                <TourInfo className="ui-tour-info">{step.content}</TourInfo>
              )}
              {showTourButtons ? (
                <TourButtons
                  className="ui-tour-buttons"
                  bindlayoutchange={(e) => {
                    'background only';
                    setActionsWidth(e.detail.width);
                  }}
                >
                  {selected > 0 ? (
                    renderPrev ? (
                      renderPrev(state)
                    ) : (
                      <Button size="mini" variant="text" label={prevText} onTap={state.prev} />
                    )
                  ) : null}
                  {renderSkip ? (
                    renderSkip(state)
                  ) : (
                    <Button size="mini" variant="text" label={skipText} onTap={state.skip} />
                  )}
                  {selected === steps.length - 1 ? (
                    renderFinish ? (
                      renderFinish(state)
                    ) : (
                      <Button size="mini" label={finishText} onTap={state.finish} />
                    )
                  ) : renderNext ? (
                    renderNext(state)
                  ) : (
                    <Button
                      size="mini"
                      label={`${nextText}(${selected + 1}/${steps.length})`}
                      onTap={state.next}
                    />
                  )}
                </TourButtons>
              ) : null}
            </>
          ) : null}
        </TourPopover>
      </Transition>
    </>
  );
  return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
