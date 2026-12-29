import { runOnMainThread, useEffect, useMainThreadRef } from '@lynx-js/react';
import { animateStyles } from './animateStyles.js';
import { useConfigProvider } from '../configContext.js';
/** Full Motion press feedback. Business events remain on the background thread. */
export function usePressMotion(enabled = true) {
    const { motion } = useConfigProvider();
    const active = enabled && motion.enabled;
    const reduced = motion.reducedMotion;
    const element = useMainThreadRef(null);
    // Motion controls contain cycles. Keep them in a main-thread closure rather
    // than in ref data traversed by the H5 snapshot attribute comparator.
    const stopAnimation = useMainThreadRef(null);
    const snapshot = useMainThreadRef({ scale: 1, opacity: 1 });
    const pressed = useMainThreadRef(false);
    function start() {
        'main thread';
        if (!active || pressed.current || !element.current)
            return;
        pressed.current = true;
        stopAnimation.current?.();
        const animation = animateStyles(element.current, reduced ? { opacity: 0.8 } : { scale: 0.96 }, reduced ? { duration: 0.1, ease: 'easeOut' } : { type: 'spring', stiffness: 600, damping: 35 }, snapshot.current);
        stopAnimation.current = () => animation.stop();
    }
    function end() {
        'main thread';
        if (!pressed.current || !element.current)
            return;
        pressed.current = false;
        stopAnimation.current?.();
        stopAnimation.current = null;
        if (active) {
            const animation = animateStyles(element.current, reduced ? { opacity: 1 } : { scale: 1 }, reduced ? { duration: 0.1, ease: 'easeOut' } : { type: 'spring', stiffness: 420, damping: 25 }, snapshot.current);
            stopAnimation.current = () => animation.stop();
        }
        if (!active)
            element.current.setStyleProperties({ transform: 'none', opacity: '' });
    }
    useEffect(() => {
        if (!active)
            runOnMainThread(() => {
                'main thread';
                if (!pressed.current && !stopAnimation.current)
                    return;
                pressed.current = false;
                snapshot.current = { scale: 1, opacity: 1 };
                stopAnimation.current?.();
                stopAnimation.current = null;
                element.current?.setStyleProperties({ transform: 'none', opacity: '' });
            })();
        return () => {
            runOnMainThread(() => {
                'main thread';
                if (!pressed.current && !stopAnimation.current)
                    return;
                stopAnimation.current?.();
                stopAnimation.current = null;
                pressed.current = false;
                snapshot.current = { scale: 1, opacity: 1 };
                element.current?.setStyleProperties({ transform: 'none', opacity: '' });
            })();
        };
    }, [active, reduced]);
    return {
        'main-thread:ref': element,
        'main-thread:bindtouchstart': start,
        'main-thread:bindtouchend': end,
        'main-thread:bindtouchcancel': end,
        'main-thread:bindtouchmove': end,
    };
}
