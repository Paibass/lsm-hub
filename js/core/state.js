import { KEYS, load, save } from './storage.js';
import { localToday } from './utils.js';
import { freshTimers, TIMER_COUNT } from '../services/timer.js';

const storedTimers = load(KEYS.timers, null);
export const state = {
    data: load(KEYS.data, null),
    person: load(KEYS.person, ''),
    timers: Array.isArray(storedTimers?.items) && storedTimers.items.length === TIMER_COUNT ? storedTimers : freshTimers(),
    page: 'home',
    month: ''
};

export function syncSelection() {
    if (!state.data) return;
    const schedules = state.data.schedules;
    const months = Object.keys(schedules);
    if (!months.includes(state.month)) {
        state.month = months.find(m => schedules[m].first.slice(0, 7) === localToday().slice(0, 7))
            || months.sort((a, b) => schedules[b].first.localeCompare(schedules[a].first))[0];
    }
    const people = schedules[state.month].people;
    if (!people[state.person]) state.person = Object.keys(people)[0];
    save(KEYS.person, state.person);
}
