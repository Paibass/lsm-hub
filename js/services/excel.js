import { col, colNumber, dateOK, dateSerial, norm, text, getScheduleClass } from '../core/utils.js';

const all = (element, name) => [...element.getElementsByTagNameNS('*', name)];
const first = (element, name) => all(element, name)[0];
const joined = element => all(element, 't').map(t => t.textContent).join('');
function xml(source) {
    const doc = new DOMParser().parseFromString(source, 'application/xml');
    if (doc.querySelector('parsererror')) throw Error('XML inválido');
    return doc;
}

// Los XLSX son archivos ZIP que contienen hojas XML.
async function unzip(buffer) {
    const view = new DataView(buffer), bytes = new Uint8Array(buffer);
    let end = -1;
    for (let p = bytes.length - 22; p >= Math.max(0, bytes.length - 65557); p--) {
        if (view.getUint32(p, true) === 0x06054b50) { end = p; break; }
    }
    if (end < 0) throw Error('El archivo no es un XLSX válido');
    const count = view.getUint16(end + 10, true), files = new Map(), decoder = new TextDecoder();
    let p = view.getUint32(end + 16, true);
    for (let i = 0; i < count; i++) {
        if (view.getUint32(p, true) !== 0x02014b50) throw Error('ZIP inválido');
        const method = view.getUint16(p + 10, true), size = view.getUint32(p + 20, true);
        const nameLength = view.getUint16(p + 28, true), extra = view.getUint16(p + 30, true), comment = view.getUint16(p + 32, true);
        const offset = view.getUint32(p + 42, true);
        const name = decoder.decode(bytes.slice(p + 46, p + 46 + nameLength));
        files.set(name, { method, size, offset });
        p += 46 + nameLength + extra + comment;
    }
    return async name => {
        const file = files.get(name);
        if (!file) return null;
        const start = file.offset + 30 + view.getUint16(file.offset + 26, true) + view.getUint16(file.offset + 28, true);
        const raw = bytes.slice(start, start + file.size);
        if (file.method === 0) return decoder.decode(raw);
        if (file.method !== 8) throw Error('Compresión no compatible');
        return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
}

async function readSheets(file) {
    const read = await unzip(await file.arrayBuffer());
    const workbook = xml(await read('xl/workbook.xml'));
    const rels = xml(await read('xl/_rels/workbook.xml.rels'));
    const paths = Object.fromEntries(all(rels, 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));
    const sst = await read('xl/sharedStrings.xml');
    const strings = sst ? all(xml(sst), 'si').map(joined) : [];
    const sheets = {};
    for (const sheet of all(workbook, 'sheet')) {
        if ((sheet.getAttribute('state') || 'visible') !== 'visible') continue;
        const name = sheet.getAttribute('name').trim();
        const target = paths[sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')];
        if (!target || !/calendario lsm|locales x coordinadores|^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\s+\d{4}$/i.test(name)) continue;
        const doc = xml(await read(target.startsWith('/') ? target.slice(1) : 'xl/' + target));
        const cells = {};
        for (const cell of all(doc, 'c')) {
            const type = cell.getAttribute('t');
            let value = first(cell, 'v')?.textContent;
            if (type === 'inlineStr') value = joined(cell);
            else if (value == null) continue;
            else if (type === 's') value = strings[Number(value)];
            else if (!type || type === 'n') value = Number(value);
            cells[cell.getAttribute('r')] = value;
        }
        sheets[name] = { cells, merges: all(doc, 'mergeCell').map(m => m.getAttribute('ref')) };
    }
    return sheets;
}

function readCalendar(cells) {
    const events = [];
    for (let row = 5; row < 80; row += 3) {
        for (let k = 3; k <= 9; k++) {
            const date = cells[col(k) + row], value = text(cells[col(k) + (row + 1)]);
            if (dateOK(date) && value) events.push({ date: dateSerial(date), text: value });
        }
    }
    return events;
}

function readProfiles(cells) {
    const profiles = {};
    for (const k of [3, 7, 10, 14]) {
        const name = text(cells[col(k) + 4]);
        if (!name) continue;
        const groups = [];
        let group;
        for (let row = 6; row <= 30; row++) {
            const ref = text(cells[col(k - 1) + row]), store = cells[col(k) + row];
            if (ref) { group = { name: ref, stores: [] }; groups.push(group); }
            if ((typeof store === 'string' || typeof store === 'number') && text(store)) {
                if (!group) { group = { name: 'Sin supervisor', stores: [] }; groups.push(group); }
                group.stores.push(text(store));
            }
        }
        profiles[norm(name)] = { name, groups };
    }
    return profiles;
}

function mergedStatus(cells, merges, row, column) {
    for (const merge of merges) {
        const match = merge.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);
        if (!match) continue;
        if (+match[2] === row && column >= colNumber(match[1]) && column <= colNumber(match[3])) {
            const value = text(cells[match[1] + row]);
            if (getScheduleClass(value)) return value;
        }
    }
    return '';
}

function readSchedule(cells, merges) {
    const dates = [];
    for (let k = 3; k <= 60; k++) {
        const date = cells[col(k) + 4];
        if (dateOK(date)) dates.push([k, dateSerial(date)]);
    }
    if (!dates.length) return null;
    const people = {};
    for (let row = 6; row <= 35; row++) {
        const name = text(cells['A' + row]);
        if (!name || norm(cells['A' + (row + 1)]) !== 'agenda') continue;
        const days = dates.map(([k, date]) => ({
            date,
            h: text(cells[col(k) + row]) || mergedStatus(cells, merges, row, k),
            agenda: text(cells[col(k) + (row + 1)])
        }));
        people[norm(name)] = { name, days };
    }
    return Object.keys(people).length ? { people, first: dates[0][1], last: dates.at(-1)[1] } : null;
}

export async function parseFile(file) {
    const sheets = await readSheets(file);
    const schedules = {};
    let profiles = {}, events = [], calendarTitle = '';
    for (const [name, { cells, merges }] of Object.entries(sheets)) {
        if (/^calendario lsm/i.test(name)) {
            calendarTitle = text(cells.C3) || name;
            events.push(...readCalendar(cells));
        } else if (/^locales x/i.test(name)) {
            profiles = { ...profiles, ...readProfiles(cells) };
        } else {
            const schedule = readSchedule(cells, merges);
            if (schedule) schedules[name] = schedule;
        }
    }
    if (!Object.keys(schedules).length) throw Error('No se encontró una hoja mensual visible con el formato esperado.');
    return { schedules, profiles, events: events.sort((a, b) => a.date.localeCompare(b.date)), calendarTitle, file: file.name, loaded: Date.now() };
}
