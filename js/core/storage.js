// Se conservan las claves anteriores para no perder los datos del navegador.
export const KEYS = {
    data: 'lsmDataV1',
    person: 'lsmPersonV1',
    timers: 'lsmTimersV3'
};

export function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
}

export function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { console.warn('No se pudo guardar localmente:', error); }
}
