// App logic: localStorage-based PWA starter
const LS_KEY = 'detox_data_v1';

function uid(){return Date.now().toString(36) + Math.random().toString(36).slice(2,8)}

let defaultState = {
  created: Date.now(),
  phase: 1,
  phaseStart: Date.now(),
  logs: [], // daily logs
  relapses: [],
  phys: [], // waist/weight entries
  settings: { theme: 'dark' }
};

function load(){
  let raw = localStorage.getItem(LS_KEY);
  if(!raw) { localStorage.setItem(LS_KEY, JSON.stringify(defaultState)); return structuredClone(defaultState); }
  try { return JSON.parse(raw); } catch(e){ localStorage.setItem(LS_KEY, JSON.stringify(defaultState)); return structuredClone(defaultState); }
}
function save(state){ localStorage.setItem(LS_KEY, JSON.stringify(state)); }

let state = load();

// UI helpers
function $(sel){ return document.querySelector(sel) }
function $all(sel){ return Array.from(document.querySelectorAll(sel)) }

function switchView(view){
  $all('.view').forEach(v=>v.classList.add('hidden'));
  $('#'+view).classList.remove('hidden');
  $all('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.querySelector(`.nav-btn[data-view="${view}"]`).classList.add('active');
}

$all('.nav-btn').forEach(b=>{
  b.addEventListener('click', ()=> switchView(b.dataset.view));
});

// theme
$('#themeToggle').addEventListener('click', ()=>{
  state.settings.theme = (state.settings.theme === 'dark') ? 'light' : 'dark';
  applyTheme();
  save(state);
});
function applyTheme(){
  if(state.settings.theme === 'light'){
    document.documentElement.style.setProperty('--bg','#f6f8fb');
    document.documentElement.style.setProperty('--card','#ffffff');
    document.documentElement.style.setProperty('--muted','#5b6470');
    document.documentElement.style.setProperty('--accent','#2bb8ff');
    document.body.style.color = '#0b1220';
  } else {
    document.documentElement.style.setProperty('--bg','#0b1220');
    document.documentElement.style.setProperty('--card','#0f1724');
    document.documentElement.style.setProperty('--muted','#9aa4b2');
    document.documentElement.style.setProperty('--accent','#6ad3ff');
    document.body.style.color = '#e6eef8';
  }
}
applyTheme();

// Dashboard: load basic stats
function refreshDashboard(){
  $('#phaseTitle').textContent = `Phase ${state.phase} — ${phaseLabel(state.phase)}`;
  // basic weekly stat approximations
  const last7 = Date.now() - 7*24*3600*1000;
  let hentaiCount = state.relapses.filter(r=>r.t>last7).length;
  let intimacy = state.logs.filter(l=>l.intimacy && l.t>last7).length;
  let workouts = state.logs.filter(l=>l.workout && l.t>last7).length;
  $('#weeklySummary').textContent = `Hentai: ${hentaiCount} sessions • Intimacy: ${intimacy} • Workouts: ${workouts}`;
  // progress bar - pretend goal is 6 per week
  let prog = Math.min(100, Math.round((6 - hentaiCount)/6 * 100));
  $('#hentaiProg').style.width = prog + '%';
  $('#hentaiText').textContent = `${prog}% of target`;
}
function phaseLabel(p){
  switch(p){
    case 1: return 'Controlled Cut';
    case 2: return 'Transition';
    case 3: return 'Elimination';
    case 4: return 'Stabilization';
    default: return 'Phase';
  }
}
refreshDashboard();

// Quick today save
$('#saveToday').addEventListener('click', ()=>{
  const today = {
    id: uid(),
    t: Date.now(),
    noHentai: $('#noHentaiChk').checked,
    intimacy: $('#intimacyChk').checked,
    workout: $('#workoutChk').checked,
    protein: $('#proteinChk').checked,
    sleepOk: $('#sleepChk').checked
  };
  state.logs.push(today);
  save(state);
  refreshDashboard();
  alert('Saved today. Keep it tight.');
});

// Relapse logging
$('#logRelapse').addEventListener('click', ()=>{
  const trigger = prompt('Describe the trigger (short):') || 'unknown';
  const mood = prompt('Mood (short):') || '';
  const entry = { id: uid(), t: Date.now(), trigger, mood };
  state.relapses.push(entry);
  save(state);
  refreshRelapseList();
  refreshDashboard();
  alert('Relapse logged. Don\'t hide it — analyze it.');
});

function refreshRelapseList(){
  const ul = $('#relapseList');
  ul.innerHTML = '';
  state.relapses.slice().reverse().forEach(r=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${new Date(r.t).toLocaleString()}</strong><div class="muted">${r.trigger} • ${r.mood}</div>`;
    ul.appendChild(li);
  });
}
refreshRelapseList();

// Quick log form
$('#hUsed').addEventListener('change', (e)=> {
  if(e.target.value === 'yes') $('#hDetail').classList.remove('hidden'); else $('#hDetail').classList.add('hidden');
});
$('#submitLog').addEventListener('click', (ev)=>{
  ev.preventDefault();
  const used = $('#hUsed').value === 'yes';
  const entry = {
    id: uid(), t: Date.now(),
    hentai: used,
    hDur: parseInt($('#hDur').value||0),
    hMood: $('#hMood').value||'',
    intimacy: $('#logIntimacy').checked,
    workout: $('#logWorkout').checked,
    sleep: parseFloat($('#logSleep').value||0)
  };
  if(used){
    state.relapses.push({ id: uid(), t: Date.now(), trigger: entry.hMood || 'manual', mood: 'manual' });
  }
  state.logs.push(entry);
  save(state);
  refreshRelapseList();
  refreshDashboard();
  alert('Log saved.');
});

// Checkpoint button — simple mentor evaluation
$('#checkpointBtn').addEventListener('click', ()=>{
  runCheckpoint();
});

function runCheckpoint(){
  const last30 = Date.now() - 30*24*3600*1000;
  let r30 = state.relapses.filter(r=>r.t>last30).length;
  let logs30 = state.logs.filter(l=>l.t>last30);
  let workouts = logs30.filter(l=>l.workout).length;
  let intimacy = logs30.filter(l=>l.intimacy).length;
  // basic evaluations
  let msgs = [];
  if(r30 === 0) msgs.push("Zero relapses — nice. Don't get cocky.");
  else if(r30 <= 3) msgs.push("Relapses low. Progressing.");
  else msgs.push("Trash month. Relapses too many — examine triggers immediately.");
  if(workouts >= 9) msgs.push("Workout consistency solid.");
  else msgs.push("You missed training. Discipline lagging.");
  if(intimacy >= 6) msgs.push("Partner intimacy solid.");
  else msgs.push("Push for more partner connection.");
  alert("Checkpoint results:\\n- " + msgs.join("\\n- "));
}

// Progress chart (hentai over last 14 days)
function buildChart(){
  const ctx = document.getElementById('chartH').getContext('2d');
  // build fake last 14 days dataset
  const labels = [];
  const data = [];
  for(let i=13;i>=0;i--){
    const ts = Date.now() - i*24*3600*1000;
    labels.push(new Date(ts).toLocaleDateString());
    const count = state.relapses.filter(r=>{
      const d = new Date(r.t);
      const day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const target = new Date(new Date(ts).getFullYear(), new Date(ts).getMonth(), new Date(ts).getDate()).getTime();
      return day === target;
    }).length;
    data.push(count);
  }
  window.hChart = new Chart(ctx, {
    type:'bar',
    data:{ labels, datasets:[{ label:'Hentai sessions per day', data }]},
    options:{
      scales:{ y:{ beginAtZero:true, precision:0 } }
    }
  });
}
buildChart();

// Phys entries
$('#savePhys').addEventListener('click', (ev)=>{
  ev.preventDefault();
  const w = parseFloat($('#weight').value||0);
  const waist = parseFloat($('#waist').value||0);
  if(!w && !waist){ alert('Enter at least one value'); return; }
  const entry = { id: uid(), t: Date.now(), weight:w||null, waist:waist||null };
  state.phys.push(entry);
  save(state);
  refreshPhysList();
  alert('Saved.');
});
function refreshPhysList(){
  const ul = $('#physList');
  ul.innerHTML = '';
  state.phys.slice().reverse().forEach(p=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${new Date(p.t).toLocaleDateString()}</strong> ${p.waist?`Waist: ${p.waist}cm`:""} ${p.weight?`Weight: ${p.weight}kg`:""}`;
    ul.appendChild(li);
  });
}
refreshPhysList();

// reset
$('#resetData').addEventListener('click', ()=>{
  if(!confirm('Reset all local data? This cannot be undone.')) return;
  localStorage.removeItem(LS_KEY);
  location.reload();
});

// Service worker registration for PWA install/offline
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').then(()=>console.log('SW registered')).catch(()=>console.log('SW failed'));
}

// small utility
console.log('Starter PWA loaded. State:', state);
