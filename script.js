'use strict';
// Min-Heap based priority queue: lower priority number wins; earlier arrival breaks ties.
class MinHeap {
  constructor(compare) { this.items = []; this.compare = compare; }
  size() { return this.items.length; }
  peek() { return this.items[0] || null; }
  push(item) { this.items.push(item); this.bubbleUp(this.items.length - 1); }
  pop() {
    if (!this.items.length) return null;
    const top = this.items[0], last = this.items.pop();
    if (this.items.length) { this.items[0] = last; this.bubbleDown(0); }
    return top;
  }
  bubbleUp(i) { while (i > 0) { const p = Math.floor((i - 1) / 2); if (this.compare(this.items[i], this.items[p]) >= 0) break; [this.items[i], this.items[p]] = [this.items[p], this.items[i]]; i = p; } }
  bubbleDown(i) { const n = this.items.length; while (true) { let best = i, l = i * 2 + 1, r = l + 1; if (l < n && this.compare(this.items[l], this.items[best]) < 0) best = l; if (r < n && this.compare(this.items[r], this.items[best]) < 0) best = r; if (best === i) break; [this.items[i], this.items[best]] = [this.items[best], this.items[i]]; i = best; } }
}
// FIFO Queue: maintained explicitly for normal patients.
class Queue {
  constructor() { this.items = []; this.head = 0; }
  enqueue(item) { this.items.push(item); }
  dequeue() { if (this.head >= this.items.length) return null; const value = this.items[this.head++]; if (this.head > 32 && this.head * 2 >= this.items.length) { this.items = this.items.slice(this.head); this.head = 0; } return value; }
  toArray() { return this.items.slice(this.head); }
}
const DOCTORS = {
  'General Medicine': ['Dr. Anjali Mehta', 'Dr. Rohan Patel'],
  'Cardiology': ['Dr. Neha Shah', 'Dr. Vivek Rao'],
  'Orthopedics': ['Dr. Amit Kulkarni'],
  'Neurology': ['Dr. Priya Nair'],
  'Pediatrics': ['Dr. Sana Khan'],
  'ENT': ['Dr. Raj Desai'],
  'Emergency': ['Dr. Kavita Joshi']
};
const PRIORITIES = { 1: 'Critical', 2: 'High', 3: 'Moderate', 4: 'Normal' };
const STORAGE_KEY = 'mediqueue-demo-v1';
let state;
try { state = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (_) { state = null; }
if (!state || !Array.isArray(state.waiting) || !Array.isArray(state.history)) state = { waiting: [], history: [], nextToken: 1, nextSequence: 1 };
state.nextToken = Math.max(Number(state.nextToken) || 1, ...state.waiting.concat(state.history).map(p => Number((p.token || '').replace(/\D/g, '')) + 1 || 1));
state.nextSequence = Math.max(Number(state.nextSequence) || 1, ...state.waiting.concat(state.history).map(p => Number(p.sequence) + 1 || 1));
const compare = (a, b) => Number(a.priority) - Number(b.priority) || Number(a.sequence) - Number(b.sequence);
let heap, normalQueue;
function rebuild() { heap = new MinHeap(compare); normalQueue = new Queue(); [...state.waiting].sort((a,b) => a.sequence - b.sequence).forEach(p => { heap.push(p); if (Number(p.priority) === 4) normalQueue.enqueue(p); }); }
function ordered() { const copy = new MinHeap(compare); state.waiting.forEach(p => copy.push(p)); const result = []; while (copy.size()) result.push(copy.pop()); return result; }
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); rebuild(); render(); }
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const priorityHTML = p => `<span class="priority-tag priority-${Number(p)}">${PRIORITIES[p] || 'Unknown'}</span>`;
const dateLabel = iso => new Date(iso).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });
let toastTimer;
function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3200); }
function navigate(view) { document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === view)); document.querySelectorAll('.nav').forEach(el => el.classList.toggle('active', el.dataset.view === view)); $('page-title').textContent = ({ dashboard:'Dashboard', register:'Patient Registration', queue:'Live Queue', history:'Treatment History', about:'Data Structures' })[view]; window.scrollTo(0,0); }
function patientTable(patients, actions = false, showCompleted = false) {
  if (!patients.length) return '<div class="empty">No matching patient records.</div>';
  return `<div class="table-wrap"><table><thead><tr><th>Token</th><th>Patient</th><th>Department</th><th>Doctor</th><th>Priority</th><th>${showCompleted ? 'Completed At' : 'Registered At'}</th>${actions ? '<th>Actions</th>' : ''}</tr></thead><tbody>${patients.map(p => `<tr><td><strong>${escapeHTML(p.token)}</strong></td><td><strong>${escapeHTML(p.name)}</strong><br><small>${escapeHTML(p.age)} yrs • ${escapeHTML(p.gender)}</small></td><td>${escapeHTML(p.department)}</td><td>${escapeHTML(p.doctor)}</td><td>${priorityHTML(p.priority)}</td><td>${dateLabel(showCompleted ? p.completedAt : p.createdAt)}</td>${actions ? `<td><button class="action-btn" data-action="edit" data-id="${escapeHTML(p.id)}">Priority</button><button class="action-btn remove" data-action="remove" data-id="${escapeHTML(p.id)}">Remove</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}
function render() {
  const sorted = ordered();
  $('waiting-count').textContent = state.waiting.length;
  $('urgent-count').textContent = state.waiting.filter(p => Number(p.priority) <= 2).length;
  const today = new Date().toDateString();
  $('completed-count').textContent = state.history.filter(p => new Date(p.completedAt).toDateString() === today).length;
  $('wait-time').textContent = `${state.waiting.length * 10} min`;
  const next = heap.peek();
  $('next-patient').innerHTML = next ? `<div class="next-info">${priorityHTML(next.priority)}<h2>${escapeHTML(next.name)}</h2><p><strong>Token ${escapeHTML(next.token)}</strong> • ${escapeHTML(next.department)}</p><p>${escapeHTML(next.doctor)}</p></div>` : '<div class="next-empty">No patients waiting</div>';
  $('call-next').disabled = $('queue-call-next').disabled = !next;
  $('priority-bars').innerHTML = [1,2,3,4].map(n => { const count = state.waiting.filter(p => Number(p.priority) === n).length; const percent = state.waiting.length ? Math.round(count / state.waiting.length * 100) : 0; return `<div class="bar-row"><div class="bar-label"><span>${PRIORITIES[n]}</span><strong>${count}</strong></div><div class="bar-track"><div class="bar-fill ${['','critical-fill','high-fill','moderate-fill','normal-fill'][n]}" style="width:${percent}%"></div></div></div>`; }).join('');
  $('dashboard-table').innerHTML = patientTable(sorted.slice(0,5));
  const query = $('queue-search').value.toLowerCase().trim(), department = $('queue-department').value, priority = $('queue-priority').value;
  $('queue-table').innerHTML = patientTable(sorted.filter(p => (!query || p.name.toLowerCase().includes(query) || p.token.toLowerCase().includes(query)) && (!department || p.department === department) && (!priority || String(p.priority) === priority)), true);
  const historyQuery = $('history-search').value.toLowerCase().trim();
  $('history-table').innerHTML = patientTable([...state.history].reverse().filter(p => p.name.toLowerCase().includes(historyQuery) || p.token.toLowerCase().includes(historyQuery)), false, true);
  $('heap-visual').innerHTML = heap.items.length ? heap.items.map((p,i) => `<div class="heap-node">Index ${i} • ${priorityHTML(p.priority)}<strong>${escapeHTML(p.token)}</strong>${escapeHTML(p.name)}</div>`).join('') : '<p class="muted">Heap is empty. Register patients to populate it.</p>';
}
function callNext() {
  const next = heap.pop(); if (!next) return toast('No patients in the queue.');
  state.waiting = state.waiting.filter(p => p.id !== next.id);
  state.history.push({ ...next, completedAt: new Date().toISOString() });
  save(); toast(`Called ${next.token} — ${next.name}. Marked completed in this demo.`);
}
function fillDoctors() { const department = $('patient-department').value; $('patient-doctor').innerHTML = '<option value="">Select doctor</option>' + (DOCTORS[department] || []).map(name => `<option>${escapeHTML(name)}</option>`).join(''); }
function register(e) {
  e.preventDefault(); const name = $('patient-name').value.trim(); if (!name) return toast('Please enter a valid name.');
  const patient = { id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `patient-${Date.now()}-${state.nextSequence}`, token: `GH-${String(state.nextToken++).padStart(4,'0')}`, sequence: state.nextSequence++, name, age: Number($('patient-age').value), gender: $('patient-gender').value, department: $('patient-department').value, doctor: $('patient-doctor').value, priority: Number($('patient-priority').value), reason: $('patient-reason').value.trim(), createdAt: new Date().toISOString() };
  if (!patient.doctor || !DOCTORS[patient.department]?.includes(patient.doctor) || !PRIORITIES[patient.priority] || !Number.isInteger(patient.age) || patient.age < 0 || patient.age > 120) return toast('Please check the patient details.');
  state.waiting.push(patient); save(); $('patient-form').reset(); fillDoctors(); $('token-result').classList.remove('hidden'); $('token-result').innerHTML = `<div>Patient registered successfully</div><strong>${escapeHTML(patient.token)}</strong><p>${escapeHTML(patient.name)} • ${priorityHTML(patient.priority)}</p><button class="secondary" id="print-token" type="button">Print Token</button>`;
  $('print-token').addEventListener('click', () => { const w = window.open('', '_blank', 'width=480,height=480'); if (!w) return toast('Allow pop-ups to print the token.'); w.document.write(`<!doctype html><html><head><title>Patient Token</title><style>body{font-family:Arial;text-align:center;padding:45px}h1{font-size:45px}</style></head><body><h2>Government Hospital • MediQueue</h2><h1>${escapeHTML(patient.token)}</h1><p>${escapeHTML(patient.name)}</p><p>${escapeHTML(patient.department)}</p><p>${escapeHTML(PRIORITIES[patient.priority])}</p><p>${dateLabel(patient.createdAt)}</p><script>window.onload=()=>window.print()<\/script></body></html>`); w.document.close(); });
  toast(`Token ${patient.token} generated successfully.`);
}
function handleQueueActions(e) {
  const btn = e.target.closest('[data-action]'); if (!btn) return;
  const patient = state.waiting.find(p => p.id === btn.dataset.id); if (!patient) return;
  if (btn.dataset.action === 'remove') { if (!confirm(`Remove ${patient.name} (${patient.token}) from the queue?`)) return; state.waiting = state.waiting.filter(p => p.id !== patient.id); save(); toast('Patient removed from queue.'); }
  if (btn.dataset.action === 'edit') { const answer = prompt(`Change priority for ${patient.name}: 1 Critical, 2 High, 3 Moderate, 4 Normal`, patient.priority); if (answer === null) return; if (!['1','2','3','4'].includes(answer.trim())) return toast('Enter a priority from 1 to 4.'); patient.priority = Number(answer.trim()); save(); toast('Priority updated; heap rebuilt.'); }
}
function init() {
  rebuild();
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => navigate(b.dataset.view)));
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => navigate(b.dataset.goto)));
  $('patient-department').addEventListener('change', fillDoctors);
  $('patient-form').addEventListener('submit', register);
  $('patient-form').addEventListener('reset', () => setTimeout(fillDoctors,0));
  $('call-next').addEventListener('click', callNext); $('queue-call-next').addEventListener('click', callNext);
  $('queue-table').addEventListener('click', handleQueueActions);
  ['queue-search','queue-department','queue-priority','history-search'].forEach(id => $(id).addEventListener('input', render));
  $('clear-history').addEventListener('click', () => { if (!state.history.length) return toast('History is already empty.'); if (confirm('Permanently clear all completed patient records in this browser?')) { state.history = []; save(); toast('History cleared.'); } });
  $('queue-department').innerHTML += Object.keys(DOCTORS).map(d => `<option>${escapeHTML(d)}</option>`).join('');
  const updateClock = () => $('clock').textContent = new Date().toLocaleString('en-IN', { dateStyle:'medium', timeStyle:'short' }); updateClock(); setInterval(updateClock,30000);
  render();
}
init();
