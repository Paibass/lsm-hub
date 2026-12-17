import { $, esc, dayLabel, localToday, getScheduleClass } from '../core/utils.js';
import { state } from '../core/state.js';

export function renderHome(render) {
    const person = state.data.schedules[state.month].people[state.person];
    const today = localToday(), day = person.days.find(item => item.date === today);
    const options = Object.keys(state.data.schedules).map(month => `
        <option ${month === state.month ? 'selected' : ''}>${esc(month)}</option>`).join('');
    $('view').innerHTML = `
        <h1>Mis horarios</h1><p class="muted">${esc(person.name)}</p>
        <div class="card hero">
            <div class="label">${esc(dayLabel(today))} · Hoy</div>
            <strong>${esc(day?.h || 'Sin horario')}</strong>
            <p>${esc(day?.agenda || 'Sin agenda cargada')}</p>
        </div>
        <div class="card"><h2>Agenda del mes</h2>
            <select id="month" aria-label="Mes">${options}</select>
            ${person.days.map(item => `
                <div class="line">
                    <div class="day ${item.date === today ? 'today' : ''}">${esc(dayLabel(item.date))}</div>
                    <div class="detail">${esc(item.agenda || '—')}</div>
                    <div class="pill ${getScheduleClass(item.h)}">${esc(item.h || 'Sin cargar')}</div>
                </div>`).join('')}
        </div>`;
    $('month').onchange = event => { state.month = event.target.value; render(); };
}
