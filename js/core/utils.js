export const $ = id => document.getElementById(id);
export const text = value => String(value ?? '').trim();
export const norm = value => text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

export function fmt(ms) {
    const seconds = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export const localToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
const dateObj = date => new Date(`${date}T12:00:00Z`);
export const dayLabel = date => dateObj(date).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });
export const monthLabel = date => dateObj(date).toLocaleDateString('es-AR', { month: 'short', timeZone: 'UTC' });
export const dateSerial = value => new Date(Date.UTC(1899, 11, 30) + Number(value) * 864e5).toISOString().slice(0, 10);
export const dateOK = value => typeof value === 'number' && value > 40000 && value < 60000;

export function col(number) {
    let name = '';
    for (; number; number = Math.floor((number - 1) / 26)) {
        name = String.fromCharCode(65 + (number - 1) % 26) + name;
    }
    return name;
}

export const colNumber = name => [...name].reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0);

export function getScheduleClass(value) {
    const special = ['off', 'feriado', 'vacaciones', 'cumpleaños', 'licencia'];
    return special.some(status => norm(value).includes(norm(status))) ? 'special' : '';
}
