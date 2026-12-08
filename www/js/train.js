// Sezione Allenamento: calendario settimanale, sessioni, libreria, storico, esecuzione.
V.train = sub => {
  sub = sub || "calendario";
  const st = S();
  const body = sub === "libreria" ? Train.libraryView() : sub === "storico" ? Train.historyView() : Train.calendarView();
  return `<div class="topbar"><h1>Allenamento</h1><button class="btn light small" data-a="quickWorkout">⏱️ Ho poco tempo</button></div>
    ${st.activeSession ? `<div class="card sage" data-a="go" data-to="session" style="cursor:pointer"><b>▶ Allenamento in corso:</b> ${esc(st.activeSession.title)} — tocca per riprendere</div>` : ""}
    ${tabs("train", [["calendario", "Calendario"], ["libreria", "Esercizi"], ["storico", "Progressi e storico"]], sub)}${body}`;
};

const Train = {
  calendarView() {
    const st = S();
    if (!st.program || !st.profile.trainingSetupDone) return Train.setupView();
    const wk = st.week, today = D.dow(D.key());
    const adv = Trainer.recoveryAdvice(st);
    return `${adv.length ? `<div class="support soft">${adv.map(esc).join("<br>")}</div>` : ""}
      ${wk.notes?.length ? `<div class="card flat small">${wk.notes.slice(-3).map(n => `<div>• ${esc(n)}</div>`).join("")}</div>` : ""}
      ${D.days.map((dn, d) => {
        const ss = wk.days[d] || [];
        const date = D.add(wk.start, d);
        return `<div class="card ${d === today ? "sage" : ""}" style="padding:12px 14px"><div class="row between" data-a="dayMenu" data-d="${d}" style="cursor:pointer"><div><b>${dn}</b> <span class="small muted">${D.parse(date).getDate()}/${D.parse(date).getMonth() + 1}${d === today ? " · oggi" : ""}</span></div><span class="link small">＋</span></div>
          ${ss.length ? ss.map(s => `<div class="meal mt" style="margin-bottom:0;${s.status === "skipped" ? "opacity:.55" : ""}" data-a="openSession" data-id="${s.id}"><div class="meal-head"><div class="grow"><div class="kicker">${Trainer.KIND_ICON[s.kind]} ${Trainer.KIND_LABEL[s.kind]}${s.time ? " · " + s.time : ""} · ${s.minutes} min${s.moved ? " · spostata" : ""}</div><b>${esc(s.title)}</b></div><span class="tag ${s.status === "done" ? "" : s.status === "skipped" || d < today ? "beige" : "accent"}">${s.status === "done" ? "✓" : s.status === "skipped" ? "saltata" : d < today ? "non svolta" : "prevista"}</span></div></div>`).join("")
            : `<div class="row between mt"><span class="small muted">☁️ Recupero</span><button class="link small" data-a="dayMenu" data-d="${d}">Allenamento alternativo</button></div>`}</div>`;
      }).join("")}
      <div class="row wrap"><button class="btn light grow" data-a="reorgWeek">Riorganizza la settimana</button>${AI.configured() ? `<button class="btn light grow" data-a="reorgAI">✨ Chiedi all'AI</button>` : ""}</div>
      <div class="row wrap mt"><button class="btn beige small grow" data-a="saveTemplate">Usa questa settimana come modello</button><button class="btn beige small grow" data-a="newProgram">Nuovo programma</button></div>
      ${Notify.native() ? "" : `<button class="btn beige small block mt" data-a="icsSheet">📅 Aggiungi allenamenti e ballo al Calendario</button>`}
      <p class="tiny muted mt">Il ballo è un allenamento a tutti gli effetti. Se salti una sessione non devi recuperarla: la settimana si riorganizza solo se c'è spazio sensato.</p>`;
  },
  setupView() {
    return `<div class="card sage"><h2>Prima di creare la tua scheda</h2><p class="small">Dimmi quali pesi possiedi e il loro carico, quanto tempo hai e il tuo livello: costruirò un programma realistico per allenarti a casa, integrando il ballo e il tapis roulant.</p></div>
      ${trainingQuestions()}
      <div class="card"><label class="field"><span>Zone su cui concentrarti</span>${UI.chips("profile.focus", FOCUS_OPTS, S().profile.focus)}</label>
      <label class="field"><span>Obiettivi</span>${UI.chips("profile.goals", GOAL_OPTS, S().profile.goals)}</label></div>
      <button class="btn block" data-a="createProgram">Crea il mio programma</button>
      ${AI.configured() ? `<button class="btn light block mt" data-a="createProgramAI">✨ Crea il programma con l'AI</button>` : ""}`;
  },
  sessionView(s, day) {
    const st = S(), ws = st.profile.weights;
    const isDance = s.kind === "ballo";
    return `<div class="kicker">${Trainer.KIND_ICON[s.kind]} ${Trainer.KIND_LABEL[s.kind]} · ${D.days[day]}${s.time ? " · " + s.time : ""} · ${s.minutes} min</div><h2 class="mb">${esc(s.title)}</h2>
      ${s.status === "done" ? `<p class="tag">Completata ✓</p>` : s.status === "skipped" ? `<p class="tag beige">Saltata</p>` : ""}
      ${isDance ? `<p class="small">Un'ora di ballo allena resistenza, coordinazione, gambe e glutei: conta come allenamento vero. Il programma evita sessioni intense sovrapposte.</p>
        <label class="field"><span>Orario</span><input type="time" value="${esc(s.time)}" data-a-input data-sid="${s.id}" id="danceTime"></label><label class="field"><span>Durata (min)</span><input type="number" id="danceMin" value="${s.minutes}"></label><button class="btn beige small" data-a="danceSave" data-id="${s.id}">Salva orario</button>`
        : `<div class="card flat">${s.exercises.map((e, i) => { const ex = EX_BY_ID[e.exId]; return `<div class="ex" data-a="openEx" data-ex="${esc(e.exId || "")}" data-sid="${s.id}" data-i="${i}"><div class="pic">${ex ? exPicto(ex) : PICTO(s.kind === "yoga" ? "yoga" : "squat")}</div><div class="grow"><b>${esc(e.name)}</b><div class="small muted">${e.sets}×${esc(e.reps)}${e.unit === "sec" ? " sec" : e.unit === "min" ? " min" : ""}${e.rest ? " · recupero " + e.rest + "s" : ""}${e.load ? " · " + e.load + " kg" : ""}</div>${e.notes ? `<div class="tiny muted">${esc(e.notes)}</div>` : ""}</div></div>`; }).join("")}
          <button class="btn light small mt" data-a="addExTo" data-sid="${s.id}">${ICON.plus} Aggiungi esercizio</button></div>`}
      ${s.status !== "done" ? `<div class="row wrap">${isDance ? `<button class="btn grow" data-a="danceDone" data-id="${s.id}">Segna come fatta ✓</button>` : `<button class="btn grow" data-a="startSession" data-id="${s.id}">▶ Inizia</button>`}</div>
        <div class="row wrap mt">${!isDance ? `<button class="btn light small grow" data-a="lightSession" data-id="${s.id}">Versione leggera</button><button class="btn light small grow" data-a="toRecovery" data-id="${s.id}">Trasforma in recupero</button>` : ""}<button class="btn beige small grow" data-a="moveSession" data-id="${s.id}">Sposta</button>${!isDance ? `<button class="btn beige small grow" data-a="editSession" data-id="${s.id}">✏️ Modifica</button><button class="btn beige small grow" data-a="dayMenu" data-d="${day}" data-rep="${s.id}">Sostituisci</button>` : ""}<button class="btn beige small grow" data-a="skipSession" data-id="${s.id}">Salta</button></div>` : ""}
      <button class="btn danger small block mt" data-a="delSession" data-id="${s.id}">Rimuovi dal calendario</button>`;
  },
  exView(ex, e, ctx) {
    const custom = !ex && e;
    const name = ex?.name || e?.name;
    const alts = ex ? exAlternatives(ex, programParams().equipment).filter(a => Trainer.equipOk(a, programParams().equipment)) : [];
    const loads = ex ? Trainer.loadsFor(ex, S().profile.weights) : [];
    return `<div class="pic-big mb">${ex ? exPicto(ex) : PICTO("squat")}</div>
      <h2>${esc(name)}</h2><p class="small muted">${ex ? esc(TYPE_LABEL[ex.type]) + " · " : ""}${esc(ex?.muscles || e?.custom?.muscles || "")}</p>
      <div class="card flat"><h3 class="mb">Tecnica corretta</h3><ol class="steps">${(ex?.cues || e?.custom?.cues || ["Movimento controllato e respiro regolare."]).map(c => `<li>${esc(c)}</li>`).join("")}</ol>
      <a class="btn beige small" href="https://www.youtube.com/results?search_query=${encodeURIComponent(name + " esecuzione corretta")}" target="_blank" rel="noopener">▶ Guarda un video dimostrativo</a></div>
      ${e ? `<div class="card flat"><h3 class="mb">Nella tua sessione</h3>
        <div class="row"><label class="field grow"><span>Serie</span><input type="number" id="exSets" value="${e.sets}"></label><label class="field grow"><span>${e.unit === "sec" ? "Secondi" : e.unit === "min" ? "Minuti" : "Ripetizioni"}</span><input type="text" id="exReps" value="${esc(e.reps)}"></label></div>
        <div class="row"><label class="field grow"><span>Recupero (s)</span><input type="number" id="exRest" value="${e.rest}"></label>${loads.length ? `<label class="field grow"><span>Carico (kg)</span><select id="exLoad"><option value="">—</option>${loads.map(k => `<option ${+e.load === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>` : ""}</div>
        <label class="field"><span>Note</span><input type="text" id="exNotes" value="${esc(e.notes)}"></label>
        <div class="row"><button class="btn grow" data-a="exSave" data-sid="${ctx.sid}" data-i="${ctx.i}">Salva</button><button class="btn danger grow" data-a="exRemove" data-sid="${ctx.sid}" data-i="${ctx.i}">Rimuovi</button></div></div>` : ""}
      ${alts.length ? `<div class="card flat"><h3 class="mb">Alternative</h3>${alts.map(a => `<div class="result" ${e ? `data-a="exSwap" data-sid="${ctx.sid}" data-i="${ctx.i}" data-to="${a.id}"` : `data-a="openEx" data-ex="${a.id}"`}><span>${esc(a.name)} <span class="tiny muted">${esc(TYPE_LABEL[a.type])}</span></span><span class="tag">${e ? "Sostituisci" : "Vedi"}</span></div>`).join("")}</div>` : ""}
      ${!e && ex ? `<button class="btn light block" data-a="exAddPick" data-ex="${ex.id}">Aggiungi a una sessione</button>` : ""}`;
  },
  libFilter: { type: "", focus: "", q: "" },
  libraryView() {
    const f = Train.libFilter, eq = programParams().equipment;
    const list = EXERCISES.filter(e => (!f.type || e.type === f.type) && (!f.focus || e.focus.includes(f.focus)) && (!f.q || e.name.toLowerCase().includes(f.q.toLowerCase())));
    return `<input type="search" placeholder="Cerca esercizio" value="${esc(f.q)}" id="exq">
      <div class="chips mt">${[["", "Tutti"], ...Object.entries(TYPE_LABEL)].map(([k, l]) => `<span class="chip ${f.type === k ? "on" : ""}" data-a="libType" data-v="${k}">${l}</span>`).join("")}</div>
      <div class="chips mt">${[["", "Tutte le zone"], ...FOCUS_OPTS].map(([k, l]) => `<span class="chip soft ${f.focus === k ? "on" : ""}" data-a="libFocus" data-v="${k}">${l}</span>`).join("")}</div>
      <div class="card mt">${list.map(e => `<div class="ex" data-a="openEx" data-ex="${e.id}"><div class="pic">${exPicto(e)}</div><div class="grow"><b>${esc(e.name)}</b><div class="small muted">${esc(e.muscles)}</div><div class="tiny muted">${e.equip.map(q => EQUIP_LABEL[q]).join(" / ")}${Trainer.equipOk(e, eq) ? "" : " · attrezzatura non disponibile"}</div></div></div>`).join("") || `<p class="muted">Nessun esercizio.</p>`}</div>`;
  },
  historyView() {
    const st = S(), logs = st.logs;
    const weeks = [...Array(8).keys()].reverse().map(i => { const s = D.add(D.monday(), -7 * i); return logs.filter(l => l.date >= s && l.date < D.add(s, 7)).length; });
    const exIds = [...new Set(logs.flatMap(l => (l.exercises || []).filter(e => e.sets.some(s => s.done && +s.w > 0)).map(e => e.exId)))].filter(Boolean);
    const sel = TMP.prEx && exIds.includes(TMP.prEx) ? TMP.prEx : exIds[0];
    let strength = "";
    if (sel) {
      const pts = logs.map(l => { const e = (l.exercises || []).find(x => x.exId === sel); if (!e) return null; const best = Math.max(0, ...e.sets.filter(s => s.done).map(s => Trainer.e1rm(+s.w, +s.r))); const maxW = Math.max(0, ...e.sets.filter(s => s.done).map(s => +s.w || 0)); return best ? { d: l.date, v: best, w: maxW } : null; }).filter(Boolean).slice(-12);
      strength = pts.length ? `${Chart.line([{ name: "Forza stimata (kg)", values: pts.map(p => +p.v.toFixed(1)) }, { name: "Carico max (kg)", values: pts.map(p => p.w) }], pts.map(p => p.d.slice(8) + "/" + p.d.slice(5, 7)), { min: 0, max: Math.ceil(Math.max(...pts.map(p => p.v)) * 1.15) })}` : "";
    }
    return `<div class="card"><h3>Costanza</h3><p class="small muted">Attività completate a settimana (ballo incluso)</p>${Chart.bars(weeks, ["-7", "-6", "-5", "-4", "-3", "-2", "-1", "Ora"], { highlight: 7 })}</div>
      <div class="card"><h3>Progressione della forza e dei carichi</h3>
        ${exIds.length ? `<select class="mt" data-a-change="prEx" id="prSel">${exIds.map(id => `<option value="${id}" ${id === sel ? "selected" : ""}>${esc(EX_BY_ID[id]?.name || id)}</option>`).join("")}</select><div class="mt">${strength}</div><p class="tiny muted">La forza stimata combina carico e ripetizioni: cresce anche quando fai più ripetizioni con lo stesso peso.</p>` : `<p class="small muted">Registra i carichi durante gli allenamenti per vedere i tuoi progressi.</p>`}</div>
      <div class="card"><h3>Storico</h3>${logs.length ? logs.slice().reverse().slice(0, 40).map(l => `<div class="list-item" data-a="openLog" data-id="${l.id}"><div><b>${esc(l.title)}</b><div class="small muted">${D.nice(l.date)} · ${l.kind === "ballo" ? l.minutes + " min" : (l.exercises || []).reduce((a, e) => a + e.sets.filter(s => s.done).length, 0) + " serie"}${l.rpe ? " · sforzo " + l.rpe + "/10" : ""}</div></div>${ICON.next.replace("<svg", '<svg width="18"')}</div>`).join("") : `<p class="small muted">Ancora nessun allenamento registrato.</p>`}</div>`;
  }
};
document.addEventListener("change", e => { if (e.target.id === "prSel") { TMP.prEx = e.target.value; render(); } });
document.addEventListener("input", e => { if (e.target.id === "exq") { Train.libFilter.q = e.target.value; const pos = e.target.selectionStart; render(); const n = $("#exq"); n.focus(); n.setSelectionRange(pos, pos); } });

const wk = () => S().week;
const findS = id => Trainer.findSession(wk(), id);
function weekNote(msg) { (wk().notes ||= []).push(msg); }

A.createProgram = () => {
  if ((S().profile.weights || []).some(w => !(+w.kg > 0))) { UI.toast("Indica il carico di ogni peso, oppure rimuovilo."); return; }
  S().profile.trainingSetupDone = true; buildProgram(); render(); UI.toast("Programma creato 🏋️");
};
A.newProgram = async () => { if (await UI.confirm("Nuovo programma?", "Ti chiederò di nuovo pesi, tempo ed esperienza. Lo storico resta salvato.", "Continua")) { S().profile.trainingSetupDone = false; save(); render(); } };
A.createProgramAI = async () => {
  if ((S().profile.weights || []).some(w => !(+w.kg > 0))) { UI.toast("Indica il carico di ogni peso, oppure rimuovilo."); return; }
  S().profile.trainingSetupDone = true; save();
  UI.sheet("Creo il tuo programma", UI.loading("Il personal trainer AI sta organizzando la tua settimana…"));
  const pp = programParams();
  try {
    const res = await AI.json(Chat.system(), `Crea il mio programma settimanale di allenamento a CASA (lunedì=0). Vincoli:
- Lezioni di ballo FISSE (allenamento vero, non toccarle e non inserirle): ${pp.dance.map(x => D.days[x.day] + " " + x.time + " " + x.minutes + " min").join(", ") || "nessuna"}.
- ${pp.sessions} sessioni a casa a settimana da circa ${pp.minutes} minuti, solo nei giorni: ${pp.availableDays.map(d => D.days[d]).join(", ")}; evita sessioni intense (pesi) negli stessi giorni del ballo e allenamenti di gambe/glutei pesanti il giorno prima o dopo il ballo; almeno 1 giorno di recupero completo.
- Attrezzatura disponibile: ${pp.equipment.join(", ")}. Pesi: ${pp.weights.map(w => w.qty + "×" + w.type + " " + w.kg + "kg").join(", ") || "nessuno"}. Non usare attrezzature professionali che non possiedo; indica load_kg SOLO tra i carichi che possiedo.
- Integra il tapis roulant quando opportuno (camminata, camminata in pendenza o corsa in base al livello ${pp.experience}).
- Obiettivi: ${pp.goals.join(", ")} con priorità alla massa muscolare; includi glutei, gambe, parte superiore, core e total body; progressione graduale.
JSON: {"days":[{"day":0,"sessions":[{"kind":"forza|corpo|tapis|pilates|yoga|mobilita","title":"...","minutes":45,"exercises":[{"name":"...","sets":3,"reps":"8-12","unit":"reps|sec|min","rest_sec":90,"load_kg":0,"notes":"","muscles":"...","cues":["...","..."]}]}]}]}`, null, 12000);
    const prog = Trainer.build({ ...pp, sessions: 0 });
    (res.days || []).forEach(dd => (dd.sessions || []).forEach(s => {
      const d = +dd.day; if (!(d >= 0 && d <= 6)) return;
      prog.days[d].push({ id: Trainer.sid(), kind: Trainer.KIND_LABEL[s.kind] ? s.kind : "forza", title: s.title || "Allenamento", minutes: +s.minutes || pp.minutes, legs: /glute|gamb|total|lower/i.test(s.title || ""),
        exercises: (s.exercises || []).map(e => {
          const nm = (e.name || "").toLowerCase();
          const match = EXERCISES.find(x => x.name.toLowerCase() === nm) || EXERCISES.find(x => nm.includes(x.name.toLowerCase()) || x.name.toLowerCase().includes(nm));
          return { exId: match?.id || null, name: e.name, sets: +e.sets || 3, reps: String(e.reps || "10"), rest: +e.rest_sec || 60, unit: e.unit || match?.unit || "reps", notes: e.notes || "", load: +e.load_kg || null, custom: match ? null : { muscles: e.muscles || "", cues: e.cues || [] } };
        }) });
    }));
    S().program = prog; S().week = Trainer.makeWeek(prog); save();
    UI.closeSheet(true); render(); UI.toast("Programma creato con l'AI ✨");
  } catch (e) { UI.setSheet(`<p>${esc(AI.errMsg(e))}</p><button class="btn block" data-a="createProgram">Crea senza AI</button>`); }
};
A.openSession = d => { const f = findS(d.id); if (!f) return; UI.sheet("Sessione", Train.sessionView(f.s, f.day)); };
const ACTIVITIES = [["lowerG", "🏋️ Glutei e gambe"], ["upperC", "🏋️ Parte superiore e core"], ["total", "🏋️ Total body"], ["glutes", "🍑 Focus glutei"], ["core", "🤸 Core e addominali"], ["functional", "🤸 Funzionale a corpo libero"], ["tapis", "🚶 Tapis roulant"], ["walk", "🌳 Camminata all'aperto"], ["pilates", "🧘 Pilates"], ["yoga", "🧘 Yoga"], ["mobility", "🌿 Mobilità e stretching"], ["custom", "✍️ Allenamento personalizzato (lo componi tu)"], ["ballo", "💃 Lezione di ballo extra"]];
A.dayMenu = d => {
  const day = +d.d, rep = d.rep || "";
  const body = `<p class="small muted">${rep ? "Scegli con cosa sostituire la sessione: i dettagli restano modificabili." : "Aggiungi un'attività a questo giorno, anche in un giorno di riposo."}</p>
    ${ACTIVITIES.filter(([k]) => !(rep && k === "ballo")).map(([k, l]) => `<div class="result" data-a="addActivity" data-d="${day}" data-k="${k}" data-rep="${rep}"><span>${l}</span><span class="tag">${rep ? "Scegli" : "+"}</span></div>`).join("")}`;
  if ($("#overlay")) UI.setSheet(`<h3 class="mb">${D.days[day]}</h3>` + body); else UI.sheet(D.days[day], body);
};
A.addActivity = d => {
  const pp = programParams(), level = Trainer.LEVEL[pp.experience] || 1;
  const ctx = { goal: Trainer.mainGoal(pp.goals), level, minutes: pp.minutes, equipment: pp.equipment, prefs: pp.prefs, focus: pp.focus, usedGlobal: new Set(), seed: Date.now() % 31, weights: pp.weights };
  let s;
  if (d.k === "ballo") s = { id: Trainer.sid(), kind: "ballo", title: "Lezione di ballo", minutes: S().profile.dance.minutes || 60, time: S().profile.dance.time, fixed: true, exercises: [] };
  else if (d.k === "tapis") s = Trainer.tapisSession(ctx);
  else if (d.k === "walk") s = { id: Trainer.sid(), kind: "tapis", title: "Camminata all'aperto", minutes: 40, exercises: [{ exId: "camminata-veloce", name: "Camminata veloce", sets: 1, reps: "30-40", rest: 0, unit: "min", notes: "" }, { exId: "stretching-femorali", name: "Stretching femorali", sets: 1, reps: "30-45", rest: 0, unit: "sec", notes: "" }] };
  else if (d.k === "custom") s = { id: Trainer.sid(), kind: "corpo", title: "Il mio allenamento", minutes: pp.minutes, exercises: [] };
  else s = Trainer.session(d.k, ctx);
  s.status = "planned";
  const day = +d.d;
  if (d.rep) {
    const f = findS(d.rep);
    if (f) { const i = wk().days[f.day].indexOf(f.s); wk().days[f.day][i] = s; weekNote(`${D.days[f.day]}: "${f.s.title}" sostituita con "${s.title}".`); }
  } else {
    if (Trainer.INTENSITY[s.kind] >= 3 && wk().days[day].some(x => Trainer.INTENSITY[x.kind] >= 2 && x.status !== "skipped")) UI.toast("Nota: in questo giorno c'è già un'attività impegnativa.", 3500);
    wk().days[day].push(s);
  }
  save(); render();
  const f = findS(s.id);
  if (d.k === "custom") A.editSession({ id: s.id });
  else if ($("#overlay")) UI.setSheet(Train.sessionView(f.s, f.day));
  UI.toast(d.rep ? "Sessione sostituita" : "Attività aggiunta");
};
// Modifica libera di una sessione
A.editSession = d => {
  const f = findS(d.id); if (!f) return;
  const s = f.s;
  const html = `<label class="field"><span>Nome</span><input type="text" id="esTitle" value="${esc(s.title)}"></label>
    <div class="row"><label class="field grow"><span>Durata (min)</span><input type="number" id="esMin" value="${s.minutes}"></label><label class="field grow"><span>Orario (facoltativo)</span><input type="time" id="esTime" value="${esc(s.time || "")}"></label></div>
    <label class="field"><span>Tipo</span><select id="esKind">${Object.entries(Trainer.KIND_LABEL).filter(([k]) => !["ballo", "recupero"].includes(k)).map(([k, l]) => `<option value="${k}" ${s.kind === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <div class="card flat"><h3 class="mb">Esercizi</h3>${s.exercises.map((e, i) => `<div class="ing"><div class="grow" data-a="openEx" data-ex="${esc(e.exId || "")}" data-sid="${s.id}" data-i="${i}" style="cursor:pointer"><b class="small">${esc(e.name)}</b><div class="tiny muted">${e.sets}×${esc(e.reps)}${e.load ? " · " + e.load + " kg" : ""} · tocca per modificare</div></div>
      <button class="link" data-a="exMove" data-sid="${s.id}" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""}>↑</button><button class="link" data-a="exMove" data-sid="${s.id}" data-i="${i}" data-d="1" ${i === s.exercises.length - 1 ? "disabled" : ""}>↓</button><button class="link" style="color:#8d4a44" data-a="exDelQuick" data-sid="${s.id}" data-i="${i}">✕</button></div>`).join("") || `<p class="small muted">Nessun esercizio: aggiungine dalla libreria.</p>`}
      <button class="btn light small mt" data-a="addExTo" data-sid="${s.id}">${ICON.plus} Aggiungi esercizio</button></div>
    <button class="btn block" data-a="editSessionSave" data-id="${s.id}">Salva modifiche</button>
    <button class="btn beige block mt" data-a="dayMenu" data-d="${f.day}" data-rep="${s.id}">Sostituisci con un altro allenamento</button>`;
  if ($("#overlay")) UI.setSheet(`<h3 class="mb">Modifica sessione</h3>` + html); else UI.sheet("Modifica sessione", html);
};
const editSnap = id => { const f = findS(id); if (!f || !$("#esTitle")) return; f.s.title = $("#esTitle").value || f.s.title; f.s.minutes = +$("#esMin").value || f.s.minutes; f.s.time = $("#esTime").value; f.s.kind = $("#esKind").value; };
A.editSessionSave = d => { editSnap(d.id); const f = findS(d.id); save(); render(); UI.setSheet(Train.sessionView(f.s, f.day)); UI.toast("Sessione aggiornata"); };
A.exMove = d => { editSnap(d.sid); const s = findS(d.sid).s, i = +d.i, j = i + +d.d; if (j < 0 || j >= s.exercises.length) return; [s.exercises[i], s.exercises[j]] = [s.exercises[j], s.exercises[i]]; save(); A.editSession({ id: d.sid }); };
A.exDelQuick = d => { editSnap(d.sid); findS(d.sid).s.exercises.splice(+d.i, 1); save(); A.editSession({ id: d.sid }); };
A.danceSave = d => { const f = findS(d.id); f.s.time = $("#danceTime").value; f.s.minutes = +$("#danceMin").value || 60; save(); UI.closeSheet(true); render(); UI.toast("Salvato"); };
A.danceDone = d => {
  const f = findS(d.id);
  UI.setSheet(`<h3>Com'è andata la lezione?</h3><label class="field mt"><span>Sforzo percepito</span><div class="chips">${[...Array(10).keys()].map(i => `<span class="chip" data-a="chipPick" data-path="f.rpe" data-v="${i + 1}">${i + 1}</span>`).join("")}</div></label>
    <label class="field"><span>Come ti senti adesso?</span>${UI.scale("f.energyAfter", 0, ["Esausta", "Stanca", "Ok", "Bene", "Carica"])}</label><button class="btn block" data-a="danceDoneSave" data-id="${d.id}">Salva</button>`);
};
A.danceDoneSave = d => {
  const f = findS(d.id); f.s.status = "done";
  S().logs.push({ id: uid(), date: D.add(wk().start, f.day), kind: "ballo", title: f.s.title, minutes: f.s.minutes, rpe: +TMP.rpe || null, energyAfter: TMP.energyAfter || null, exercises: [] });
  const tired = (TMP.energyAfter && TMP.energyAfter <= 2) || +TMP.rpe >= 9;
  TMP.rpe = null; TMP.energyAfter = null; save(); UI.closeSheet(true); render();
  const next = wk().days[f.day + 1]?.find(s => s.status === "planned" && Trainer.INTENSITY[s.kind] >= 3);
  if (tired && next) UI.sheet("Recupero dopo il ballo", `<p>Ti senti molto stanca dopo il ballo e domani è prevista <b>${esc(next.title)}</b>. Vuoi adattarla?</p>
    <button class="btn block" data-a="lightSession" data-id="${next.id}">Versione leggera</button><button class="btn light block mt" data-a="toRecovery" data-id="${next.id}">Trasforma in recupero e mobilità</button><button class="btn beige block mt" data-a="closeSheet">Decido domani</button>`);
  else UI.toast("Lezione registrata 💃");
};
A.lightSession = d => { const f = findS(d.id); if (!f) return; const i = wk().days[f.day].indexOf(f.s); wk().days[f.day][i] = { ...Trainer.lighten(f.s), status: "planned" }; weekNote(`${D.days[f.day]}: "${f.s.title}" alleggerita.`); save(); UI.closeSheet(true); render(); UI.toast("Sessione alleggerita 🌿"); };
A.toRecovery = d => { const f = findS(d.id); if (!f) return; const i = wk().days[f.day].indexOf(f.s); wk().days[f.day][i] = { ...Trainer.recoverySession(20), status: "planned" }; weekNote(`${D.days[f.day]}: "${f.s.title}" trasformata in recupero attivo.`); save(); UI.closeSheet(true); render(); UI.toast("Oggi recupero: ottima scelta 🌿"); };
A.moveSession = d => {
  const f = findS(d.id);
  UI.setSheet(`<h3>Sposta "${esc(f.s.title)}"</h3><p class="small muted">Scegli il giorno. I giorni con attività intense sono indicati.</p>${D.days.map((n, i) => { const busy = wk().days[i].filter(x => x.id !== f.s.id && x.status !== "skipped"); return `<div class="result" data-a="moveTo" data-id="${d.id}" data-d="${i}"><span>${n}</span><span class="small muted">${busy.map(x => Trainer.KIND_ICON[x.kind]).join(" ") || "libero"}</span></div>`; }).join("")}`);
};
A.moveTo = d => {
  const f = findS(d.id), to = +d.d;
  wk().days[f.day] = wk().days[f.day].filter(x => x.id !== f.s.id);
  f.s.status = "planned"; f.s.moved = true; wk().days[to].push(f.s);
  const clash = Trainer.INTENSITY[f.s.kind] >= 3 && wk().days[to].some(x => x.id !== f.s.id && Trainer.INTENSITY[x.kind] >= 2);
  save(); UI.closeSheet(true); render(); UI.toast(clash ? "Spostata. Attenzione: in quel giorno c'è già un'attività impegnativa." : "Sessione spostata", 3500);
};
A.skipSession = d => {
  const f = findS(d.id); f.s.status = "skipped"; f.s.handled = false;
  const msgs = Trainer.reorganize(wk(), D.dow(D.key()));
  msgs.forEach(weekNote); save(); UI.closeSheet(true); render();
  UI.sheet("Settimana riorganizzata", `<p>Nessun problema: saltare una sessione fa parte di un percorso sostenibile.</p>${msgs.map(m => `<p class="small">• ${esc(m)}</p>`).join("")}<button class="btn block mt" data-a="closeSheet">Ok</button>`);
};
A.delSession = async d => { if (!(await UI.confirm("Rimuovere la sessione?", "Verrà tolta dal calendario di questa settimana."))) return; const f = findS(d.id); if (f) wk().days[f.day] = wk().days[f.day].filter(x => x.id !== d.id); save(); render(); };
A.reorgWeek = () => { const msgs = Trainer.reorganize(wk(), D.dow(D.key())); msgs.forEach(weekNote); save(); render(); UI.sheet("Settimana riorganizzata", msgs.map(m => `<p class="small">• ${esc(m)}</p>`).join("") + `<button class="btn block mt" data-a="closeSheet">Ok</button>`); };
A.reorgAI = async () => {
  UI.sheet("Riorganizzo con l'AI", `<label class="field"><span>C'è qualcosa da considerare? (facoltativo)</span><textarea id="reorgNote" placeholder="es. giovedì non posso, oggi sono stanca dopo il ballo…"></textarea></label><button class="btn block" data-a="reorgAIGo">Riorganizza</button>`);
};
A.reorgAIGo = async () => {
  const note = $("#reorgNote").value; const today = D.dow(D.key());
  const compact = Object.entries(wk().days).map(([d, ss]) => ({ day: +d, sessions: ss.map(s => ({ id: s.id, kind: s.kind, title: s.title, minutes: s.minutes, status: s.status, fixed: !!s.fixed })) }));
  UI.setSheet(UI.loading("Il personal trainer sta riorganizzando la settimana…"));
  try {
    const res = await AI.json(Chat.system(), `Riorganizza la mia settimana di allenamento. Oggi è ${D.days[today]} (day=${today}). Settimana: ${JSON.stringify(compact)}.
Richiesta dell'utente: ${note || "nessuna"}.
Regole: puoi spostare solo sessioni non fisse e non completate verso giorni >= ${today}; il ballo è fisso; evita due sessioni intense nello stesso giorno o in giorni consecutivi se possibile; mantieni almeno un giorno di recupero; NON obbligare a recuperare le sessioni saltate (puoi rimuoverle); puoi alleggerire sessioni se l'utente è stanca.
JSON: {"moves":[{"id":"...","day":0}],"lighten":["id"],"recovery":["id"],"remove":["id"],"note":"spiegazione breve e incoraggiante"}`);
    (res.moves || []).forEach(m => { const f = findS(m.id); if (!f || f.s.fixed || f.s.status === "done" || !(m.day >= today && m.day <= 6)) return; wk().days[f.day] = wk().days[f.day].filter(x => x.id !== f.s.id); f.s.status = "planned"; f.s.moved = true; wk().days[m.day].push(f.s); });
    (res.lighten || []).forEach(id => { const f = findS(id); if (f && !f.s.fixed) { const i = wk().days[f.day].indexOf(f.s); wk().days[f.day][i] = { ...Trainer.lighten(f.s), status: "planned" }; } });
    (res.recovery || []).forEach(id => { const f = findS(id); if (f && !f.s.fixed) { const i = wk().days[f.day].indexOf(f.s); wk().days[f.day][i] = { ...Trainer.recoverySession(20), status: "planned" }; } });
    (res.remove || []).forEach(id => { const f = findS(id); if (f && !f.s.fixed && f.s.status !== "done") { f.s.status = "skipped"; f.s.handled = true; } });
    if (res.note) weekNote(res.note);
    save(); render(); UI.setSheet(`<div class="ai-text">${UI.md(res.note || "Settimana aggiornata.")}</div><button class="btn block mt" data-a="closeSheet">Ok</button>`);
  } catch (e) { UI.setSheet(`<p>${esc(AI.errMsg(e))}</p>`); }
};
A.saveTemplate = async () => {
  if (!(await UI.confirm("Usare questa settimana come modello?", "Le prossime settimane partiranno da questa organizzazione (senza le sessioni saltate).", "Salva"))) return;
  const days = {};
  for (let d = 0; d < 7; d++) days[d] = wk().days[d].filter(s => s.status !== "skipped").map(s => { const c = JSON.parse(JSON.stringify(s)); delete c.status; delete c.moved; delete c.handled; return c; });
  S().program.days = days; save(); UI.toast("Modello aggiornato");
};
A.openEx = d => {
  const ex = EX_BY_ID[d.ex];
  let e = null, ctx = null;
  if (d.sid) { const f = findS(d.sid); e = f?.s.exercises[+d.i]; ctx = { sid: d.sid, i: +d.i }; }
  if ($("#overlay")) UI.setSheet(Train.exView(ex, e, ctx)); else UI.sheet("Esercizio", Train.exView(ex, e, ctx));
};
A.exSave = d => {
  const f = findS(d.sid), e = f.s.exercises[+d.i];
  e.sets = +$("#exSets").value || e.sets; e.reps = $("#exReps").value || e.reps; e.rest = +$("#exRest").value || 0; e.notes = $("#exNotes").value;
  if ($("#exLoad")) e.load = +$("#exLoad").value || null;
  save(); render(); A.editSession({ id: f.s.id }); UI.toast("Esercizio aggiornato");
};
A.exRemove = d => { const f = findS(d.sid); f.s.exercises.splice(+d.i, 1); save(); render(); A.editSession({ id: f.s.id }); };
A.exSwap = d => {
  const f = findS(d.sid), old = f.s.exercises[+d.i], ex = EX_BY_ID[d.to];
  const sc = Trainer.scheme(Trainer.mainGoal(S().profile.goals), Trainer.LEVEL[S().profile.experience] || 1, ex, false);
  f.s.exercises[+d.i] = { exId: ex.id, name: ex.name, sets: old.unit === ex.unit ? old.sets : sc.sets, reps: old.unit === ex.unit ? old.reps : sc.reps, rest: old.rest || sc.rest, unit: ex.unit, notes: old.notes, load: Trainer.startLoad(ex, S().profile.weights, Trainer.LEVEL[S().profile.experience] || 1) };
  save(); render(); A.editSession({ id: f.s.id }); UI.toast("Esercizio sostituito");
};
A.addExTo = d => {
  editSnap(d.sid); TMP.addTo = d.sid;
  UI.setSheet(`<input type="search" id="addq" placeholder="Cerca esercizio"><div id="addList" class="mt"></div>`);
  const draw = q => { $("#addList").innerHTML = EXERCISES.filter(e => Trainer.equipOk(e, programParams().equipment) && e.name.toLowerCase().includes(q.toLowerCase())).map(e => `<div class="ex" data-a="addExPick" data-ex="${e.id}"><div class="pic">${exPicto(e)}</div><div class="grow"><b>${esc(e.name)}</b><div class="small muted">${esc(TYPE_LABEL[e.type])} · ${esc(e.muscles)}</div></div></div>`).join(""); };
  draw(""); $("#addq").addEventListener("input", e => draw(e.target.value));
};
A.addExPick = d => {
  const f = findS(TMP.addTo), ex = EX_BY_ID[d.ex];
  const sc = Trainer.scheme(Trainer.mainGoal(S().profile.goals), Trainer.LEVEL[S().profile.experience] || 1, ex, false);
  f.s.exercises.push({ exId: ex.id, name: ex.name, sets: sc.sets, reps: sc.reps, rest: sc.rest, unit: ex.unit, notes: "", load: Trainer.startLoad(ex, S().profile.weights, 1) });
  save(); render(); A.editSession({ id: f.s.id }); UI.toast("Aggiunto");
};
A.exAddPick = d => {
  const all = Object.entries(wk().days).flatMap(([day, ss]) => ss.filter(s => s.kind !== "ballo" && s.status !== "done").map(s => ({ s, day: +day })));
  UI.setSheet(`<h3>A quale sessione?</h3>${all.map(({ s, day }) => `<div class="result" data-a="exAddTo" data-sid="${s.id}" data-ex="${d.ex}"><span>${D.days[day]} · ${esc(s.title)}</span><span class="tag">+</span></div>`).join("") || `<p class="small muted">Nessuna sessione disponibile questa settimana.</p>`}`);
};
A.exAddTo = d => { TMP.addTo = d.sid; A.addExPick({ ex: d.ex }); };
A.libType = d => { Train.libFilter.type = d.v; render(); };
A.libFocus = d => { Train.libFilter.focus = d.v; render(); };
A.openLog = d => {
  const l = S().logs.find(x => x.id === d.id); if (!l) return;
  UI.sheet(esc(l.title), `<p class="small muted">${D.nice(l.date)}${l.durationMin ? " · " + l.durationMin + " min" : ""}${l.rpe ? " · sforzo " + l.rpe + "/10" : ""}</p>
    ${(l.exercises || []).map(e => `<div class="ing"><span>${esc(e.name)}</span><span class="small muted">${e.sets.filter(s => s.done).map(s => (s.w ? s.w + "×" : "") + (s.r || "✓")).join(" · ") || "—"}</span></div>`).join("")}
    ${l.note ? `<p class="small mt">${esc(l.note)}</p>` : ""}<button class="btn danger small block mt" data-a="delLog" data-id="${l.id}">Elimina dallo storico</button>`);
};
A.delLog = async d => { if (await UI.confirm("Eliminare?", "L'allenamento verrà rimosso dallo storico.", "Elimina", true)) { S().logs = S().logs.filter(l => l.id !== d.id); save(); render(); } };
A.quickWorkout = () => {
  TMP.qMin = TMP.qMin || "15"; TMP.qFocus = TMP.qFocus || "";
  UI.sheet("Ho poco tempo", `<label class="field"><span>Quanto tempo hai?</span>${UI.chips("f.qMin", [["10", "10 min"], ["15", "15 min"], ["20", "20 min"], ["30", "30 min"]], TMP.qMin, false)}</label>
    <label class="field"><span>Su cosa lavorare?</span>${UI.chips("f.qFocus", [["", "Tutto il corpo"], ["glutei", "Glutei"], ["gambe", "Gambe"], ["upper", "Parte superiore"], ["addome", "Core"], ["mobilita", "Mobilità"]], TMP.qFocus, false)}</label>
    <button class="btn block" data-a="quickGo">Preparami la sessione</button>`);
};
A.quickGo = () => {
  const pp = programParams();
  const s = Trainer.quick(+TMP.qMin, pp.equipment, TMP.qFocus, Trainer.LEVEL[pp.experience] || 1, pp.weights);
  s.status = "planned"; s.kind = TMP.qFocus === "mobilita" ? "mobilita" : "corpo";
  wk().days[D.dow(D.key())].push(s); save(); UI.closeSheet(true);
  A.startSession({ id: s.id });
};

// ---------- Esecuzione allenamento ----------
A.startSession = d => {
  const f = findS(d.id); if (!f) return;
  const st = S();
  if (st.activeSession && st.activeSession.sid !== d.id) { UI.toast("Hai già un allenamento in corso: completalo o annullalo."); go("session"); return; }
  if (!st.activeSession) st.activeSession = {
    sid: f.s.id, day: f.day, title: f.s.title, kind: f.s.kind, startedAt: Date.now(),
    exercises: f.s.exercises.map(e => ({ ...e, sets: Array.from({ length: +e.sets || 1 }, () => ({ w: e.load || "", r: "", done: false })), target: e.sets }))
  };
  save(); UI.closeSheet(true); go("session");
};
const Session = {
  tick: null, rest: null,
  mount() {
    clearInterval(Session.tick);
    Session.tick = setInterval(() => {
      const a = S()?.activeSession, el = $("#elapsed");
      if (!a || !el) { clearInterval(Session.tick); return; }
      const s = Math.floor((Date.now() - a.startedAt) / 1000);
      el.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
      if (Session.rest) {
        const left = Math.ceil((Session.rest - Date.now()) / 1000), t = $("#restLeft");
        if (left <= 0) { Session.rest = null; $("#restBox")?.remove(); try { navigator.vibrate?.(300); } catch (e) { } UI.toast("Recupero finito: prossima serie 💪"); }
        else if (t) t.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
      }
    }, 500);
  }
};
V.session = () => {
  const a = S().activeSession;
  if (!a) { setTimeout(() => go("train"), 0); return ""; }
  const logs = S().logs, ws = S().profile.weights;
  return `<div class="screen" style="padding-bottom:140px"><div class="topbar"><button class="icon-btn" data-a="go" data-to="train">${ICON.back}</button><div class="grow"><h2>${esc(a.title)}</h2><div class="small muted">Tempo: <b id="elapsed">0:00</b></div></div></div>
    ${a.exercises.map((e, i) => {
      const ex = EX_BY_ID[e.exId]; const sug = Trainer.suggestion(logs, { ...e, sets: e.target }, ws);
      const unitL = e.unit === "sec" ? "sec" : e.unit === "min" ? "min" : "rip.";
      return `<div class="card"><div class="ex" style="border:0;padding-top:0" data-a="openEx" data-ex="${esc(e.exId || "")}"><div class="pic">${ex ? exPicto(ex) : PICTO("squat")}</div><div class="grow"><b>${esc(e.name)}</b><div class="small muted">Obiettivo: ${e.target}×${esc(e.reps)} ${unitL}${e.rest ? " · recupero " + e.rest + "s" : ""}</div></div></div>
        ${sug ? `<p class="tiny muted" style="margin:0 0 8px">💡 ${esc(sug.text)}</p>` : ""}
        <div class="setrow tiny muted"><span class="n">#</span><span class="center">${e.unit === "reps" ? "kg" : ""}</span><span class="center">${unitL}</span><span></span></div>
        ${e.sets.map((s, j) => `<div class="setrow"><span class="n">${j + 1}</span>${e.unit === "reps" ? `<input type="number" inputmode="decimal" placeholder="—" value="${esc(s.w)}" data-bind="activeSession.exercises.${i}.sets.${j}.w">` : "<span></span>"}<input type="text" inputmode="numeric" placeholder="${esc(String(e.reps).split("-").pop())}" value="${esc(s.r)}" data-bind="activeSession.exercises.${i}.sets.${j}.r"><button class="check ${s.done ? "on" : ""}" data-a="setDone" data-i="${i}" data-j="${j}">✓</button></div>`).join("")}
        <button class="link small" data-a="addSet" data-i="${i}">+ serie</button></div>`;
    }).join("")}
    <button class="btn block" data-a="finishSession">Termina allenamento</button><button class="btn beige block mt" data-a="cancelSession">Annulla allenamento</button></div>
    ${Session.rest ? `<div class="timer" id="restBox"><span>Recupero</span><b id="restLeft">…</b><button class="btn light small" data-a="skipRest">Salta</button></div>` : ""}`;
};
A.setDone = (d, el) => {
  const a = S().activeSession, e = a.exercises[+d.i], s = e.sets[+d.j];
  s.done = !s.done; if (s.done && !s.r) s.r = String(e.reps).split("-").pop();
  el.classList.toggle("on", s.done); save();
  if (s.done && e.rest) {
    Session.rest = Date.now() + e.rest * 1000;
    $("#restBox")?.remove();
    document.body.insertAdjacentHTML("beforeend", `<div class="timer" id="restBox"><span>Recupero</span><b id="restLeft">${e.rest}s</b><button class="btn light small" data-a="skipRest">Salta</button></div>`);
  }
  const inp = el.parentElement.querySelectorAll("input"); inp[inp.length - 1].value = s.r;
};
A.skipRest = () => { Session.rest = null; $("#restBox")?.remove(); };
A.addSet = d => { const e = S().activeSession.exercises[+d.i]; const last = e.sets[e.sets.length - 1]; e.sets.push({ w: last?.w || "", r: "", done: false }); save(); render(); };
A.cancelSession = async () => { if (await UI.confirm("Annullare l'allenamento?", "Le serie registrate in questa sessione non verranno salvate.", "Annulla allenamento", true)) { S().activeSession = null; Session.rest = null; $("#restBox")?.remove(); save(); go("train"); } };
A.finishSession = () => {
  TMP.rpe = null; TMP.feel = null;
  UI.sheet("Ottimo lavoro! 💪", `<label class="field"><span>Sforzo percepito (1 = facilissimo, 10 = massimo)</span><div class="chips">${[...Array(10).keys()].map(i => `<span class="chip" data-a="chipPick" data-path="f.rpe" data-v="${i + 1}">${i + 1}</span>`).join("")}</div></label>
    <label class="field"><span>Come ti senti?</span>${UI.chips("f.feel", [["carica", "Carica"], ["soddisfatta", "Soddisfatta"], ["stanca", "Stanca"], ["dolorante", "Un po' dolorante"]], "", false)}</label>
    <label class="field"><span>Note</span><input type="text" id="sessNote" placeholder="es. squat più fluido oggi"></label><button class="btn block" data-a="saveSession">Salva allenamento</button>`);
};
A.saveSession = () => {
  const st = S(), a = st.activeSession;
  const date = st.week && a.day != null ? D.add(st.week.start, a.day) : D.key();
  const log = { id: uid(), date: date > D.key() ? D.key() : date, kind: a.kind, title: a.title, durationMin: Math.round((Date.now() - a.startedAt) / 60000), rpe: +TMP.rpe || null, feeling: TMP.feel || null, note: $("#sessNote").value,
    exercises: a.exercises.map(e => ({ exId: e.exId, name: e.name, unit: e.unit, sets: e.sets.map(s => ({ w: +s.w || 0, r: +s.r || 0, done: s.done })) })) };
  st.logs.push(log);
  const f = st.week && Trainer.findSession(st.week, a.sid); if (f) f.s.status = "done";
  // progressione: aggiorna il carico suggerito nel modello quando tutte le serie sono complete
  if (f && st.program) {
    const tpl = (st.program.days[f.day] || []).find(x => x.title === f.s.title.replace(/ \(versione leggera\)$/, ""));
    if (tpl && !f.s.light) tpl.exercises.forEach(te => { const sug = Trainer.suggestion(st.logs, te, st.profile.weights); if (sug?.w && sug.w > (te.load || 0)) te.load = sug.w; });
  }
  st.activeSession = null; Session.rest = null; $("#restBox")?.remove(); save(); UI.closeSheet(true); go("train/storico");
  const prs = log.exercises.filter(e => { const prev = st.logs.slice(0, -1).flatMap(l => (l.exercises || []).filter(x => x.exId === e.exId)).flatMap(x => x.sets.filter(s => s.done).map(s => Trainer.e1rm(s.w, s.r))); const now = Math.max(0, ...e.sets.filter(s => s.done).map(s => Trainer.e1rm(s.w, s.r))); return now > 0 && prev.length && now > Math.max(...prev); });
  UI.toast(prs.length ? `Nuovo record di forza in ${prs.map(p => p.name).join(", ")}! 🎉` : "Allenamento salvato. Il recupero ora fa la sua parte 🌿", 3500);
};
