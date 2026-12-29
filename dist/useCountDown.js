import { useCallback, useEffect, useRef, useState } from "@lynx-js/react";
import { countDownTime, parseCountDown } from "./countDownModel.js";
import { scheduleCountDownFrame } from "./countDownScheduler.js";
/** Deadline based: slow/background timers do not extend the requested duration. */
export function useCountDown(options = {}) {
    const settings = useRef(options);
    settings.current = options;
    const [current, setCurrent] = useState(() => parseCountDown(options.time ?? 0)), remaining = useRef(current.total), deadline = useRef(0), running = useRef(false), finished = useRef(false), generation = useRef(0), timer = useRef(), cancelFrame = useRef(), mounted = useRef(true);
    const publish = (value) => {
        "background only";
        const next = countDownTime(value);
        if (next === remaining.current)
            return;
        remaining.current = next;
        const data = parseCountDown(next);
        setCurrent(data);
        settings.current.onChange?.(data);
    };
    const tick = (ticket) => {
        "background only";
        if (!mounted.current || ticket !== generation.current || !running.current)
            return;
        const value = Math.max(0, deadline.current - Date.now());
        publish(value);
        if (ticket !== generation.current || !running.current || !mounted.current)
            return;
        if (value <= 0) {
            running.current = false;
            finished.current = true;
            settings.current.onFinish?.();
            return;
        }
        return settings.current.millisecond
            ? Math.min(value, 16)
            : Math.min(value, value % 1000 || 1000);
    };
    const start = useCallback(() => {
        "background only";
        if (!mounted.current || running.current || finished.current)
            return;
        if (remaining.current <= 0) {
            finished.current = true;
            settings.current.onFinish?.();
            return;
        }
        running.current = true;
        deadline.current = Date.now() + remaining.current;
        const ticket = ++generation.current;
        const delay = tick(ticket);
        if (delay === undefined)
            return;
        if (settings.current.millisecond) {
            cancelFrame.current = scheduleCountDownFrame(() => tick(ticket), delay);
        }
        else {
            const advance = () => {
                "background only";
                const next = tick(ticket);
                if (next !== undefined)
                    timer.current = setTimeout(advance, Math.max(1, next));
            };
            timer.current = setTimeout(advance, Math.max(1, delay));
        }
    }, []);
    const pause = useCallback(() => {
        "background only";
        if (!running.current)
            return;
        running.current = false;
        generation.current++;
        clearTimeout(timer.current);
        cancelFrame.current?.();
        cancelFrame.current = undefined;
        const value = Math.max(0, deadline.current - Date.now());
        publish(value);
        if (!value && !finished.current) {
            finished.current = true;
            settings.current.onFinish?.();
        }
    }, []);
    const reset = useCallback((time) => {
        "background only";
        generation.current++;
        clearTimeout(timer.current);
        cancelFrame.current?.();
        cancelFrame.current = undefined;
        running.current = false;
        finished.current = false;
        publish(time ?? settings.current.time ?? 0);
    }, []);
    useEffect(() => () => {
        mounted.current = false;
        generation.current++;
        running.current = false;
        clearTimeout(timer.current);
        cancelFrame.current?.();
    }, []);
    return { current, start, pause, reset };
}
