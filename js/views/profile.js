import { $, esc } from '../core/utils.js';
import { state } from '../core/state.js';
import { KEYS, save } from '../core/storage.js';

export function renderProfile(render) {
    const people = state.data.schedules[state.month].people;
    const profile = state.data.profiles[state.person];
    const groups = profile?.groups || [], count = groups.reduce((n, group) => n + group.stores.length, 0);
    $('view').innerHTML = `
        <h1>Mi perfil</h1><p class="muted">Seleccioná tu usuario</p>
        <div class="card"><label class="label" for="person">Coordinador</label>
            <select id="person">${Object.entries(people).map(([key, person]) => `
                <option value="${esc(key)}" ${key === state.person ? 'selected' : ''}>${esc(person.name)}</option>`).join('')}</select>
        </div>
        <div class="card hero"><div class="label">Locales asignados</div>
            <strong>${profile ? count : '—'}</strong><p>${profile ? groups.length + ' Supervisores' : 'Sin asignación en el Excel'}</p>
        </div>
        ${groups.map(group => `<div class="card"><h2>${esc(group.name)} <span class="muted">· ${group.stores.length}</span></h2>
            <div class="chips">${group.stores.map(store => `<div class="chip">${esc(store)}</div>`).join('')}</div>
        </div>`).join('')}`;
    $('person').onchange = event => { state.person = event.target.value; save(KEYS.person, state.person); render(); };
}
