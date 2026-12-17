import { $, fmt } from '../core/utils.js';
import { state } from '../core/state.js';
import { KEYS, save } from '../core/storage.js';
import { act, complete, elapsed, freshTimers, running, TIMER_COUNT } from '../services/timer.js';

export function renderTimers() {
    $('view').innerHTML = `
        <h1>Toma de tiempos</h1>
        <div class="stats">
            <div class="stat"><b id="active">0</b><span>En curso</span></div>
            <div class="stat"><b id="completed">0/${TIMER_COUNT}</b><span>Finalizados</span></div>
            <div class="stat"><b id="average">00:00</b><span>Promedio total</span></div>
        </div>
        <div class="card timer-card">
            <div class="thead"><span>#</span><span>Inicio</span><span>Fin</span><span>Total</span><span></span></div>
            <div id="timerRows">${state.timers.items.map((_, i) => `
                <div class="timerrow">
                    <b>${String(i + 1).padStart(2, '0')}</b>
                    <button class="start" data-i="${i}" data-act="start">Iniciar</button>
                    <button class="finish" data-i="${i}" data-act="end">Finalizar</button>
                    <span class="duration">00:00</span>
                    <button class="reset-one" data-i="${i}" data-act="reset" aria-label="Reiniciar cliente ${i + 1}">↺</button>
                </div>`).join('')}
            </div>
            <div class="controls"><button class="btn" id="reset">Nueva toma</button></div>
            <div id="resetPanel" class="hidden" role="alert">
                <p>¿Borrar los 10 cronómetros y comenzar de cero?</p>
                <div class="controls"><button class="btn" id="cancelReset">Cancelar</button><button class="btn primary" id="confirmReset">Reiniciar</button></div>
            </div>
            <p class="muted" id="timerHelp">Iniciá un cliente, tocá Inicio nuevamente para registrar una vuelta y Finalizar para detener el tiempo total.</p>
        </div>`;
    $('timerRows').onclick = event => {
        const button = event.target.closest('button[data-act]');
        if (!button) return;
        const timer = state.timers.items[Number(button.dataset.i)];
        if (act(timer, button.dataset.act)) { save(KEYS.timers, state.timers); tick(); }
    };
    function resetAll() {
        state.timers = freshTimers();
        save(KEYS.timers, state.timers);
        $('resetPanel').classList.add('hidden');
        $('timerHelp').textContent = 'Nueva toma lista. Los 10 cronómetros están en cero.';
        tick();
    }
    $('reset').onclick = () => {
        if (state.timers.items.some(timer => timer.began !== null)) {
            $('resetPanel').classList.remove('hidden');
            $('resetPanel').scrollIntoView({ block: 'nearest' });
        } else resetAll();
    };
    $('cancelReset').onclick = () => $('resetPanel').classList.add('hidden');
    $('confirmReset').onclick = resetAll;
    tick();
}

export function tick() {
    if (state.page !== 'timer' || !$('timerRows')) return;
    let active = 0, completed = 0, sum = 0;
    const now = Date.now();
    state.timers.items.forEach((timer, i) => {
        const row = $('timerRows').children[i];
        const [start, end, reset] = row.querySelectorAll('button'), duration = row.querySelector('.duration');
        const idle = timer.began === null, live = running(timer), done = complete(timer);
        const total = elapsed(timer, now), hasLap = timer.lap !== null;
        start.disabled = done || hasLap;
        start.className = hasLap || done ? 'stamp' : live ? 'start live' : 'start';
        start.textContent = hasLap ? fmt(timer.lap) : idle ? 'Iniciar' : done ? '—' : fmt(total);
        start.setAttribute('aria-label', `Cliente ${i + 1}: ${idle ? 'iniciar' : hasLap ? 'vuelta ' + fmt(timer.lap) : done ? 'sin vuelta registrada' : 'registrar vuelta ' + fmt(total)}`);
        end.disabled = idle || done;
        end.className = done ? 'stamp' : 'finish';
        end.textContent = done ? fmt(total) : 'Finalizar';
        end.setAttribute('aria-label', `Cliente ${i + 1}: ${done ? 'total ' + fmt(total) : 'finalizar'}`);
        duration.textContent = fmt(total);
        duration.className = 'duration ' + (done ? 'done' : live ? 'running' : '');
        reset.disabled = idle;
        if (done) { completed++; sum += total; }
        if (live) active++;
    });
    $('active').textContent = active;
    $('completed').textContent = `${completed}/${TIMER_COUNT}`;
    $('average').textContent = fmt(completed ? sum / completed : 0);
}
