'use strict';
const E = (name, need, pose, cue, easy) => ({ name, need, pose, cue, easy });
const gentleMoves = [
  E('Easy marching', 'Standing', 'march', 'March on the spot. Lift each foot a little and let your arms swing.'),
  E('Shoulder rolls', 'Standing', 'shoulder', 'Let your arms hang. Lift your shoulders slowly, roll them back, then let go.'),
  E('Side steps', 'Standing', 'sidestep', 'Step to one side and bring the other foot in. Then go back the other way.'),
  E('Heel raises', 'Desk', 'calf', 'Hold the desk. Rise slowly onto your toes, then lower your heels with control.'),
  E('Low reaches', 'Standing', 'reach', 'Reach one hand forward below shoulder height, bring it back, then the other.'),
  E('Weight shifts', 'Standing', 'shift', 'Stand with your feet apart. Shift your weight slowly from side to side.'),
  E('Slow breathing', 'Standing', 'breathe', 'Let your arms float up as you breathe in, and down as you breathe out.')];
const circuitMoves = [
  E('Jumping jacks', 'Standing', 'jack', 'Jump your feet apart as your arms go up. Land softly with your knees a little bent.', E('Step jacks', 'Standing', 'stepjack', 'Step one foot out at a time while your arms come up. No jumping.')),
  E('Wall sit', 'Wall', 'wall', 'Lean back on the wall and slide down until you’re sitting on air. Hold it, and keep breathing.', E('Half squats', 'Standing', 'halfsquat', 'Bend your knees halfway as if you’re about to sit, then stand tall.')),
  E('Pushups', 'Floor', 'pushup', 'Keep your body in one straight line. Lower your chest, then press back up.', E('Wall pushups', 'Wall', 'wallpush', 'Put your hands on the wall. Bend your elbows to bring your chest to it, then press away.')),
  E('Crunches', 'Floor', 'crunch', 'Lie on your back with your knees bent and arms crossed. Curl your shoulders up a little, then lower.', E('Knee drives', 'Standing', 'knee', 'Reach up, then pull your arms down as one knee comes up. Change legs each time.')),
  E('Skater steps', 'Standing', 'skater', 'Step wide to one side and let the other leg sweep behind. Then go back the other way.', E('Side steps', 'Standing', 'sidestep', 'Step to one side and bring the other foot in. Then go back the other way.')),
  E('Squats', 'Standing', 'squat', 'Send your hips back as if to sit down. Keep your heels on the floor, then stand tall.', E('Heel raises', 'Desk', 'calf', 'Hold the desk. Rise slowly onto your toes, then lower your heels with control.')),
  E('Desk pushups', 'Desk', 'deskpush', 'Hands on the edge of the desk, close together. Keep your elbows by your sides as you lower and press.', E('Close wall pushups', 'Wall', 'wallpush', 'Hands on the wall, close together. Keep your elbows by your sides as you lower and press.')),
  E('Plank', 'Floor', 'plank', 'Rest on your forearms and toes. Keep your body in one straight line, and keep breathing.', E('Desk plank', 'Desk', 'deskplank', 'Hands on the edge of the desk, feet back. Hold your body in one straight line and breathe.')),
  E('High knees', 'Standing', 'high', 'Run on the spot and bring your knees up high. Land softly.', E('Brisk marching', 'Standing', 'march', 'March quickly on the spot and swing your arms. No jumping.')),
  E('Lunges', 'Standing', 'lunge', 'Step one foot back and bend both knees. Come back to standing and change legs.', E('Step-backs', 'Desk', 'stepback', 'Hold the desk. Take a short step back, bend a little, come back, and change legs.')),
  E('Pushup and reach', 'Floor', 'rotation', 'Do a pushup, then lift one arm to the ceiling. Change arms each time.', E('Standing twists', 'Standing', 'twist', 'Hold your hands together in front of you. Turn slowly from side to side.')),
  { ...E('Side plank', 'Floor', 'sideplank', 'Prop yourself on one forearm and lift your hips. You’ll hear when to change sides.', { ...E('Side crunches', 'Standing', 'sidecrunch', 'One hand by your head. Bring that elbow and knee together. You’ll hear when to change sides.'), sides: 1 }), sides: 1 }];
const tasterMoves = [circuitMoves[8].easy, circuitMoves[1].easy, circuitMoves[2].easy];

// The keys circuit7, classic and gentle are also used in saved histories.
const routines = {
  circuit7: { work: 25, rest: 10, moves: circuitMoves },
  classic: { work: 30, rest: 10, moves: circuitMoves },
  gentle: { work: 45, rest: 15, moves: gentleMoves },
  taster: { work: 15, rest: 5, moves: tasterMoves } };
const paces = {
  gentle: { name: 'Gentle', time: '7 minutes, 7 moves', text: 'Slow and quiet. You stay standing the whole time.', pose: 'breathe', note: 'Gentle: 45 seconds for each move, 15 to rest. No floor, no jumping, and you won’t break a sweat.' },
  standing: { name: 'On your feet', time: '7 minutes, 12 moves', text: 'A real workout without the floor or any jumping. Fine in work clothes.', pose: 'wallpush', note: 'On your feet: 25 seconds for each move, 10 to rest. Quiet enough for thin walls.' },
  full: { name: 'Full', time: '7 minutes, 12 moves', text: 'Pushups, planks, squats and jumping jacks. Expect to breathe hard.', pose: 'jack', note: 'Full: 25 seconds for each move, 10 to rest. Five moves use the floor and two are bouncy, so mind who sits below you.' },
  taster: { name: 'One minute', time: '1 minute, 3 moves', text: 'Marching, half squats and wall pushups. See if you like it.', pose: 'halfsquat' } };
const $ = id => document.getElementById(id), KEY = 'workday-seven-v1', HOME = 'https://nrico.github.io/workday-seven/';
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const defaults = { voice: true, descriptions: true, sound: true, voiceURI: '', rate: 1, program: 'circuit7', easy: true, longer: false, chosen: false, remindAt: '15:00' };

// ---------- saved data ----------
let data = { history: [], current: null, settings: { ...defaults } }, storageOK = true;
const routineOf = r => routines[r?.routine] || routines.gentle;
const duration = r => r.moves.length * (r.work + r.rest);
function normalizeRecord(x, current = false) {
  if (!x || typeof x.id !== 'string' || !x.id || x.id.length > 200 || !Number.isFinite(x.elapsed)) throw Error('Part of this history file can’t be read.');
  const key = x.routine === undefined ? 'gentle' : x.routine;
  if (!Object.hasOwn(routines, key)) throw Error('This history file has a workout this page doesn’t know.');
  const total = duration(routines[key]);
  if (x.elapsed < 0 || x.elapsed > total || current && x.elapsed >= total) throw Error('Part of this history file can’t be read.');
  if (current) return { id: x.id, elapsed: x.elapsed, startedAt: typeof x.startedAt === 'string' ? x.startedAt : new Date().toISOString(), routine: key, easy: !!x.easy, swaps: Array.isArray(x.swaps) ? x.swaps.filter(Number.isInteger) : [] };
  if (!Number.isFinite(Date.parse(x.at)) || typeof x.complete !== 'boolean' || x.complete && x.elapsed !== total) throw Error('Part of this history file can’t be read.');
  return { id: x.id, elapsed: x.elapsed, at: x.at, complete: x.complete, routine: key, easy: !!x.easy };
}
function cleanSettings(x = {}) {
  const out = { ...defaults, chosen: true };
  for (const k of ['voice', 'descriptions', 'sound', 'easy', 'longer', 'chosen']) if (typeof x[k] === 'boolean') out[k] = x[k];
  if (typeof x.voiceURI === 'string') out.voiceURI = x.voiceURI;
  if (Number.isFinite(x.rate)) out.rate = Math.max(.8, Math.min(1.3, x.rate));
  if (['circuit7', 'classic', 'gentle'].includes(x.program)) out.program = x.program;
  if (x.program === 'classic') out.longer = true;
  if (/^\d\d:\d\d$/.test(x.remindAt)) out.remindAt = x.remindAt;
  return out;
}
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (saved && Array.isArray(saved.history)) {
    const keep = (x, c) => { try { return normalizeRecord(x, c); } catch (e) { return null; } };
    data.history = saved.history.map(x => keep(x)).filter(Boolean);
    data.current = saved.current ? keep(saved.current, true) : null;
    data.settings = cleanSettings(saved.settings);
    // the old page saved its defaults on the first visit, before any choice was made
    if (typeof saved.settings?.chosen !== 'boolean') data.settings.chosen = data.history.length > 0;
  }
  localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test');
} catch (e) { storageOK = false; }

let session = data.current, mode = session ? 'paused' : 'idle', view = 'home', pending = null, lastDone = null, wasRunning = false;
let readyLeft = 5, readyTotal = 5, readyAt = 0, last = 0, lastSave = 0, lastPhase = '', lastBeat = -1, lastSide = -1, audio = null, wake = null, voices = [];
let fileHandle = null, writeChain = Promise.resolve(), fileTimer = null;

const S = () => data.settings;
const paceKey = () => S().program === 'gentle' ? 'gentle' : S().easy ? 'standing' : 'full';
function choosePace(key) { S().program = key === 'gentle' ? 'gentle' : S().longer ? 'classic' : 'circuit7'; S().easy = key === 'standing'; S().chosen = true; }
const paceOfRecord = r => r.routine === 'taster' ? 'taster' : r.routine === 'gentle' ? 'gentle' : r.easy ? 'standing' : 'full';
const active = () => session || pending || { routine: S().program, easy: S().easy };
function moves(of = active()) { return routineOf(of).moves.map((m, i) => m.easy && (of.easy || of.swaps?.includes(i)) ? m.easy : m); }
function persist() { data.current = session; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { storageOK = false; } $('storageWarning').hidden = storageOK; scheduleFileSave(); }
const format = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const minutesText = s => { const m = Math.round(s / 60); return m + (m === 1 ? ' minute' : ' minutes'); };
function moving(t, r) { t = Math.max(0, Math.min(duration(r), t)); const b = r.work + r.rest; return Math.floor(t / b) * r.work + Math.min(r.work, t % b); }
function phaseAt(t, r) { const b = r.work + r.rest, i = Math.min(r.moves.length - 1, Math.floor(t / b)), off = Math.min(b, t - i * b); return { i, rest: off >= r.work, left: (off >= r.work ? b : r.work) - off, off }; }

// ---------- sound ----------
const canSpeak = 'speechSynthesis' in window;
const voiceScore = v => (/natural|neural|enhanced|premium/i.test(v.name) ? 100 : 0) + (/Google US English|Samantha|Aria|Jenny|Ava|Daniel/i.test(v.name) ? 40 : 0) + (v.lang === 'en-US' ? 20 : 0) + (v.localService ? 5 : 0);
const pickVoice = () => voices.find(v => v.voiceURI === S().voiceURI) || voices.filter(v => /^en[-_]/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
function refreshVoices() {
  if (!canSpeak) return; voices = speechSynthesis.getVoices();
  const auto = el('option', '', 'Best one on this device'); auto.value = ''; $('voiceSelect').replaceChildren(auto);
  voices.filter(v => /^en/i.test(v.lang)).forEach(v => { const o = el('option', '', v.name + ' (' + v.lang + ')'); o.value = v.voiceURI; $('voiceSelect').append(o); });
  $('voiceSelect').value = S().voiceURI; if ($('voiceSelect').selectedIndex < 0) $('voiceSelect').value = '';
  const v = pickVoice(); $('voiceNote').textContent = v ? 'You’ll hear ' + v.name + '. The voices come from your own device.' : 'This device has no English voice, so you’ll hear beeps.';
}
const stopSpeech = () => { if (canSpeak) speechSynthesis.cancel(); };
function speak(parts, force) {
  if (!canSpeak) return; const on = parts.filter(p => force || S()[p[0]]); if (!on.length) return; stopSpeech();
  on.forEach(p => { const u = new SpeechSynthesisUtterance(p[1]), v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = S().rate; u.volume = .85; speechSynthesis.speak(u); });
}
const say = t => speak([['voice', t]]);
function beep(kind) {
  if (!S().sound || !audio) return;
  try { const now = audio.currentTime; ({ go: [660, 880], rest: [440, 330], done: [523, 659, 784] }[kind] || [550]).forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = now + i * .15; o.connect(g); g.connect(audio.destination); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.start(t); o.stop(t + .13); }); } catch (e) {}
}
function unlock() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {} stopSpeech(); }
const sounds = { coach: [true, true, true, 'coach'], voice: [true, false, true, 'names'], beeps: [false, false, true, 'beeps'], silent: [false, false, false, 'off'] };
const soundKey = () => S().voice ? S().descriptions ? 'coach' : 'voice' : S().sound ? 'beeps' : 'silent';
function setSound(k) { [S().voice, S().descriptions, S().sound] = sounds[k]; if (!S().voice) stopSpeech(); persist(); syncSettings(); }
async function lock() { try { if ('wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
function release() { if (wake) { wake.release().catch(() => {}); wake = null; } }

// ---------- history ----------
function record(complete) {
  if (!session) return null;
  const r = { id: session.id, at: new Date().toISOString(), elapsed: complete ? duration(routineOf(session)) : session.elapsed, complete, routine: session.routine, easy: session.easy };
  const i = data.history.findIndex(x => x.id === r.id);
  if (i < 0) data.history.push(r); else if (r.complete || !data.history[i].complete && r.elapsed > data.history[i].elapsed) data.history[i] = r;
  session = null; data.current = null; return r;
}
const dayKey = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
function week() {
  const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7), out = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i), hits = data.history.filter(x => dayKey(new Date(x.at)) === dayKey(d) && x.elapsed >= 15);
    const state = hits.some(x => x.complete && x.routine !== 'taster') ? 'done' : hits.length ? 'some' : '';
    if (i < 5 || state) out.push({ d, state, today: dayKey(d) === dayKey(now) });
  }
  return out;
}
function drawWeek() {
  const days = week();
  for (const id of ['days', 'days2']) $(id).replaceChildren(...days.map(x => { const li = el('li', x.state + (x.today ? ' today' : '')); li.append(el('span', '', x.d.toLocaleDateString('en-US', { weekday: 'short' })), el('i')); li.setAttribute('aria-label', x.d.toLocaleDateString('en-US', { weekday: 'long' }) + (x.today ? ', today' : '') + ': ' + (x.state === 'done' ? 'workout done' : x.state ? 'moved a little' : 'nothing yet')); return li; }));
  const full = data.history.filter(x => x.complete && x.routine !== 'taster').length, secs = data.history.reduce((n, x) => n + moving(x.elapsed, routineOf(x)), 0);
  $('totals').textContent = data.history.length ? full + (full === 1 ? ' workout finished, ' : ' workouts finished, ') + minutesText(secs) + ' of moving so far.' : 'Your first workout fills in today.';
  $('history').replaceChildren(...(data.history.length ? data.history.slice(-10).reverse().map(x => { const li = el('li'); li.append(el('span', '', new Date(x.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })), el('span', '', paces[paceOfRecord(x)].name + ', ' + (x.complete ? format(x.elapsed) : 'stopped at ' + format(x.elapsed)))); return li; }) : [el('li', '', 'Nothing here yet.')]));
}

// ---------- the opening screen ----------
function home() {
  const known = data.history.length > 0 || S().chosen, days = week().filter(x => x.state).length, key = paceKey(), total = duration(routines[S().program]);
  const dayText = days ? 'You’ve moved on ' + days + (days === 1 ? ' day' : ' days') + ' this week.' : '';
  let h = 'Shut\nthe door.\nBack in 7.', lead = 'A seven-minute workout you do in your own office. Press start and copy the coach on screen. No gym, no equipment, no changing clothes.', a = 'Start the workout', b = 'Try one minute first', hint = 'You pick how hard it is next.';
  if (session) {
    const left = duration(routineOf(session)) - session.elapsed;
    h = 'You stopped with ' + format(left) + ' to go.'; lead = 'Your ' + paces[paceOfRecord(session)].name + ' workout is saved where you left it.'; a = 'Pick it up again'; b = 'Save it and start fresh'; hint = '';
  } else if (mode === 'complete') {
    const t = lastDone?.routine === 'taster';
    h = t ? 'That was one minute.' : 'Done.\nOpen\nthe door.'; lead = t ? 'The whole thing works just like that: twelve moves, with a rest after each one.' : 'Good work. ' + dayText + ' Put tomorrow’s in your calendar while you’re warm.'; a = t ? 'Do all seven' : 'Remind me on weekdays'; b = t ? 'Not today' : 'Go again'; hint = '';
  } else if (known) {
    const doneToday = week().some(x => x.today && x.state === 'done');
    h = doneToday ? 'Today’s done. Again?' : 'Shut\nthe door.\nGo again.'; lead = (dayText ? dayText + ' ' : data.history.length ? 'New week, clean slate. ' : '') + 'Same as last time: ' + paces[key].name + ', ' + minutesText(total) + '.'; a = 'Start'; b = 'Change pace'; hint = matchMedia('(hover:hover)').matches ? 'Or press the space bar.' : '';
  }
  $('headline').textContent = h; $('lead').textContent = lead; $('start').textContent = a; $('second').textContent = b; $('hint').textContent = hint; $('hint').hidden = !hint; $('days').hidden = !data.history.length;
}
function pressStart() {
  if (session) return resume();
  if (mode === 'complete' && lastDone?.routine !== 'taster') { $('week').scrollIntoView(); $('remind').focus({ preventScroll: true }); return; }
  if (mode === 'complete' || !(data.history.length || S().chosen)) return openPace();
  begin(S().program, S().easy);
}
$('start').onclick = pressStart;
$('second').onclick = () => {
  if (session) { if (session.elapsed > 0) record(false); session = null; mode = 'idle'; persist(); refresh(); return; }
  if (mode === 'complete') { if (lastDone?.routine === 'taster') { mode = 'idle'; refresh(); } else begin(S().program, S().easy); return; }
  data.history.length || S().chosen ? openPace() : begin('taster', true);
};

function openPace() { syncSettings(); $('paceDialog').showModal(); thumbs(); }
for (const key of ['gentle', 'standing', 'full', 'taster']) {
  const p = paces[key], b = el('button'), c = el('canvas'); c.dataset.pose = p.pose; b.type = 'button'; b.dataset.pace = key;
  b.append(c, el('strong', '', p.name), el('em', '', p.time), el('span', '', p.text)); b.append(el('small'));
  b.onclick = () => { $('paceDialog').close(); if (key === 'taster') return begin('taster', true); choosePace(key); persist(); begin(S().program, S().easy); };
  $('choices').append(b);
}
$('paceCancel').onclick = () => $('paceDialog').close();

// ---------- running a workout ----------
function begin(routine, easy) {
  unlock(); lock(); pending = { routine, easy, swaps: [] }; mode = 'ready'; readyTotal = data.history.length ? 5 : 10; readyLeft = readyTotal; readyAt = performance.now(); lastBeat = -1;
  const first = moves()[0]; say('Get ready. First up: ' + first.name + '.'); tell('Get ready. First up: ' + first.name + '.'); show('player');
}
function resume() { unlock(); lock(); mode = 'running'; last = performance.now(); lastPhase = ''; show('player'); announce(); render(); }
function show(v) {
  view = v; const p = v === 'player'; document.body.classList.toggle('playing', p); $('player').hidden = !p;
  if (p) { scrollTo(0, 0); buildLanes(); render(); $('pause').focus({ preventScroll: true }); } else refresh();
}
const tell = t => { $('feedback').textContent = t; };
function buildLanes() { $('lanes').replaceChildren(...moves().map(() => { const s = el('span'); s.append(el('b')); return s; })); }
// While you rest, the coach already shows the next move.
function onScreen() {
  const list = moves(); if (mode === 'ready' || !session) return { m: list[0], i: 0, p: null };
  const p = phaseAt(session.elapsed, routineOf(session)); if (!p.rest) return { m: list[p.i], i: p.i, p };
  return p.i + 1 < list.length ? { m: list[p.i + 1], i: p.i + 1, p } : { m: { name: 'Shake it out', pose: 'breathe', cue: 'That was the last move. Let your breathing settle.' }, i: -1, p };
}
function render() {
  if (view !== 'player') return;
  const list = moves(), r = routineOf(active()), t = session ? session.elapsed : 0, { m, i, p } = onScreen(), paused = mode === 'paused', ready = mode === 'ready';
  const set = (id, v) => { if ($(id).textContent !== v) $(id).textContent = v; };
  set('phase', paused ? 'Paused' : ready ? 'Get ready for' : p.rest ? i < 0 ? 'Last rest' : 'Rest. Next up' : p.i === list.length - 1 ? 'Last one' : 'Move');
  set('clock', String(ready ? readyLeft : Math.ceil(p.left))); set('exercise', m.name); set('cue', m.cue);
  const next = p && !p.rest ? list[p.i + 1] : null; set('next', format(duration(r) - t) + ' to go' + (next ? '. Next: ' + next.name : ''));
  set('pause', paused ? 'Carry on' : 'Pause');
  const base = r.moves[i], canSwap = !!(base?.easy && !active().easy && i >= 0); $('swap').hidden = !canSwap; if (canSwap) set('swap', active().swaps?.includes(i) ? 'Harder version' : 'Easier version');
  set('soundBtn', 'Sound: ' + sounds[soundKey()][3]);
  const block = r.work + r.rest; [...$('lanes').children].forEach((s, n) => { s.firstChild.style.width = Math.max(0, Math.min(1, (t - n * block) / r.work)) * 100 + '%'; });
}
function announce() {
  const r = routineOf(session), list = moves(), p = phaseAt(session.elapsed, r), key = p.i + ':' + p.rest; if (key === lastPhase) return; lastPhase = key; lastBeat = -1; lastSide = -1; stopSpeech();
  if (p.rest) { const n = list[p.i + 1]; beep('rest'); say(n ? 'Rest. Next: ' + n.name + '.' : 'Rest. That was the last one.'); tell(n ? 'Rest. Next: ' + n.name + '. ' + n.cue : 'Last rest.'); }
  else { beep('go'); speak([['voice', list[p.i].name + '. Go.'], ['descriptions', list[p.i].cue]]); tell(list[p.i].name + '. ' + list[p.i].cue); }
}
function advance(dt) {
  if (mode !== 'running' || !session) return; const r = routineOf(session), total = duration(r); session.elapsed = Math.min(total, session.elapsed + Math.max(0, dt));
  if (session.elapsed >= total) { lastDone = record(true); mode = 'complete'; persist(); release(); beep('done'); say(lastDone.routine === 'taster' ? 'That’s your minute. Nice.' : 'Done. Good work.'); show('home'); tell('Workout finished and saved.'); $('start').focus({ preventScroll: true }); return; }
  announce(); const p = phaseAt(session.elapsed, r), n = Math.ceil(p.left);
  if (!p.rest && moves()[p.i].sides && p.off >= r.work / 2 && lastSide !== p.i) { lastSide = p.i; beep('go'); say('Change sides.'); tell('Change sides.'); }
  if (n <= 3 && n !== lastBeat) { lastBeat = n; beep(); } render();
}
function pause() {
  if (mode === 'running') { advance(Math.min(2, Math.max(0, (performance.now() - last) / 1000))); if (mode === 'complete') return; mode = 'paused'; tell('Paused.'); }
  else if (mode === 'ready') { mode = 'idle'; pending = null; stopSpeech(); release(); show('home'); return; } else return;
  stopSpeech(); release(); persist(); render();
}
function startSession() { session = { id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2), startedAt: new Date().toISOString(), elapsed: 0, ...pending }; pending = null; mode = 'running'; last = performance.now(); lastPhase = ''; announce(); persist(); render(); }
$('pause').onclick = () => mode === 'paused' ? resume() : pause();
$('swap').onclick = () => { const a = active(), { i } = onScreen(); a.swaps = a.swaps || []; a.swaps.includes(i) ? a.swaps.splice(a.swaps.indexOf(i), 1) : a.swaps.push(i); const m = moves()[i]; speak([['voice', m.name + '.'], ['descriptions', m.cue]]); tell(m.name + '. ' + m.cue); poseAtT = 0; render(); };
$('soundBtn').onclick = () => { const k = Object.keys(sounds); setSound(k[(k.indexOf(soundKey()) + 1) % k.length]); render(); };
$('finish').onclick = () => {
  if (mode === 'ready') return pause(); wasRunning = mode === 'running'; pause(); if (mode !== 'paused') return;
  $('endText').textContent = 'You’ve been going for ' + format(session.elapsed) + '. It still counts, and it’ll show in your week.'; $('endDialog').showModal();
};
$('endKeep').onclick = () => { $('endDialog').close(); resume(); };
$('endStop').onclick = () => { $('endDialog').close(); if (session.elapsed > 0) record(false); session = null; mode = 'idle'; persist(); show('home'); };
setInterval(() => {
  const now = performance.now();
  if (mode === 'ready') { const left = Math.max(0, Math.ceil(readyTotal - (now - readyAt) / 1000)); readyLeft = left; if (left > 0 && left <= 3 && left !== lastBeat) { lastBeat = left; beep(); } left === 0 ? startSession() : render(); }
  else if (mode === 'running') { const dt = (now - last) / 1000; last = now; if (dt > 2) { mode = 'paused'; stopSpeech(); release(); persist(); tell('Paused while the page was asleep.'); render(); return; } advance(dt); if (mode === 'running' && now - lastSave > 1000) { lastSave = now; persist(); } }
}, 100);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('pagehide', () => { pause(); persist(); });
addEventListener('keydown', e => {
  if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || document.querySelector('dialog[open]') || /^(BUTTON|A|INPUT|SELECT|SUMMARY)$/.test(document.activeElement?.tagName)) return;
  if (view === 'player') { e.preventDefault(); $('pause').click(); } else if (scrollY < innerHeight * .4 && mode !== 'complete' && (session || data.history.length || S().chosen)) { e.preventDefault(); pressStart(); }
});

// ---------- the coach and the room ----------
const still = matchMedia('(prefers-reduced-motion:reduce)');
const demo = ['jack', 'deskpush', 'squat', 'wall', 'twist', 'lunge', 'wallpush', 'pushup'], demoName = { jack: 'Jumping jacks', deskpush: 'Desk pushups', squat: 'Squats', wall: 'Wall sit', twist: 'Standing twists', lunge: 'Lunges', wallpush: 'Wall pushups', pushup: 'Pushups' };
let cool = 0, door = still.matches ? 0 : 1, poseName = '', poseAtT = 0, lastFrame = 0, badgeState = {}, seen = true;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, k) => { a = hex(a); b = hex(b); return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join() + ')'; };
const palette = k => ({ wall: blend('#ff5a1f', '#d5dade', k), floor: blend('#dd440f', '#b3bcc3', k), door: blend('#f04b12', '#c5cdd2', k), frame: blend('#cf3c0a', '#a3adb5', k), dark: blend('#7a2205', '#5d6870', k), tone: { solid: blend('#c93a09', '#98a3ab', k), top: blend('#8f2806', '#6d7880', k), line: blend('#5a1803', '#454f56', k) } });
function fit(cv) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, w, h]; }
function drawDoor(c, x, y, s, open, P) {
  const w = 92 * s, h = 204 * s, t = 7 * s; c.fillStyle = P.frame; c.fillRect(x - t, y - h - t, w + 2 * t, h + t); c.fillStyle = open > .02 ? P.dark : P.door; c.fillRect(x, y - h, w, h);
  const lw = w * (1 - open * .66), g = open * 13 * s, x0 = x + w - lw; // hinged on the right, swings towards you
  c.fillStyle = P.door; c.beginPath(); c.moveTo(x0, y - h - g * .5); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.lineTo(x0, y + g); c.closePath(); c.fill();
  c.fillStyle = P.frame; c.beginPath(); c.arc(x0 + lw * .1, y - 92 * s, 4 * s, 0, 7); c.fill();
  c.save(); c.translate(x0 + lw * .53, y - 166 * s); c.scale(lw / w, 1); c.rotate(-.035); c.strokeStyle = P.dark; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(-22 * s, 0); c.lineTo(0, -15 * s); c.lineTo(22 * s, 0); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(-29 * s, 0, 58 * s, 60 * s); c.fillStyle = '#000'; c.textAlign = 'center'; c.font = 'italic 900 ' + 19 * s + 'px "Sofia Sans Extra Condensed","Avenir Next Condensed","Arial Narrow",sans-serif'; c.fillText('BACK IN', 0, 18 * s); c.font = c.font.replace(/[\d.]+px/, 48 * s + 'px'); c.fillText('7', -1 * s, 53 * s); c.restore();
}
function room(c, w, h, gy, s, P) {
  c.fillStyle = P.wall; c.fillRect(0, 0, w, h); const y0 = gy - 9 * s; c.fillStyle = P.floor; c.fillRect(0, y0, w, h - y0);
  c.fillStyle = '#fff'; for (const [d, t] of [[17, 1.6], [34, 2.8], [62, 4.6]]) c.fillRect(0, gy + d * s, w, t * s);
}
function place(w, h) { // where the coach stands
  const narrow = matchMedia('(max-width:820px) and (min-height:501px),(max-aspect-ratio:1/1)').matches, box = $('stage').getBoundingClientRect();
  if (!narrow) { const s = Math.min(h * .64 / 200, w * .45 / 205); return { x: w * .71, y: h * (view === 'player' ? .82 : .85), s }; }
  const top = (view === 'player' ? document.querySelector('.call') : $('home')).getBoundingClientRect().bottom - box.top + 10, bottom = view === 'player' ? document.querySelector('.controls').getBoundingClientRect().top - box.top - 16 : h - 22;
  const s = Math.max(.5, Math.min((bottom - top) / 208, w / 205)); return { x: w * .47, y: bottom - 8 * s, s };
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - lastFrame) / 1000); lastFrame = now; if (!seen && view === 'home') { thumbs(dt); return; }
  const o = view === 'player' ? onScreen() : null, running = mode === 'running', wantCool = o ? (running && !o.p?.rest ? 0 : 1) : 0, wantDoor = view === 'home' && mode === 'complete' ? 1 : 0, sp = still.matches ? 1 : 1 - Math.exp(-dt * 9);
  cool += (wantCool - cool) * sp; door += (wantDoor - door) * (still.matches ? 1 : 1 - Math.exp(-dt * 4.5));
  let name = o ? o.m.pose : mode === 'complete' ? 'cheer' : session ? 'stand' : demo[Math.floor(now / 4600) % demo.length]; if (name !== poseName) { poseName = name; poseAtT = 0; badgeState = {}; }
  if (mode !== 'paused' || view === 'home') poseAtT += dt;
  const [c, w, h] = fit($('scene')), P = palette(cool), g = place(w, h); room(c, w, h, g.y, g.s, P); drawDoor(c, g.x + 74 * g.s, g.y - 9 * g.s, g.s * .94, Math.max(0, Math.min(1, door)), P);
  const flip = !!(o?.p && !o.p.rest && o.m.sides && o.p.off >= routineOf(session).work / 2); badgeState.dt = dt; badgeState.push = Math.sin(poseAtT * 5.2) * 5;
  FIG.draw(c, name, poseAtT, g.x, g.y, g.s, { tone: P.tone, state: still.matches ? null : badgeState, still: still.matches, flip });
  const label = view === 'home' ? demoName[name] || '' : ''; if ($('nowshowing').textContent !== label) $('nowshowing').textContent = label; thumbs(dt);
}
// Small pictures: they move while you point at them or tap them.
let hot = null, hotT = 0;
function thumb(cv, t) {
  if (!cv.clientWidth) return; const [c, w, h] = fit(cv), name = cv.dataset.pose, m = FIG.moves[name], s = Math.min((h - 27) / 212, w / (m.wide ? 200 : m.prop ? 190 : 170)); c.clearRect(0, 0, w, h);
  const lit = cv.closest('li:hover,li.on,button:hover,button:focus-visible'), P = palette(lit ? 0 : 1); c.fillStyle = P.wall; c.fillRect(0, 0, w, h); c.fillStyle = P.floor; c.fillRect(0, h - 26, w, 26);
  FIG.draw(c, name, t === null ? (m.intro?.dur || 0) + m.peak * m.dur : t, w * (m.prop === 'wallL' ? .55 : m.prop ? .4 : .5), h - 20, s, { tone: P.tone, still: still.matches && t !== null });
}
function thumbs(dt) {
  if (dt === undefined) { document.querySelectorAll('canvas[data-pose]').forEach(c => thumb(c, null)); return; }
  const now = document.querySelector('.grid li:hover canvas,.choices button:hover canvas,.choices button:focus-visible canvas') || document.querySelector('.grid li.on canvas');
  if (hot && hot !== now) { const old = hot; hot = null; thumb(old, null); } if (now) { if (hot !== now) { hot = now; hotT = 0; } hotT += dt; thumb(now, hotT); }
}
function scenes() {
  document.querySelectorAll('canvas[data-scene]').forEach(cv => {
    if (!cv.clientWidth) return; const [c, w, h] = fit(cv), kind = cv.dataset.scene, s = h / 262, y = h * .87;
    if (kind === 'move') { // the two colours, side by side
      const O = palette(0), G = palette(1); room(c, w, h, y, s, O); c.save(); c.beginPath(); c.moveTo(w * .6, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(w * .47, h); c.clip(); room(c, w, h, y, s, G); c.restore();
      FIG.draw(c, 'squat', FIG.moves.squat.peak * FIG.moves.squat.dur, w * .27, y, s * .92, { tone: O.tone }); FIG.draw(c, 'stand', 0, w * .78, y, s * .92, { tone: G.tone });
    } else { const P = palette(kind === 'sit' ? 1 : 0); room(c, w, h, y, s, P); if (kind === 'door') { drawDoor(c, w * .5, y - 9 * s, s, 0, P); FIG.draw(c, 'reach', 0, w * .3, y, s, { tone: P.tone }); } else FIG.draw(c, 'sit', 0, w * .42, y, s * 1.12, { tone: P.tone }); }
  });
}
new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe($('stage'));

// ---------- the list of moves ----------
function buildMoves() {
  const key = paceKey(); $('grid').replaceChildren(...moves({ routine: S().program, easy: S().easy }).map(m => {
    const li = el('li'), b = el('button'), c = el('canvas'), s = el('span'); c.dataset.pose = m.pose; b.type = 'button'; s.append(el('b', '', m.need + '. '), m.cue); b.append(c, el('strong', '', m.name), s);
    b.onclick = () => { const on = li.classList.contains('on'); document.querySelectorAll('.grid li.on').forEach(x => x.classList.remove('on')); li.classList.toggle('on', !on); thumbs(); }; li.append(b); return li; }));
  $('paceNote').textContent = S().longer && key !== 'gentle' ? paces[key].note.replace('25 seconds', '30 seconds') : paces[key].note;
}
for (const key of ['gentle', 'standing', 'full']) { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'pace'; i.value = key; l.append(i, paces[key].name); i.onchange = () => { const was = S().chosen; choosePace(key); S().chosen = was || data.history.length > 0; persist(); refresh(); }; $('pace').append(l); }

// ---------- settings ----------
function syncSettings() {
  const k = soundKey(); for (const id of ['sound', 'soundQuick']) $(id).value = k; $('rate').value = S().rate; $('rateValue').textContent = Number(S().rate).toFixed(2) + '×'; $('longer').checked = S().longer; $('remindAt').value = S().remindAt;
  document.querySelectorAll('#pace input').forEach(i => { i.checked = i.value === paceKey(); });
  document.querySelectorAll('#choices button').forEach(b => { const lastTime = S().chosen && b.dataset.pace === paceKey(), first = !S().chosen && !data.history.length && b.dataset.pace === 'standing'; b.classList.toggle('pick', lastTime || first); b.lastChild.textContent = lastTime ? 'Last time’s pace' : first ? 'A good first pick' : ''; const e = b.querySelector('em'); if (S().longer) e.textContent = e.textContent.replace('7 minutes, 12', '8 minutes, 12'); else e.textContent = e.textContent.replace('8 minutes', '7 minutes'); });
}
for (const id of ['sound', 'soundQuick']) $(id).onchange = e => setSound(e.target.value);
$('voiceSelect').onchange = () => { S().voiceURI = $('voiceSelect').value; stopSpeech(); refreshVoices(); persist(); };
$('rate').oninput = () => { S().rate = Number($('rate').value); syncSettings(); persist(); };
$('previewVoice').onclick = () => speak([['voice', 'Get ready. Squats. Go. Rest. Next: desk pushups.']], true);
$('longer').onchange = () => { const k = paceKey(), was = S().chosen; S().longer = $('longer').checked; choosePace(k); S().chosen = was; persist(); refresh(); };
if (canSpeak) speechSynthesis.addEventListener('voiceschanged', refreshVoices); else { for (const id of ['voiceSelect', 'rate', 'previewVoice']) $(id).disabled = true; $('voiceNote').textContent = 'This browser can’t speak, so you’ll hear beeps.'; }
$('printSign').onclick = () => print();

// A weekday reminder as a calendar file
function calendar(at) {
  const d = new Date(), [h, m] = at.split(':').map(Number); d.setHours(h, m, 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1); while (d.getDay() % 6 === 0) d.setDate(d.getDate() + 1);
  const z = n => String(n).padStart(2, '0'), day = '' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()), url = location.protocol.startsWith('http') ? location.origin + location.pathname : HOME;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Workday Seven//EN', 'BEGIN:VEVENT', 'UID:workday-seven-' + Date.now(), 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + day + 'T' + z(h) + z(m) + '00', 'DURATION:PT10M', 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', 'SUMMARY:Back in seven', 'DESCRIPTION:Shut the door and press start: ' + url, 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Back in seven', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
function download(text, type, name) { const url = URL.createObjectURL(new Blob([text], { type })), a = el('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
$('remind').onclick = () => { const at = $('remindAt').value || '15:00'; S().remindAt = at; persist(); download(calendar(at), 'text/calendar', 'workday-seven.ics'); $('remindNote').textContent = 'Open the file that just downloaded, and your calendar will add it. To stop, delete it from your calendar.'; };

// History files
const snapshot = () => ({ app: 'workday-seven', version: 3, exportedAt: new Date().toISOString(), history: data.history, current: session ? { ...session } : null, settings: S() });
function writeFile() {
  if (!fileHandle) return; const handle = fileHandle, content = JSON.stringify(snapshot(), null, 2);
  writeChain = writeChain.then(async () => { const s = await handle.createWritable(); await s.write(content); await s.close(); $('fileStatus').textContent = 'Saved to ' + handle.name + ' at ' + new Date().toLocaleTimeString() + '. It updates while this tab is open.'; }).catch(() => { $('fileStatus').textContent = 'The file couldn’t be updated. Choose it again to carry on.'; fileHandle = null; }); return writeChain;
}
function scheduleFileSave() { if (!fileHandle) return; if (mode === 'running') { if (!fileTimer) fileTimer = setTimeout(() => { fileTimer = null; writeFile(); }, 5000); } else { clearTimeout(fileTimer); fileTimer = null; writeFile(); } }
$('saveJson').onclick = () => { download(JSON.stringify(snapshot(), null, 2), 'application/json', 'workday-seven-progress.json'); $('fileStatus').textContent = 'Your history is in your downloads as workday-seven-progress.json.'; };
if ('showSaveFilePicker' in window) { $('linkJson').hidden = false; $('linkJson').onclick = async () => { try { fileHandle = await window.showSaveFilePicker({ suggestedName: 'workday-seven-progress.json', types: [{ description: 'Workday Seven history', accept: { 'application/json': ['.json'] } }] }); await writeFile(); } catch (e) { if (e.name !== 'AbortError') $('fileStatus').textContent = 'This browser won’t allow that. Use “Save my history” instead.'; } }; }
function readHistory(x) { if (!x || x.app !== 'workday-seven' || ![1, 2, 3].includes(x.version) || !Array.isArray(x.history) || x.history.length > 100000) throw Error('That isn’t a Workday Seven history file.'); return { history: x.history.map(r => normalizeRecord(r)), current: x.current ? normalizeRecord(x.current, true) : null, settings: cleanSettings(x.settings) }; }
$('loadJson').onclick = () => $('jsonInput').click();
$('jsonInput').onchange = async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    if (file.size > 1e7) throw Error('That file is too big to be a history file.'); const got = readHistory(JSON.parse(await file.text())), all = new Map(data.history.map(r => [r.id, r]));
    for (const r of got.history) { const old = all.get(r.id); if (!old || r.complete || !old.complete && r.elapsed > old.elapsed) all.set(r.id, r); }
    if (session && got.current && session.id !== got.current.id && !all.has(session.id) && session.elapsed > 0) all.set(session.id, { ...normalizeRecord(session, true), at: new Date().toISOString(), complete: false });
    data.history = [...all.values()].map(r => normalizeRecord(r)).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    if (got.current && !all.has(got.current.id)) session = session?.id === got.current.id ? { ...session, elapsed: Math.max(session.elapsed, got.current.elapsed) } : got.current; else if (session && all.has(session.id)) session = null;
    data.settings = got.settings; mode = session ? 'paused' : 'idle'; persist(); refreshVoices(); refresh(); $('fileStatus').textContent = 'Done. Your history is here, with no doubles.';
  } catch (err) { $('fileStatus').textContent = err instanceof SyntaxError ? 'That file can’t be read. Choose the .json file you saved from this page.' : err.message; } finally { e.target.value = ''; }
};

function refresh() { home(); drawWeek(); buildMoves(); syncSettings(); thumbs(); }
$('storageWarning').hidden = storageOK; refreshVoices(); refresh(); scenes(); requestAnimationFrame(frame);
addEventListener('resize', () => { scenes(); thumbs(); }); document.fonts?.load('italic 900 40px "Sofia Sans Extra Condensed"', 'BACK 7').then(() => { scenes(); thumbs(); }).catch(() => {});
