import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type {
  CSSProperties,
  TextProps,
  ViewProps,
  SVGProps,
  ImageProps,
  NodesRef,
} from '@lynx-js/types';
import type {
  ScrollViewProps,
  InputProps,
  TextAreaProps,
  ListProps,
  ListItemProps,
} from '@lynx-js/types';
import { usePartClass } from './state.js';
import type { PartState } from './state.js';

export type PartStyle = CSSProperties & { [key: `--${string}`]: string | number | undefined };
export type ViewPartProps = Omit<ViewProps, 'children' | 'style'> & {
  children?: ReactNode;
  style?: PartStyle;
  state?: PartState;
};
export type TextPartProps = Omit<TextProps, 'children' | 'style'> & {
  children?: ReactNode;
  style?: PartStyle;
  state?: PartState;
};
export type SvgPartProps = Omit<SVGProps, 'style'> & { style?: PartStyle; state?: PartState };
export type ImagePartProps = Omit<ImageProps, 'style'> & { style?: PartStyle; state?: PartState };
export type ScrollPartProps = Omit<ScrollViewProps, 'children' | 'style'> & {
  children?: ReactNode;
  style?: PartStyle;
  state?: PartState;
};
export type InputPartProps = Omit<InputProps, 'style'> & {
  /** Web input mount value; native hosts use default-value. */
  value?: string;
  style?: PartStyle;
  state?: PartState;
};
export type TextareaPartProps = Omit<TextAreaProps, 'style'> & {
  /** Web textarea mount value; native hosts use default-value. */
  value?: string;
  style?: PartStyle;
  state?: PartState;
};
export type ListPartProps = Omit<ListProps, 'children' | 'style'> & {
  children?: ReactNode;
  style?: PartStyle;
  state?: PartState;
};
export type ListItemPartProps = Omit<ListItemProps, 'children' | 'style'> & {
  children?: ReactNode;
  style?: PartStyle;
  state?: PartState;
};

/** Structural parts add no class, dimensions, colors or animation. */
export function createViewPart(name: string) {
  const Part = forwardRef<NodesRef, ViewPartProps>(function Part(
    { children, className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return (
      <view {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </view>
    );
  });
  return Object.assign(Part, { displayName: name });
}
export function createTextPart(name: string) {
  const Part = forwardRef<NodesRef, TextPartProps>(function Part(
    { children, className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return (
      <text {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </text>
    );
  });
  return Object.assign(Part, { displayName: name });
}
export function createSvgPart(name: string) {
  const Part = forwardRef<NodesRef, SvgPartProps>(function Part(
    { className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return <svg {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef} />;
  });
  return Object.assign(Part, { displayName: name });
}
export function createImagePart(name: string) {
  const Part = forwardRef<NodesRef, ImagePartProps>(function Part(
    { className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return <image {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef} />;
  });
  return Object.assign(Part, { displayName: name });
}
export function createScrollPart(name: string) {
  const Part = forwardRef<NodesRef, ScrollPartProps>(function Part(
    { children, className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return (
      <scroll-view {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </scroll-view>
    );
  });
  return Object.assign(Part, { displayName: name });
}
export function createInputPart(name: string) {
  const Part = forwardRef<NodesRef, InputPartProps>(function Part(
    { className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return <input {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef} />;
  });
  return Object.assign(Part, { displayName: name });
}
export function createTextareaPart(name: string) {
  const Part = forwardRef<NodesRef, TextareaPartProps>(function Part(
    { className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return <textarea {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef} />;
  });
  return Object.assign(Part, { displayName: name });
}
export function createListPart(name: string) {
  const Part = forwardRef<NodesRef, ListPartProps>(function Part(
    { children, className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return (
      <list {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </list>
    );
  });
  return Object.assign(Part, { displayName: name });
}
export function createListItemPart(name: string) {
  const Part = forwardRef<NodesRef, ListItemPartProps>(function Part(
    { children, className, state, 'main-thread:ref': mainThreadRef, ...props },
    ref,
  ) {
    return (
      <list-item {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </list-item>
    );
  });
  return Object.assign(Part, { displayName: name });
}
