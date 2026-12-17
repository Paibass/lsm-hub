export const TIMER_COUNT = 10;
export const freshTimer = () => ({ began: null, lap: null, ended: null });
export const freshTimers = () => ({ items: Array.from({ length: TIMER_COUNT }, freshTimer) });
export const elapsed = (timer, now = Date.now()) => timer.began === null ? 0 : Math.max(0, (timer.ended ?? now) - timer.began);
export const running = timer => timer.began !== null && timer.ended === null;
export const complete = timer => timer.ended !== null;

// Una vuelta congela solo el valor parcial; no modifica el inicio real.
export function act(timer, action, now = Date.now()) {
    if (action === 'reset') {
        Object.assign(timer, freshTimer());
        return true;
    }
    if (complete(timer)) return false;
    if (action === 'start') {
        if (timer.began === null) timer.began = now;
        else if (timer.lap === null) timer.lap = elapsed(timer, now);
        else return false;
    } else if (action === 'end') {
        if (timer.began === null) return false;
        timer.ended = now;
    } else return false;
    return true;
}
