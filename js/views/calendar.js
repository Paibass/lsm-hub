import { $, esc, monthLabel } from '../core/utils.js';
import { state } from '../core/state.js';

export function renderCalendar() {
    const { events, calendarTitle } = state.data;
    $('view').innerHTML = `
        <h1>Calendario LSM</h1><p class="muted">${esc(calendarTitle)}</p>
        <div class="card"><h2>Actividades</h2>
            ${events.length ? events.map(event => `<div class="line">
                <div class="eventdate">${Number(event.date.slice(-2))}<small>${esc(monthLabel(event.date))}</small></div>
                <div class="detail event-text">${esc(event.text)}</div>
            </div>`).join('') : '<p class="muted">No hay eventos cargados.</p>'}
        </div>`;
}
