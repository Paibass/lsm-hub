import { $ } from './core/utils.js';
import { state, syncSelection } from './core/state.js';
import { KEYS, save } from './core/storage.js';
import { parseFile } from './services/excel.js';
import { renderHome } from './views/home.js';
import { renderProfile } from './views/profile.js';
import { renderCalendar } from './views/calendar.js';
import { renderTimers, tick } from './views/timers.js';

const titles = { home: 'Mis horarios', calendar: 'Calendario LSM', profile: 'Mi perfil' };
const views = { home: renderHome, profile: renderProfile, calendar: renderCalendar };
const nav = [...document.querySelectorAll('.nav button')];

function render() {
    syncSelection();
    nav.forEach(button => {
        const selected = button.dataset.page === state.page;
        button.classList.toggle('on', selected);
        if (selected) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    });
    $('status').textContent = state.data ? `Archivo: ${state.data.file} · carga local` : '';
    $('status').className = 'status';
    if (state.page === 'timer') { renderTimers(); return; }
    if (!state.data) {
        $('view').innerHTML = `<h1>${titles[state.page]}</h1><div class="card empty">
            <h2>Cargá tu Excel</h2><p class="muted">Usá el archivo de horarios de coordinadores LSM. Los datos se leen en tu dispositivo.</p>
            <label class="upload" for="file">Seleccionar archivo .xlsx</label></div>`;
        return;
    }
    views[state.page](render);
}

$('file').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    $('status').textContent = 'Leyendo archivo…';
    try {
        state.data = await parseFile(file);
        save(KEYS.data, state.data);
        state.month = '';
        render();
    } catch (error) {
        $('status').textContent = 'No se pudo leer: ' + error.message;
        $('status').className = 'status error';
    } finally { event.target.value = ''; }
};
nav.forEach(button => button.onclick = () => {
    state.page = button.dataset.page;
    render();
    scrollTo(0, 0);
});
setInterval(tick, 200);
render();
