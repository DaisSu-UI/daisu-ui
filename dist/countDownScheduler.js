const frames = new Set();
let timer;
let due = 0;
let flushing = false;
function schedule(delay) {
    "background only";
    const next = Date.now() + Math.max(1, delay);
    if (timer !== undefined && due <= next)
        return;
    clearTimeout(timer);
    due = next;
    timer = setTimeout(flush, Math.max(1, next - Date.now()));
}
function flush() {
    "background only";
    timer = undefined;
    flushing = true;
    let delay = 16;
    try {
        for (const frame of [...frames]) {
            if (!frames.has(frame))
                continue;
            const next = frame();
            if (next === undefined)
                frames.delete(frame);
            else
                delay = Math.min(delay, next);
        }
    }
    finally {
        flushing = false;
        if (frames.size)
            schedule(delay);
    }
}
export function scheduleCountDownFrame(frame, delay) {
    "background only";
    frames.add(frame);
    if (!flushing)
        schedule(delay);
    return () => {
        "background only";
        frames.delete(frame);
        if (!frames.size) {
            clearTimeout(timer);
            timer = undefined;
        }
    };
}
