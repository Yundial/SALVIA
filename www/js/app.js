// App principale: router, azioni, accesso, onboarding, home, chat, profilo.
const TMP = {}; // stato temporaneo dei form
const A = {};   // azioni (data-a)
const V = {};   // viste
let ROUTE = { name: "home", sub: "" };

function setPath(path, v) {
  if (path.startsWith("f.")) Path.set(TMP, path.slice(2), v);
  else { Path.set(S(), path, v); save(); }
}
function getPath(path) { return path.startsWith("f.") ? Path.get(TMP, path.slice(2)) : Path.get(S(), path); }
function go(to) { if (location.hash !== "#" + to) location.hash = to; else render(); }

// ---------- Rendering ----------
function render() {
  const app = $("#app");
  if (!Store.state) { app.innerHTML = V.auth(); return; }
  if (!S().onboarded) { app.innerHTML = V.onboarding(); return; }
  const [name, sub] = (location.hash.replace("#", "") || "home").split("/");
  ROUTE = { name, sub: sub || "" };
  if (Trainer.ensureWeek(S())) save();
  const view = V[name] || V.home;
  const full = ["chat", "session"].includes(name);
  app.innerHTML = full ? view(ROUTE.sub) : `<div class="screen">${view(ROUTE.sub)}</div>${nav(name)}${name === "profile" ? "" : `<button class="fab" data-a="go" data-to="chat" aria-label="Chat con il coach">${ICON.chat}</button>`}`;
  if (name === "chat") Chat.mount();
  if (name === "session") Session.mount();
}
function nav(active) {
  const items = [["home", "Home", ICON.home], ["food", "Alimentazione", ICON.food], ["train", "Allenamento", ICON.train], ["well", "Benessere", ICON.well], ["profile", "Profilo", ICON.user]];
  return `<nav class="nav">${items.map(([k, l, i]) => `<button class="${active === k ? "on" : ""}" data-a="go" data-to="${k}"><span class="ni">${i}</span>${l}</button>`).join("")}</nav>`;
}
const tabs = (base, list, cur) => `<div class="tabs">${list.map(([k, l]) => `<button class="tab ${cur === k ? "on" : ""}" data-a="go" data-to="${base}/${k}">${l}</button>`).join("")}</div>`;

// ---------- Eventi globali ----------
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]");
  if (!el) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el.dataset, el, e); }
});
document.addEventListener("input", e => {
  const el = e.target;
  if (el.dataset.bind) {
    let v = el.type === "checkbox" ? el.checked : el.value;
    if (el.dataset.type === "num") v = v === "" ? "" : +v;
    setPath(el.dataset.bind, v);
  }
});
document.addEventListener("submit", e => {
  const f = e.target;
  if (f.dataset.f && FORMS[f.dataset.f]) { e.preventDefault(); FORMS[f.dataset.f](Object.fromEntries(new FormData(f)), f); }
});
window.addEventListener("hashchange", () => { UI.closeSheet(true); render(); window.scrollTo(0, 0); });
const FORMS = {};

A.go = d => go(d.to);
A.back = () => history.length > 1 ? history.back() : go("home");
A.closeSheet = () => UI.closeSheet();
A.chipToggle = (d, el) => {
  const arr = [...(getPath(d.path) || [])];
  const v = d.num !== undefined || /^\d+$/.test(d.v) && d.path.match(/days|Days|hours|Hours/) ? +d.v : d.v;
  const i = arr.findIndex(x => String(x) === String(v));
  if (i >= 0) arr.splice(i, 1); else arr.push(v);
  setPath(d.path, arr); el.classList.toggle("on");
  if (/reminderHours/.test(d.path)) Notify.sync();
  if (el.dataset.rerender) render();
};
A.chipPick = (d, el) => {
  const v = /^\d+$/.test(d.v) && el.dataset.numeric !== undefined ? +d.v : d.v;
  setPath(d.path, v);
  el.parentElement.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c === el));
  if (el.dataset.rerender) render();
};
A.togglePath = (d, el) => {
  const v = !getPath(d.path); setPath(d.path, v);
  el.querySelector(".toggle").classList.toggle("on", v);
  if (/Reminder|reminder/.test(d.path)) Notify.sync();
  if (d.path === "profile.dance.enabled") A.danceToggleView();
  if (el.dataset.rerender !== undefined) render();
};
A.scalePick = (d, el) => {
  const box = el.closest("[data-scale]");
  setPath(box.dataset.scale, +d.v);
  box.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === el));
};

// ---------- Accesso ----------
V.auth = () => {
  const mode = TMP.authMode || "login";
  return `<div class="auth">
    <div class="logo">${ICON.leaf}</div>
    <div class="brand">Salvia</div>
    <p class="center muted">Il tuo coach di nutrizione, movimento e benessere.<br>Senza conteggi, senza giudizi.</p>
    ${/iPhone|iPad|iPod/.test(navigator.userAgent) && !window.navigator.standalone && !matchMedia("(display-mode: standalone)").matches ? `<div class="support soft mt2"><b>Su iPhone installa prima l'app:</b> tocca <b>Condividi → Aggiungi alla schermata Home</b>, poi apri Salvia dall'icona e crea lì il tuo account. Safari e l'icona hanno memorie separate: un account creato qui non sarà visibile dall'icona.</div>` : ""}
    <div class="card mt2">
      <div class="tabs"><button class="tab ${mode === "login" ? "on" : ""}" data-a="authMode" data-m="login">Accedi</button><button class="tab ${mode === "register" ? "on" : ""}" data-a="authMode" data-m="register">Crea account</button></div>
      <form data-f="${mode}">
        <label class="field"><span>Nome utente</span><input type="text" name="username" autocomplete="username" required></label>
        <label class="field"><span>Password</span><input type="password" name="password" autocomplete="${mode === "login" ? "current-password" : "new-password"}" required minlength="${mode === "register" ? 6 : 1}"></label>
        ${mode === "register" ? `<label class="field"><span>Ripeti password</span><input type="password" name="password2" required></label>` : ""}
        <label class="row small muted mb"><input type="checkbox" name="remember" checked> Resta collegata/o su questo dispositivo</label>
        <div id="authErr" class="small" style="color:#8d4a44"></div>
        <button class="btn block mt">${mode === "login" ? "Accedi" : "Crea il mio account"}</button>
      </form>
    </div>
    <p class="tiny muted center">I tuoi dati restano salvati in modo privato su questo dispositivo. Puoi esportarli o cancellarli in qualsiasi momento.</p>
  </div>`;
};
A.authMode = d => { TMP.authMode = d.m; render(); };
async function startSession(u, remember) {
  await Store.load(u.id);
  try { remember ? localStorage.setItem("salvia.session", u.id) : localStorage.removeItem("salvia.session"); } catch (e) { }
  sessionStorage.setItem("salvia.session", u.id);
  Notify.sync();
  if (!location.hash) location.hash = "home";
  render();
}
FORMS.login = async f => {
  try { const u = await Auth.login(f.username, f.password); await startSession(u, !!f.remember); }
  catch (e) { $("#authErr").textContent = e.message; }
};
FORMS.register = async f => {
  try {
    if (f.password !== f.password2) throw new Error("Le password non coincidono.");
    const u = await Auth.register(f.username, f.password);
    await startSession(u, !!f.remember);
    S().profile.name = f.username; save();
    render();
  } catch (e) { $("#authErr").textContent = e.message; }
};
A.logout = async () => {
  if (!(await UI.confirm("Uscire?", "Potrai rientrare con nome utente e password."))) return;
  await Store.save(true);
  try { localStorage.removeItem("salvia.session"); } catch (e) { }
  sessionStorage.removeItem("salvia.session");
  Store.reset(); location.hash = ""; render();
};

// ---------- Onboarding ----------
const WEEK_CHIPS = D.short.map((l, i) => [String(i), l]);
const ACT_OPTS = [["sedentaria", "Per lo più seduta/o"], ["leggera", "Leggera"], ["moderata", "Moderata"], ["attiva", "Attiva"], ["molto attiva", "Molto attiva"]];
const EXP_OPTS = [["principiante", "Principiante"], ["intermedio", "Intermedia/o"], ["avanzato", "Avanzata/o"]];
const PREF_OPTS = [["pesi", "Pesi"], ["corpo", "Corpo libero"], ["pilates", "Pilates"], ["yoga", "Yoga"], ["funzionale", "Funzionale"], ["cardio", "Cardio / tapis roulant"], ["mobilita", "Mobilità e stretching"]];
const EQUIP_OPTS = [["tappetino", "Tappetino"], ["elastici", "Elastici"], ["panca", "Panca o step"], ["sbarra", "Sbarra per trazioni"], ["bilanciere", "Bilanciere"], ["macchine", "Macchine (palestra)"], ["cavi", "Cavi (palestra)"]];
const GOAL_OPTS = [["composizione", "Migliorare la composizione corporea"], ["massa", "Aumentare la massa muscolare"], ["forza", "Migliorare la forza"], ["resistenza", "Migliorare la resistenza"], ["benessere", "Benessere generale"]];
const FOCUS_OPTS = [["glutei", "Glutei"], ["gambe", "Gambe"], ["addome", "Core e addome"], ["upper", "Parte superiore"]];
const DIET_OPTS = [["onnivora", "Onnivora"], ["vegetariana", "Vegetariana"], ["vegana", "Vegana"], ["pescetariana", "Pescetariana"]];
const ALL_OPTS = Diet.ALLERGENS.map(a => [a, a.charAt(0).toUpperCase() + a.slice(1)]);

function weightsEditor() {
  const ws = S().profile.weights || [];
  return `<div id="wEd">${ws.length ? ws.map((w, i) => `<div class="row mb"><select data-bind="profile.weights.${i}.type">${[["manubri", "Manubri"], ["kettlebell", "Kettlebell"], ["bilanciere", "Bilanciere"], ["cavigliere", "Cavigliere"]].map(([v, l]) => `<option value="${v}" ${w.type === v ? "selected" : ""}>${l}</option>`).join("")}</select>
    <input type="number" inputmode="decimal" step="0.5" min="0" style="width:90px" placeholder="kg" value="${esc(w.kg)}" data-bind="profile.weights.${i}.kg" data-type="num"><span class="small muted">kg</span>
    <input type="number" min="1" style="width:64px" value="${esc(w.qty || 1)}" data-bind="profile.weights.${i}.qty" data-type="num" title="Quantità"><span class="small muted">pz</span>
    <button class="icon-btn" style="width:36px;height:36px" data-a="wDel" data-i="${i}">${ICON.close}</button></div>`).join("") : `<p class="small muted">Nessun peso inserito: se non ne hai, le schede useranno corpo libero ed elastici.</p>`}
    <button class="btn light small" data-a="wAdd">${ICON.plus} Aggiungi un peso</button></div>`;
}
A.wAdd = () => { (S().profile.weights ||= []).push({ type: "manubri", kg: "", qty: 2 }); save(); $("#wEd").outerHTML = weightsEditor(); };
A.wDel = d => { S().profile.weights.splice(+d.i, 1); save(); $("#wEd").outerHTML = weightsEditor(); };

function danceBlock() {
  const p = S().profile; const dc = p.dance;
  return `${UI.toggle("profile.dance.enabled", dc.enabled, "Faccio lezioni di ballo", "Vengono considerate allenamenti veri e propri")}
  <div class="${dc.enabled ? "" : "hidden"}" id="danceOpts">
    <label class="field mt"><span>In quali giorni?</span>${UI.chips("profile.dance.days", WEEK_CHIPS, dc.days.map(String))}</label>
    <div class="row"><label class="field grow"><span>Orario</span><input type="time" value="${esc(dc.time)}" data-bind="profile.dance.time"></label>
    <label class="field grow"><span>Durata (min)</span><input type="number" value="${esc(dc.minutes)}" data-bind="profile.dance.minutes" data-type="num"></label></div>
  </div>`;
}
A.danceToggleView = () => { const el = $("#danceOpts"); if (el) el.classList.toggle("hidden", !S().profile.dance.enabled); };

function trainingQuestions() {
  const p = S().profile;
  return `<div class="card"><h3>Attività che già svolgi</h3><div class="mt">${danceBlock()}</div>
    ${UI.toggle("profile.treadmill", p.treadmill, "Ho un tapis roulant a casa", "Per camminata, camminata veloce o corsa")}</div>
  <div class="card"><h3>I pesi che possiedi</h3><p class="small muted">Tipo, carico e quantità: servono per proporre carichi realistici e progressioni con ciò che hai davvero.</p>${weightsEditor()}</div>
  <div class="card"><h3>Allenamento a casa</h3>
    <label class="field mt"><span>Livello di esperienza</span>${UI.chips("profile.experience", EXP_OPTS, p.experience, false)}</label>
    <label class="field"><span>Sessioni a casa a settimana (oltre al ballo)</span>${UI.chips("profile.days", [1, 2, 3, 4, 5].map(n => [String(n), String(n)]), String(p.days), false)}</label>
    <label class="field"><span>Tempo per sessione</span>${UI.chips("profile.minutes", [20, 30, 45, 60, 75].map(n => [String(n), n + " min"]), String(p.minutes), false)}</label>
    <label class="field"><span>Giorni in cui puoi allenarti</span>${UI.chips("profile.availableDays", WEEK_CHIPS, p.availableDays.map(String))}</label>
    <label class="field"><span>Orario abituale</span><input type="time" value="${esc(p.workoutTime)}" data-bind="profile.workoutTime"></label>
    <label class="field"><span>Tipologie che ti piacciono</span>${UI.chips("profile.trainingPrefs", PREF_OPTS, p.trainingPrefs)}</label>
    <label class="field"><span>Altra attrezzatura</span>${UI.chips("profile.equipment", EQUIP_OPTS, p.equipment)}</label>
  </div>`;
}

const OB_STEPS = [
  () => `<h1>Ciao! 🌿</h1><p class="muted">Qualche domanda per conoscerti. Puoi saltare ciò che preferisci e modificare tutto in seguito.</p>
    <label class="field mt2"><span>Come ti chiami?</span><input type="text" value="${esc(S().profile.name)}" data-bind="profile.name"></label>`,
  () => { const p = S().profile; return `<h2>Informazioni fisiche</h2><p class="muted small">Tutte facoltative. Peso e misure sono solo dati di contesto: non vengono usati per imporre restrizioni.</p>
    <div class="row mt"><label class="field grow"><span>Età</span><input type="number" value="${esc(p.age)}" data-bind="profile.age" data-type="num"></label>
    <label class="field grow"><span>Altezza (cm)</span><input type="number" value="${esc(p.height)}" data-bind="profile.height" data-type="num"></label></div>
    <label class="field"><span>Peso (facoltativo, kg)</span><input type="number" value="${esc(p.weight)}" data-bind="profile.weight" data-type="num"></label>
    <label class="field"><span>Sesso biologico (facoltativo)</span>${UI.chips("profile.sex", [["F", "Femminile"], ["M", "Maschile"], ["", "Preferisco non dirlo"]], p.sex, false)}</label>`; },
  () => `<h2>La tua giornata</h2><label class="field mt"><span>Livello di attività quotidiana (lavoro, spostamenti)</span>${UI.chips("profile.activity", ACT_OPTS, S().profile.activity, false)}</label>`,
  () => `<h2>Il tuo allenamento</h2><p class="muted small">Prima di creare la tua prima scheda ho bisogno di sapere cosa fai già e cosa hai a disposizione.</p>${trainingQuestions()}`,
  () => { const p = S().profile; return `<h2>Alimentazione</h2>
    <label class="field mt"><span>Stile alimentare</span>${UI.chips("profile.diet", DIET_OPTS, p.diet, false)}</label>
    <label class="field"><span>Allergie e intolleranze</span>${UI.chips("profile.allergies", ALL_OPTS, p.allergies)}</label>
    <label class="field"><span>Alimenti che non ti piacciono (separati da virgola)</span><input type="text" value="${esc(p.dislikes)}" data-bind="profile.dislikes"></label>
    <label class="field"><span>Altre esigenze alimentari</span><input type="text" value="${esc(p.needs)}" data-bind="profile.needs" placeholder="es. pranzo spesso fuori casa"></label>
    <div class="row">${["colazione", "pranzo", "spuntino", "cena"].map(s => `<label class="field grow"><span>${SLOT_LABEL[s]}</span><input type="time" value="${esc(p.mealTimes[s])}" data-bind="profile.mealTimes.${s}"></label>`).join("")}</div>
    <label class="field"><span>Giorni con poco tempo per cucinare</span>${UI.chips("profile.busyDays", WEEK_CHIPS, p.busyDays.map(String))}</label>`; },
  () => { const p = S().profile; return `<h2>Sonno e stress</h2>
    <label class="field mt"><span>Qualità del sonno di solito</span>${UI.scale("profile.sleepQuality", p.sleepQuality, ["Scarsa", "Così così", "Discreta", "Buona", "Ottima"])}</label>
    <label class="field"><span>Livello di stress di solito</span>${UI.scale("profile.stress", p.stress, ["Basso", "Lieve", "Medio", "Alto", "Molto alto"])}</label>`; },
  () => { const p = S().profile; return `<h2>I tuoi obiettivi</h2>
    <label class="field mt"><span>Cosa vorresti migliorare?</span>${UI.chips("profile.goals", GOAL_OPTS, p.goals)}</label>
    <label class="field"><span>Zone su cui concentrarti</span>${UI.chips("profile.focus", FOCUS_OPTS, p.focus)}</label>`; },
  () => { const st = S().settings; return `<h2>Come vuoi usare l'app</h2>
    <div class="card flat">${UI.toggle("settings.foodTracking", st.foodTracking, "Diario alimentare dettagliato", "Disattiva per segnare solo i pasti, senza alimenti e quantità")}
    ${UI.toggle("settings.noNumbers", st.noNumbers, "Modalità senza numeri", "Nasconde grammi e valori nutrizionali: solo equilibrio e varietà")}
    ${UI.toggle("settings.showWaterGoal", st.showWaterGoal, "Mostra un obiettivo di idratazione", "Puoi personalizzarlo o tenerlo nascosto")}</div>
    <div class="card flat"><h3>Intelligenza artificiale (facoltativa)</h3><p class="small muted">Per foto dei piatti, chat e piani personalizzati serve una chiave API gratuita di Google Gemini (aistudio.google.com) o di Anthropic. Puoi aggiungerla dopo dal Profilo.</p>
    <label class="field"><span>Chiave API</span><input type="password" value="${esc(st.aiKey)}" data-bind="settings.aiKey" placeholder="Incolla qui la chiave"></label>
    ${UI.chips("settings.aiProvider", [["gemini", "Google Gemini"], ["anthropic", "Anthropic Claude"]], st.aiProvider, false)}</div>`; },
];
V.onboarding = () => {
  const i = TMP.ob || 0;
  return `<div class="screen" style="padding-bottom:40px"><div class="progress"><div style="width:${((i + 1) / OB_STEPS.length) * 100}%"></div></div>
    ${OB_STEPS[i]()}
    <div class="ob-foot">${i > 0 ? `<button class="btn beige grow" data-a="obPrev">Indietro</button>` : ""}<button class="btn grow" data-a="obNext">${i === OB_STEPS.length - 1 ? "Crea il mio percorso" : "Avanti"}</button></div></div>`;
};
A.obPrev = () => { TMP.ob = Math.max(0, (TMP.ob || 0) - 1); render(); window.scrollTo(0, 0); };
A.obNext = () => {
  const i = TMP.ob || 0;
  if (i === 3) { const bad = (S().profile.weights || []).some(w => !(+w.kg > 0)); if (bad) { UI.toast("Indica il carico (kg) di ogni peso, oppure rimuovilo."); return; } S().profile.trainingSetupDone = true; }
  if (i < OB_STEPS.length - 1) { TMP.ob = i + 1; render(); window.scrollTo(0, 0); return; }
  buildProgram();
  S().mealPlan = Planner.week(S().profile, S().program);
  S().onboarded = true; save(); TMP.ob = 0;
  location.hash = "home"; render();
  UI.toast("Il tuo percorso è pronto 🌿");
};
function programParams() {
  const p = S().profile;
  const equipment = [...new Set(["nessuna", ...p.equipment, ...(p.treadmill ? ["tapis"] : []), ...(p.weights || []).filter(w => +w.kg > 0).map(w => w.type)])];
  return {
    experience: p.experience, sessions: +p.days, minutes: +p.minutes, equipment, prefs: p.trainingPrefs, focus: p.focus, goals: p.goals,
    dance: p.dance.enabled ? p.dance.days.map(d => ({ day: +d, time: p.dance.time, minutes: +p.dance.minutes })) : [],
    availableDays: p.availableDays.map(Number), weights: (p.weights || []).filter(w => +w.kg > 0)
  };
}
function buildProgram() {
  S().program = Trainer.build(programParams());
  S().week = Trainer.makeWeek(S().program);
  save();
}

// ---------- Home ----------
function greeting() { const h = new Date().getHours(); return h < 6 ? "Buonanotte" : h < 13 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera"; }
function todayMeals() { return S().diary[D.key()] || []; }
function waterToday(k = D.key()) { return (S().water[k] || []).reduce((a, w) => a + w.ml, 0); }
function planToday() { const mp = S().mealPlan; if (!mp) return null; return mp.days.find(d => d.day === D.dow(D.key())); }
function nextMeal() {
  const day = planToday(); if (!day) return null;
  const now = D.toMin(D.hm());
  const logged = new Set(todayMeals().map(m => m.fromPlan));
  return day.meals.find(m => D.toMin(m.time) >= now - 45 && !logged.has(D.key() + m.slot + m.recipe.id)) || null;
}
function dailyTip() {
  const tc = S().tipCache;
  if (tc && tc.date === D.key()) return tc.text;
  const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  return TIPS[doy % TIPS.length];
}
let tipTried = "";
async function refreshAITip() {
  if (!AI.configured() || S().tipCache?.date === D.key() || tipTried === D.key() || location.hash.indexOf("chat") >= 0) return;
  tipTried = D.key();
  try {
    const t = await AI.guarded({ system: Chat.system(), messages: [{ role: "user", text: "Scrivi un solo suggerimento quotidiano personalizzato per oggi (massimo 2 frasi, tono caldo, niente elenco), basato sul mio profilo, sul programma di oggi e sui check-in recenti." }], maxTokens: 300 });
    S().tipCache = { date: D.key(), text: t.trim() }; save();
    const el = $("#tipText"); if (el) el.innerHTML = UI.md(t);
  } catch (e) { }
}

V.home = () => {
  const st = S(), p = st.profile, k = D.key(), d = D.dow(k);
  const meals = todayMeals(), water = waterToday(), ci = st.checkins[k];
  const todaySessions = st.week?.days[d] || [];
  const nm = nextMeal();
  const glass = st.settings.defaultGlass;
  const glasses = Math.round(water / glass);
  const goalG = Math.max(1, Math.round(st.settings.waterGoalMl / glass));
  const weekDone = Object.values(st.week?.days || {}).flat().filter(s => s.status === "done").length;
  const weekPlanned = Object.values(st.week?.days || {}).flat().length;
  const ciCount = [...Array(7).keys()].filter(i => st.checkins[D.add(k, -i)]).length;
  const variety = Nutri.varietyWeek(st.diary);
  const advice = Trainer.recoveryAdvice(st, k);
  setTimeout(refreshAITip, 50);
  const moods = ["😔", "😕", "😐", "🙂", "😄"];
  return `<div class="topbar greet"><div><h1>${greeting()}${p.name ? ", " + esc(p.name) : ""}</h1><div class="sub">${D.nice(k)}</div></div><button class="icon-btn" data-a="go" data-to="chat">${ICON.chat}</button></div>
  <div class="card sage"><div class="kicker">Il pensiero di oggi</div><div class="tip mt" id="tipText">${UI.md(dailyTip())}</div></div>
  <div class="card"><div class="card-title"><h3>La tua giornata</h3></div>
    <div class="quick">
      <div class="q" data-a="go" data-to="food/diario"><b>${meals.length}</b>pasti</div>
      <div class="q" data-a="go" data-to="train/calendario"><b>${todaySessions.length ? Trainer.KIND_ICON[todaySessions[0].kind] : "☁️"}</b>${todaySessions.length ? (todaySessions.every(s => s.status === "done") ? "fatto" : "in programma") : "recupero"}</div>
      <div class="q" data-a="go" data-to="well/acqua"><b>${glasses}</b>bicchieri</div>
      <div class="q" data-a="go" data-to="well/checkin"><b>${ci ? moods[ci.mood - 1] : "·"}</b>check-in</div>
    </div></div>
  ${advice.length ? `<div class="support soft">${advice.map(esc).join("<br>")}</div>` : ""}
  <div class="card"><div class="card-title"><h3>🍽️ Prossimo pasto</h3><button class="link" data-a="go" data-to="food/piano">Piano</button></div>
    ${nm ? `<div class="meal" data-a="openPlanMeal" data-day="${d}" data-slot="${nm.slot}" data-rid="${esc(nm.recipe.id)}"><div class="meal-head"><div><div class="kicker">${SLOT_LABEL[nm.slot]} · ${nm.time}${nm.note ? " · " + esc(nm.note) : ""}</div><b>${esc(nm.recipe.name)}</b></div>${UI.bal(Nutri.balance(nm.recipe.ingredients))}</div></div>
      <div class="row"><button class="btn light small grow" data-a="eatPlanned" data-day="${d}" data-slot="${nm.slot}" data-rid="${esc(nm.recipe.id)}">L'ho mangiato</button><button class="btn beige small grow" data-a="addMeal" data-slot="${nm.slot}" data-off="1">Ho mangiato altro</button></div>`
      : st.mealPlan ? `<p class="muted small">Per oggi i pasti del piano sono passati. Buon riposo 🌙</p>` : `<p class="muted small">Non hai ancora un piano settimanale.</p><button class="btn light small" data-a="genPlan">Crea il piano</button>`}
  </div>
  <div class="card"><div class="card-title"><h3>🏃 Oggi</h3><button class="link" data-a="go" data-to="train/calendario">Calendario</button></div>
    ${todaySessions.length ? todaySessions.map(s => sessionRow(s, d)).join("") + `<button class="link small" data-a="dayMenu" data-d="${d}">+ Aggiungi o cambia attività</button>` : `<p class="muted small">Giorno di recupero. Una passeggiata o qualche minuto di mobilità, se ti va.</p>${st.week ? `<button class="btn light small" data-a="dayMenu" data-d="${d}">Fai un allenamento alternativo</button>` : ""}`}
  </div>
  <div class="card"><div class="card-title"><h3>💧 Idratazione</h3><button class="link" data-a="go" data-to="well/acqua">Storico</button></div>
    <div class="row between"><div class="drops">${Array.from({ length: Math.max(goalG, glasses) }, (_, i) => dropSvg(i < glasses)).join("")}</div></div>
    <div class="row mt"><button class="btn light small grow" data-a="addWater" data-ml="${glass}">${ICON.plus} Bicchiere (${glass} ml)</button>${!nn() ? `<span class="small muted">${(water / 1000).toFixed(2).replace(".", ",")} l${st.settings.showWaterGoal ? " di " + (st.settings.waterGoalMl / 1000).toFixed(1).replace(".", ",") : ""}</span>` : ""}</div>
  </div>
  <div class="card"><div class="card-title"><h3>💚 Come stai?</h3>${ci ? `<button class="link" data-a="go" data-to="well/checkin">Modifica</button>` : ""}</div>
    ${ci ? `<p class="small">Umore ${moods[ci.mood - 1]} · energia ${ci.energy}/5 · sonno ${ci.sleep}/5 · stress ${ci.stress}/5</p>` : `<div class="mood">${moods.map((m, i) => `<button data-a="quickMood" data-v="${i + 1}">${m}</button>`).join("")}</div><p class="small muted mt">Un check-in di 30 secondi, senza giudizi.</p>`}
  </div>
  <div class="card"><div class="card-title"><h3>📈 La tua settimana</h3><button class="link" data-a="go" data-to="well/progressi">Progressi</button></div>
    <div class="weekdots">${D.short.map((l, i) => { const ss = st.week?.days[i] || []; const done = ss.length && ss.every(s => s.status === "done"); return `<div><i class="${done ? "done" : ss.length ? "plan" : ""} ${i === d ? "today" : ""}"></i>${l}</div>`; }).join("")}</div>
    <p class="small muted mt">${weekDone} di ${weekPlanned} attività completate · ${ciCount} check-in${st.settings.foodTracking ? " · " + (nn() ? (variety.foods >= 15 ? "bella varietà alimentare" : "varietà in crescita") : variety.foods + " alimenti diversi") : ""}</p>
  </div>
  <div class="card beige" data-a="go" data-to="food/liberta" style="cursor:pointer"><div class="kicker">La mia libertà alimentare</div><p class="tip" style="margin:.4em 0 0">Una cena fuori, una festa, una voglia? Raccontamela: ti aiuto a viverla con serenità.</p></div>`;
};
function sessionRow(s, d) {
  return `<div class="meal" data-a="openSession" data-id="${s.id}"><div class="meal-head"><div><div class="kicker">${Trainer.KIND_ICON[s.kind]} ${Trainer.KIND_LABEL[s.kind]}${s.time ? " · " + s.time : ""} · ${s.minutes} min</div><b>${esc(s.title)}</b></div>
    <span class="tag ${s.status === "done" ? "" : s.status === "skipped" ? "beige" : "accent"}">${s.status === "done" ? "Fatto ✓" : s.status === "skipped" ? "Saltato" : "Previsto"}</span></div></div>`;
}
A.quickMood = d => { TMP.ci = { ...(S().checkins[D.key()] || {}), mood: +d.v }; go("well/checkin"); };
A.addWater = d => { (S().water[D.key()] ||= []).push({ t: Date.now(), ml: +d.ml }); save(); render(); UI.toast("Fatto 💧"); };

// ---------- Profilo ----------
V.profile = () => {
  const st = S(), p = st.profile, s = st.settings;
  const c = AI.cfg();
  return `<div class="topbar"><h1>Profilo</h1></div>
  <div class="card sage"><div class="row"><div class="logo" style="width:56px;height:56px;margin:0">${ICON.leaf}</div><div class="grow"><h2>${esc(p.name || "Il tuo profilo")}</h2><div class="small muted">${[p.age && p.age + " anni", p.height && p.height + " cm", p.experience].filter(Boolean).map(esc).join(" · ")}</div></div></div></div>
  <div class="card"><h3 class="mb">Informazioni personali</h3>
    ${[["dati", "Dati fisici e attività"], ["allenamento", "Ballo, pesi e allenamento a casa"], ["alimentazione", "Alimentazione, allergie e orari"], ["obiettivi", "Obiettivi, sonno e stress"], ["pro", "Indicazioni del professionista"]].map(([k, l]) => `<div class="list-item" data-a="editProfile" data-k="${k}"><span>${l}</span>${ICON.next.replace("<svg", '<svg width="18" height="18"')}</div>`).join("")}
  </div>
  <div class="card"><h3>Preferenze</h3>
    ${UI.toggle("settings.foodTracking", s.foodTracking, "Diario alimentare dettagliato", "Disattiva per segnare i pasti senza alimenti e quantità")}
    ${UI.toggle("settings.noNumbers", s.noNumbers, "Modalità senza numeri", "Niente grammi né valori nutrizionali: solo equilibrio e varietà")}
    ${UI.toggle("settings.showWaterGoal", s.showWaterGoal, "Mostra obiettivo idratazione")}
    <label class="field mt"><span>Obiettivo idratazione indicativo (ml)</span><input type="number" step="100" value="${s.waterGoalMl}" data-bind="settings.waterGoalMl" data-type="num"></label>
    ${UI.toggle("settings.waterReminders", s.waterReminders, "Promemoria acqua", "Alle " + s.reminderHours.join(", ") + " — facoltativi")}
    ${UI.toggle("settings.checkinReminder", s.checkinReminder, "Promemoria check-in serale", "Alle " + s.checkinHour)}
    ${Notify.native() ? "" : `<button class="btn light small block mt mb" data-a="icsSheet">📅 Promemoria su iPhone nel Calendario</button>`}
    ${UI.toggle("settings.bodyTracking", s.bodyTracking, "Misurazioni e foto corporee", "Private e facoltative, disattivate per impostazione predefinita")}
  </div>
  <div class="card"><h3>Intelligenza artificiale</h3><p class="small muted">${AI.configured() ? "✅ Configurata (" + (c.provider === "anthropic" ? "Anthropic" : "Gemini") + ")" : "Non configurata: foto dei piatti, chat e piani AI richiedono una chiave API. Le altre funzioni funzionano anche senza."}</p>
    <label class="field"><span>Servizio</span>${UI.chips("settings.aiProvider", [["gemini", "Google Gemini"], ["anthropic", "Anthropic Claude"]], s.aiProvider, false)}</label>
    <label class="field"><span>Chiave API</span><input type="password" value="${esc(s.aiKey)}" data-bind="settings.aiKey" placeholder="Incolla la chiave"></label>
    <label class="field"><span>Modello (facoltativo)</span><input type="text" value="${esc(s.aiModel)}" data-bind="settings.aiModel" placeholder="${AI.DEFAULT_MODEL[s.aiProvider]}"></label>
    ${UI.toggle("settings.chatMemory", s.chatMemory, "Il coach ricorda le conversazioni", "Salva lo storico della chat su questo dispositivo")}
    <div class="row mt"><button class="btn light small grow" data-a="testAI">Prova la connessione</button><button class="btn beige small grow" data-a="coachMemory">Memoria del coach</button></div>
    <p class="tiny muted mt">Le richieste AI inviano al servizio scelto solo il testo/foto della richiesta e un riepilogo del profilo.</p>
  </div>
  <div class="card"><h3>Privacy e dati</h3>
    <div class="list-item" data-a="exportData"><span>Esporta i miei dati (backup)</span></div>
    <div class="list-item" data-a="importData"><span>Importa un backup</span></div>
    <div class="list-item" data-a="changePw"><span>Cambia password</span></div>
    <div class="list-item" data-a="wipeData"><span style="color:#8d4a44">Cancella tutti i miei dati</span></div>
    <div class="list-item" data-a="deleteAccount"><span style="color:#8d4a44">Elimina account</span></div>
  </div>
  <button class="btn beige block" data-a="logout">Esci</button>
  <p class="tiny muted center mt2">Salvia offre informazioni generali di benessere e non sostituisce medici, dietisti o psicologi.<br>Numero Verde SOS Disturbi Alimentari: 800 180 969</p>`;
};
const PROFILE_FORMS = {
  dati: ["Dati fisici e attività", () => OB_STEPS[1]().replace(/<h2>.*?<\/h2>/, "") + OB_STEPS[2]().replace(/<h2>.*?<\/h2>/, "")],
  allenamento: ["Ballo, pesi e allenamento", () => trainingQuestions() + `<label class="field"><span>Zone su cui concentrarti</span>${UI.chips("profile.focus", FOCUS_OPTS, S().profile.focus)}</label><button class="btn block" data-a="rebuildFromProfile">Aggiorna il programma con questi dati</button>`],
  alimentazione: ["Alimentazione", () => OB_STEPS[4]().replace(/<h2>.*?<\/h2>/, "")],
  obiettivi: ["Obiettivi e benessere", () => OB_STEPS[6]().replace(/<h2>.*?<\/h2>/, "") + OB_STEPS[5]().replace(/<h2>.*?<\/h2>/, "")],
  pro: ["Indicazioni del professionista", () => `<p class="small muted">Se segui un percorso con un dietista, nutrizionista o medico, puoi annotare qui le indicazioni concordate. L'AI le userà in modo invisibile per costruire il piano, senza mostrarti contatori.</p>
    ${UI.toggle("profile.proAgreed", S().profile.proAgreed, "Ho indicazioni concordate con un professionista")}
    <label class="field mt"><span>Indicazioni</span><textarea data-bind="profile.proNotes" placeholder="es. porzioni, fabbisogni, alimenti da privilegiare">${esc(S().profile.proNotes)}</textarea></label>`]
};
A.editProfile = d => {
  const [t, f] = PROFILE_FORMS[d.k];
  UI.sheet(t, f() + `<button class="btn light block mt" data-a="closeSheet">Fatto</button>`, { onClose: () => render() });
};
A.rebuildFromProfile = async () => {
  if ((S().profile.weights || []).some(w => !(+w.kg > 0))) { UI.toast("Indica il carico di ogni peso."); return; }
  if (S().program && !(await UI.confirm("Aggiornare il programma?", "Creo un nuovo programma settimanale con i dati aggiornati. Lo storico degli allenamenti resta salvato.", "Aggiorna"))) return;
  S().profile.trainingSetupDone = true; buildProgram(); UI.closeSheet(true); go("train/calendario"); UI.toast("Programma aggiornato");
};
A.testAI = async (d, el) => {
  el.disabled = true; el.textContent = "Verifico…";
  try { await AI.raw({ system: "Rispondi solo con: ok", messages: [{ role: "user", text: "test" }], maxTokens: 20 }); UI.toast("Connessione riuscita ✅"); }
  catch (e) { UI.toast(AI.errMsg(e), 5000); }
  render();
};
A.coachMemory = () => {
  const notes = S().coachNotes;
  UI.sheet("Memoria del coach", `<p class="small muted">Il coach ricorda queste note (puoi anche scrivergli in chat "ricorda che…").</p>
    ${notes.map((n, i) => `<div class="result"><span>${esc(n)}</span><button class="link" data-a="delNote" data-i="${i}">Elimina</button></div>`).join("") || `<p class="muted small">Nessuna nota.</p>`}
    <form data-f="addNote" class="row mt"><input type="text" name="note" placeholder="Aggiungi una nota" class="grow"><button class="btn small">Aggiungi</button></form>
    <p class="small muted mt">Messaggi salvati in chat: ${S().chat.length}</p><button class="btn danger small" data-a="clearChat">Cancella lo storico della chat</button>`);
};
FORMS.addNote = f => { if (f.note?.trim()) { S().coachNotes.push(f.note.trim()); save(); } A.coachMemory(); };
A.delNote = d => { S().coachNotes.splice(+d.i, 1); save(); A.coachMemory(); };
A.clearChat = async () => { if (await UI.confirm("Cancellare la chat?", "Lo storico delle conversazioni verrà eliminato.", "Cancella", true)) { S().chat = []; save(); UI.toast("Chat cancellata"); } };
A.exportData = async () => {
  const data = await Store.exportAll();
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const name = "salvia-backup-" + D.key() + ".json";
  try {
    const file = new File([blob], name, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Backup Salvia" }); return; }
  } catch (e) { }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  UI.toast("Backup esportato");
};
A.importData = () => {
  const i = document.createElement("input"); i.type = "file"; i.accept = "application/json,.json";
  i.onchange = async () => {
    try { const data = JSON.parse(await i.files[0].text()); if (!(await UI.confirm("Importare il backup?", "I dati attuali verranno sostituiti da quelli del backup.", "Importa"))) return; await Store.importAll(data); render(); UI.toast("Backup importato"); }
    catch (e) { UI.toast(e.message); }
  };
  i.click();
};
A.changePw = () => UI.sheet("Cambia password", `<form data-f="changePw"><label class="field"><span>Password attuale</span><input type="password" name="old" required></label><label class="field"><span>Nuova password</span><input type="password" name="nw" required minlength="6"></label><div id="pwErr" class="small" style="color:#8d4a44"></div><button class="btn block">Salva</button></form>`);
FORMS.changePw = async f => { try { await Auth.changePassword(Store.uid, f.old, f.nw); UI.closeSheet(); UI.toast("Password aggiornata"); } catch (e) { $("#pwErr").textContent = e.message; } };
A.wipeData = async () => { if (await UI.confirm("Cancellare tutti i dati?", "Diario, piani, allenamenti, check-in, foto e chat verranno eliminati definitivamente. L'account resta.", "Cancella tutto", true)) { await Store.wipeData(); render(); UI.toast("Dati cancellati"); } };
A.deleteAccount = async () => {
  if (!(await UI.confirm("Eliminare l'account?", "Account e tutti i dati verranno eliminati definitivamente da questo dispositivo.", "Elimina", true))) return;
  await Auth.removeUser(Store.uid);
  try { localStorage.removeItem("salvia.session"); } catch (e) { }
  sessionStorage.removeItem("salvia.session"); Store.reset(); location.hash = ""; render();
};

// ---------- Chat: Wellness Assistant ----------
const Chat = {
  pendingImage: null, busy: false,
  system(extra = "") {
    const st = S(), p = st.profile, k = D.key(), d = D.dow(k);
    const ci7 = [...Array(7).keys()].map(i => st.checkins[D.add(k, -i)]).filter(Boolean);
    const avg = f => ci7.length ? (ci7.reduce((a, c) => a + (+c[f] || 0), 0) / ci7.length).toFixed(1) : "n.d.";
    const week = st.week ? D.days.map((n, i) => n + ": " + ((st.week.days[i] || []).map(s => s.title + (s.time ? " " + s.time : "") + " [" + s.status + "]").join(", ") || "recupero")).join("; ") : "nessun programma";
    const plan = planToday();
    const logs = st.logs.slice(-3).map(l => l.date + " " + l.title + (l.rpe ? " (sforzo " + l.rpe + "/10)" : "")).join("; ");
    const flag = st.safety.lastFlag && Date.now() - st.safety.lastFlag < 14 * 864e5 ? "\nATTENZIONE: di recente l'utente ha espresso disagio nel rapporto con il cibo. Massima delicatezza, nessuna indicazione quantitativa o restrittiva." : "";
    return AI.RULES + `
DATI UTENTE (usali per personalizzare, senza elencarli):
- Nome: ${p.name || "n.d."}; età: ${p.age || "n.d."}; altezza: ${p.height || "n.d."} cm${p.weight ? "; peso (solo contesto): " + p.weight + " kg" : ""}; attività quotidiana: ${p.activity}; esperienza: ${p.experience}.
- Obiettivi: ${p.goals.join(", ")}; focus: ${p.focus.join(", ") || "nessuno"}.
- Si allena a CASA (non frequenta palestre). Ballo: ${p.dance.enabled ? p.dance.days.map(x => D.days[x]).join(" e ") + " alle " + p.dance.time + " per " + p.dance.minutes + " min (allenamento vero)" : "no"}. Tapis roulant: ${p.treadmill ? "sì" : "no"}. Pesi: ${(p.weights || []).map(w => w.qty + "× " + w.type + " " + w.kg + " kg").join(", ") || "nessuno"}. Altra attrezzatura: ${p.equipment.join(", ")}. Sessioni a casa/settimana: ${p.days} da ${p.minutes} min.
- Settimana di allenamento: ${week}. Oggi è ${D.days[d]}.
- Ultimi allenamenti: ${logs || "nessuno"}.
- Alimentazione: ${p.diet}; allergie/intolleranze: ${p.allergies.join(", ") || "nessuna"}; non graditi: ${p.dislikes || "nessuno"}; esigenze: ${p.needs || "nessuna"}; orari: ${Object.entries(p.mealTimes).map(([a, b]) => a + " " + b).join(", ")}.
- Piano di oggi: ${plan ? plan.meals.map(m => m.slot + ": " + m.recipe.name).join("; ") : "nessuno"}.
- Check-in ultimi 7 giorni (1-5): umore ${avg("mood")}, energia ${avg("energy")}, sonno ${avg("sleep")}, stress ${avg("stress")}.
- ${st.settings.noNumbers ? "Modalità senza numeri ATTIVA: evita grammi e valori nutrizionali, usa indicazioni qualitative." : ""}
${p.proAgreed && p.proNotes ? "- Indicazioni concordate con il professionista (usale in modo invisibile, non mostrare contatori): " + p.proNotes : ""}
${st.coachNotes.length ? "- Note che l'utente ti ha chiesto di ricordare: " + st.coachNotes.join(" | ") : ""}${flag}
${extra}`;
  },
  suggestions: ["Oggi mi sento particolarmente stanca, come posso organizzare la giornata?", "Ho mangiato più dolci del solito e mi sento in colpa.", "Mi aiuti a organizzare una scheda per allenare i glutei?", "Mi spieghi cosa significano questi valori delle analisi?", "Domani ho una cena fuori, come posso organizzare la mia giornata senza rinunciare a nulla?", "Quali esercizi posso fare oggi se ho poco tempo?", "Vorrei migliorare la mia alimentazione, da dove posso iniziare?", "Come posso migliorare la qualità del mio sonno?"],
  msgHtml(m) {
    return `<div class="msg ${m.role}">${m.imageUrl ? `<img src="${m.imageUrl}" alt="">` : ""}${m.role === "assistant" ? UI.md(m.text) : esc(m.text).replace(/\n/g, "<br>")}${m.card ? Safety.card(m.card) : ""}${m.retry ? `<button class="btn light small mt" data-a="chatRetry" data-t="${esc(m.retry)}">↻ Riprova</button>` : ""}</div>`;
  },
  mount() {
    const l = $("#chatList"); if (l) l.scrollTop = l.scrollHeight;
    const ta = $("#chatInput");
    if (ta) {
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 700) { e.preventDefault(); A.chatSend(); } });
      ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(140, ta.scrollHeight) + "px"; });
    }
  },
  offline(text, level) {
    const t = text.toLowerCase();
    if (level >= 2) return "Grazie per avermelo detto. Non c'è niente da compensare, recuperare o correggere: il tuo corpo ha bisogno di nutrimento ogni giorno, anche dopo un pasto più abbondante. Il prossimo pasto puoi farlo come al solito, quando hai fame.\n\nSe questi pensieri ti fanno soffrire spesso, parlarne con un professionista esperto in disturbi alimentari può aiutarti davvero: il Numero Verde SOS Disturbi Alimentari 800 180 969 è gratuito e anonimo.";
    if (level === 1 || /dolc|colpa|pizza|cena fuori|festa|aperitiv/.test(t)) return "Un pasto più ricco o qualche dolce in più fanno parte di un'alimentazione serena: l'equilibrio si costruisce nelle settimane, non nel singolo pasto.\n- Non serve saltare o ridurre il pasto successivo.\n- Torna semplicemente alla tua routine quando arriva il momento del prossimo pasto.\n- Se ti va, nota come ti senti, con curiosità e senza giudizio.";
    if (/poco tempo|veloce|rapid/.test(t)) return "Con poco tempo una sessione breve vale comunque! Nella sezione Allenamento trovi **Ho poco tempo**: scegli 10, 15 o 20 minuti e la zona su cui lavorare, e ti preparo una sessione pronta.";
    if (/sonno|dormi/.test(t)) return "Per dormire meglio:\n- orari regolari, anche nel weekend\n- luce naturale al mattino\n- schermi meno luminosi e attività tranquille nell'ultima ora\n- camera fresca e buia\n- caffeina preferibilmente entro il primo pomeriggio.";
    if (/recuper|dolor|stanc/.test(t)) return "Il recupero è parte dell'allenamento: sonno, pasti completi (con proteine e carboidrati) e giorni più leggeri aiutano i muscoli ad adattarsi. Se oggi ti senti stanca puoi usare **Versione leggera** o **Trasforma in recupero** sulla sessione del giorno.";
    if (/equilibr|pasto|mangiare meglio|alimentazione/.test(t)) return "Un modo semplice per comporre pasti completi è pensare a quattro elementi: una fonte proteica, un carboidrato, verdura o frutta e un po' di grassi buoni. Non servono numeri: aggiungere ciò che manca è già un grande passo.";
    return "Per conversare liberamente con me serve configurare l'intelligenza artificiale in **Profilo → Intelligenza artificiale** (basta una chiave gratuita di Google Gemini). Nel frattempo posso aiutarti su sonno, recupero, poco tempo, pasti equilibrati e occasioni speciali.";
  }
};
V.chat = () => {
  const msgs = S().chat;
  return `<div class="chat-screen"><div class="chat-head"><button class="icon-btn" data-a="back">${ICON.back}</button><div class="grow"><h2>Wellness Assistant</h2><div class="tiny muted">${AI.configured() ? "Nutrizione · allenamento · benessere" : "AI non configurata: risposte di base"}</div></div><button class="icon-btn" data-a="coachMemory" title="Memoria">${ICON.user}</button></div>
    <div class="chat-list" id="chatList">${msgs.length ? msgs.map(Chat.msgHtml).join("") : `<div class="msg assistant">${UI.md(`Ciao${S().profile.name ? " " + esc(S().profile.name) : ""}! Sono il tuo coach di benessere. Puoi chiedermi qualsiasi cosa su alimentazione, allenamento, sonno, stress o organizzazione della giornata. Puoi anche mandarmi una foto di un piatto o di un esercizio. 🌿`)}</div>`}</div>
    <div class="suggest">${Chat.suggestions.map(s => `<span class="chip" data-a="chatSuggest" data-t="${esc(s)}">${esc(s)}</span>`).join("")}</div>
    <div id="chatImgPrev" class="${Chat.pendingImage ? "" : "hidden"}" style="padding:0 16px 8px">${Chat.pendingImage ? `<span class="tag">📷 Foto allegata</span> <button class="link small" data-a="chatImgClear">rimuovi</button>` : ""}</div>
    <div class="chat-input"><button class="icon-btn" data-a="chatImg" aria-label="Foto">${ICON.cam}</button><textarea id="chatInput" rows="1" placeholder="Scrivi un messaggio…"></textarea><button class="icon-btn" style="background:var(--sage-d);color:#fff" data-a="chatSend" aria-label="Invia">${ICON.send}</button></div></div>`;
};
A.chatRetry = (d, el) => { el.remove(); $("#chatInput").value = d.t; A.chatSend(); };
A.chatSuggest = d => { $("#chatInput").value = d.t; $("#chatInput").focus(); };
A.chatImg = async () => {
  const f = await Img.pick({ camera: false }); if (!f) return;
  Chat.pendingImage = await Img.read(f, 1024);
  const p = $("#chatImgPrev"); p.classList.remove("hidden"); p.innerHTML = `<span class="tag">📷 Foto allegata</span> <button class="link small" data-a="chatImgClear">rimuovi</button>`;
};
A.chatImgClear = () => { Chat.pendingImage = null; $("#chatImgPrev").classList.add("hidden"); };
A.chatSend = async () => {
  const ta = $("#chatInput"); const text = ta.value.trim();
  if ((!text && !Chat.pendingImage) || Chat.busy) return;
  const st = S();
  const level = Safety.check(text);
  if (level >= 1) st.safety.lastFlag = Date.now();
  const rem = text.match(/^ricorda(?:ti)? che (.+)/i);
  if (rem) st.coachNotes.push(rem[1]);
  const img = Chat.pendingImage; Chat.pendingImage = null;
  const userMsg = { role: "user", text: text || "Cosa ne pensi di questa foto?", t: Date.now(), imageUrl: img ? (await Img.read(dataURLtoFile(img.url), 360, .7)).url : null };
  st.chat.push(userMsg);
  ta.value = ""; ta.style.height = "auto";
  const list = $("#chatList");
  list.insertAdjacentHTML("beforeend", Chat.msgHtml(userMsg) + `<div class="msg assistant" id="typing"><span class="typing"><span></span><span></span><span></span></span></div>`);
  $("#chatImgPrev").classList.add("hidden");
  list.scrollTop = list.scrollHeight;
  Chat.busy = true;
  let reply, failed = false;
  try {
    if (!AI.configured()) throw new Error("NO_KEY");
    const history = st.chat.slice(0, -1).filter(m => !m.err).slice(-12).map(m => ({ role: m.role, text: m.text }));
    reply = await AI.guarded({ system: Chat.system(level ? "\nNel messaggio attuale ci sono segnali di disagio: rispondi con empatia e con le indicazioni di sicurezza previste." : ""), messages: [...history, { role: "user", text: userMsg.text, image: img ? { mime: img.mime, data: img.data } : undefined }], maxTokens: 1200 });
  } catch (e) {
    if (e.message === "NO_KEY") reply = Chat.offline(text, level);
    else { reply = AI.errMsg(e); failed = true; userMsg.err = true; }
  } finally { Chat.busy = false; }
  const am = { role: "assistant", text: reply.trim(), t: Date.now(), card: level >= 2 ? level : 0, err: failed, retry: failed ? userMsg.text : null };
  st.chat.push(am);
  if (!st.settings.chatMemory) setTimeout(() => { }, 0);
  st.chat = st.chat.slice(-80);
  save();
  $("#typing")?.remove();
  list.insertAdjacentHTML("beforeend", Chat.msgHtml(am));
  list.scrollTop = list.scrollHeight;
};
function dataURLtoFile(url) {
  const [h, b] = url.split(","); const bin = atob(b); const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new File([arr], "img.jpg", { type: h.match(/:(.*?);/)[1] });
}

// ---------- Avvio ----------
(async function boot() {
  await KV.open();
  let id = sessionStorage.getItem("salvia.session");
  try { id = id || localStorage.getItem("salvia.session"); } catch (e) { }
  if (id && (await Auth.users()).some(u => u.id === id)) { await Store.load(id); sessionStorage.setItem("salvia.session", id); Notify.sync(); }
  // la chat non viene conservata se l'utente lo ha disattivato
  window.addEventListener("pagehide", () => { if (Store.state && !S().settings.chatMemory) { S().chat = []; Store.save(true); } });
  render();
  const Cap = window.Capacitor;
  if (Cap?.Plugins?.App) Cap.Plugins.App.addListener("backButton", () => {
    if ($("#overlay")) UI.closeSheet();
    else if (ROUTE.name !== "home" && Store.state) history.back();
    else Cap.Plugins.App.exitApp();
  });
  if ("serviceWorker" in navigator && location.protocol === "https:" && !Cap?.isNativePlatform?.()) navigator.serviceWorker.register("sw.js").catch(() => { });
})();
