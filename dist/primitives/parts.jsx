import { forwardRef } from '@lynx-js/react';
import { usePartClass } from "./state.jsx";
/** Structural parts add no class, dimensions, colors or animation. */
export function createViewPart(name) {
    const Part = forwardRef(function Part({ children, className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return (<view {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </view>);
    });
    return Object.assign(Part, { displayName: name });
}
export function createTextPart(name) {
    const Part = forwardRef(function Part({ children, className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return (<text {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </text>);
    });
    return Object.assign(Part, { displayName: name });
}
export function createSvgPart(name) {
    const Part = forwardRef(function Part({ className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return <svg {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}/>;
    });
    return Object.assign(Part, { displayName: name });
}
export function createImagePart(name) {
    const Part = forwardRef(function Part({ className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return <image {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}/>;
    });
    return Object.assign(Part, { displayName: name });
}
export function createScrollPart(name) {
    const Part = forwardRef(function Part({ children, className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return (<scroll-view {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </scroll-view>);
    });
    return Object.assign(Part, { displayName: name });
}
export function createInputPart(name) {
    const Part = forwardRef(function Part({ className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return <input {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}/>;
    });
    return Object.assign(Part, { displayName: name });
}
export function createTextareaPart(name) {
    const Part = forwardRef(function Part({ className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return <textarea {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}/>;
    });
    return Object.assign(Part, { displayName: name });
}
export function createListPart(name) {
    const Part = forwardRef(function Part({ children, className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return (<list {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </list>);
    });
    return Object.assign(Part, { displayName: name });
}
export function createListItemPart(name) {
    const Part = forwardRef(function Part({ children, className, state, 'main-thread:ref': mainThreadRef, ...props }, ref) {
        return (<list-item {...props} className={usePartClass(className, state)} ref={ref} main-thread:ref={mainThreadRef}>
        {children}
      </list-item>);
    });
    return Object.assign(Part, { displayName: name });
}
