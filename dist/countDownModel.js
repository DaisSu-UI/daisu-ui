export const countDownTime = (time) => Number.isFinite(time) ? Math.max(0, Math.floor(time)) : 0;
export function parseCountDown(time) { const total = countDownTime(time); return { total, days: Math.floor(total / 86400000), hours: Math.floor(total / 3600000) % 24, minutes: Math.floor(total / 60000) % 60, seconds: Math.floor(total / 1000) % 60, milliseconds: total % 1000 }; }
export function formatCountDown(format, data) { let { hours, minutes, seconds, milliseconds } = data; const pad = (n, digits = 2) => String(n).padStart(digits, '0'); if (!format.includes('DD'))
    hours += data.days * 24; if (!format.includes('HH'))
    minutes += hours * 60; if (!format.includes('mm'))
    seconds += minutes * 60; if (!format.includes('ss'))
    milliseconds += seconds * 1000; return format.replace(/DD|HH|mm|ss|SSS|SS|S/g, token => token === 'DD' ? pad(data.days) : token === 'HH' ? pad(hours) : token === 'mm' ? pad(minutes) : token === 'ss' ? pad(seconds) : pad(milliseconds, 3).slice(0, token.length)); }
