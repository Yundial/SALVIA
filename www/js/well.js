// Sezione Benessere: check-in, idratazione, progressi, correlazioni.
const MOODS = [["😔", "Giù"], ["😕", "Così così"], ["😐", "Neutra/o"], ["🙂", "Bene"], ["😄", "Molto bene"]];

V.well = sub => {
  sub = sub || "checkin";
  const body = sub === "acqua" ? Well.waterView() : sub === "progressi" ? Well.progressView() : sub === "relazioni" ? Well.insightsView() : Well.checkinView();
  return `<div class="topbar"><h1>Benessere</h1></div>${tabs("well", [["checkin", "Check-in"], ["acqua", "Idratazione"], ["progressi", "Progressi"], ["relazioni", "Correlazioni"]], sub)}${body}`;
};

const Well = {
  checkinView() {
    const k = D.key();
    const c = TMP.ci || { ...(S().checkins[k] || {}) };
    TMP.ci = c;
    const hist = [...Array(7).keys()].reverse().map(i => S().checkins[D.add(k, -i)]);
    return `<div class="card"><h3>Come ti senti oggi?</h3><p class="small muted">Nessuna risposta è giusta o sbagliata. Rispondi solo a ciò che ti va.</p>
      <div class="mood mt" data-scale="f.ci.mood">${MOODS.map(([e, l], i) => `<button class="${c.mood === i + 1 ? "on" : ""}" data-a="scalePick" data-v="${i + 1}">${e}<small>${l}</small></button>`).join("")}</div>
      <label class="field mt2"><span>Energia</span>${UI.scale("f.ci.energy", c.energy, ["Scarica", "Bassa", "Media", "Buona", "Alta"])}</label>
      <label class="field"><span>Qualità del sonno</span>${UI.scale("f.ci.sleep", c.sleep, ["Pessima", "Scarsa", "Discreta", "Buona", "Ottima"])}</label>
      <label class="field"><span>Ore di sonno (facoltativo)</span><input type="number" step="0.5" value="${esc(c.sleepHours || "")}" data-bind="f.ci.sleepHours" data-type="num"></label>
      <label class="field"><span>Stress</span>${UI.scale("f.ci.stress", c.stress, ["Nessuno", "Lieve", "Medio", "Alto", "Molto alto"])}</label>
      <label class="field"><span>Fame e sazietà oggi</span>${UI.chips("f.ci.hunger", [["regolare", "Regolari"], ["poca", "Poca fame"], ["tanta", "Tanta fame"], ["irregolare", "Altalenanti"], ["non so", "Non ci ho fatto caso"]], c.hunger || "", false)}</label>
      <label class="field"><span>Motivazione ad allenarti</span>${UI.scale("f.ci.motivation", c.motivation, ["Nulla", "Poca", "Media", "Buona", "Tanta"])}</label>
      <label class="field"><span>Indolenzimento muscolare</span>${UI.scale("f.ci.soreness", c.soreness, ["Nessuno", "Lieve", "Medio", "Forte", "Molto forte"])}</label>
      <label class="field"><span>Un pensiero sulla giornata (facoltativo)</span><textarea data-bind="f.ci.note" placeholder="Cosa ti ha fatto stare bene? Cosa è stato difficile?">${esc(c.note || "")}</textarea></label>
      <button class="btn block" data-a="saveCheckin">Salva il check-in</button></div>
      <div class="card"><h3>Ultimi 7 giorni</h3><div class="weekdots mt">${hist.map((h, i) => `<div><span style="font-size:1.3rem">${h?.mood ? MOODS[h.mood - 1][0] : "·"}</span>${D.short[D.dow(D.add(k, i - 6))]}</div>`).join("")}</div></div>`;
  },
  waterView() {
    const st = S(), s = st.settings, k = D.key();
    const today = st.water[k] || [];
    const tot = today.reduce((a, w) => a + w.ml, 0);
    const week = [...Array(7).keys()].reverse().map(i => (st.water[D.add(k, -i)] || []).reduce((a, w) => a + w.ml, 0));
    const glasses = Math.round(tot / s.defaultGlass), goalG = Math.round(s.waterGoalMl / s.defaultGlass);
    return `<div class="card center"><div class="drops" style="justify-content:center">${Array.from({ length: Math.max(goalG, glasses) }, (_, i) => dropSvg(i < glasses)).join("")}</div>
      ${nn() ? `<p>${glasses} bicchieri oggi</p>` : `<div class="water-big mt">${(tot / 1000).toFixed(2).replace(".", ",")} l</div><p class="small muted">${s.showWaterGoal ? "Obiettivo indicativo: " + (s.waterGoalMl / 1000).toFixed(1).replace(".", ",") + " l — è una guida, non un obbligo" : "oggi"}</p>`}
      <div class="chips" style="justify-content:center">${s.glassSizes.map(ml => `<span class="chip ${ml === s.defaultGlass ? "on" : ""}" data-a="addWater" data-ml="${ml}">+ ${ml} ml</span>`).join("")}</div>
      ${today.length ? `<button class="link small mt" data-a="undoWater">Annulla l'ultimo</button>` : ""}</div>
      <div class="card"><h3>Settimana</h3>${Chart.bars(week.map(v => +(v / 1000).toFixed(2)), [...Array(7).keys()].reverse().map(i => D.short[D.dow(D.add(k, -i))]), { color: "#7FA9AE", highlight: 6 })}</div>
      <div class="card"><h3>Impostazioni</h3>
        <label class="field mt"><span>Bicchiere predefinito</span>${UI.chips("settings.defaultGlass", s.glassSizes.map(m => [String(m), m + " ml"]), String(s.defaultGlass), false)}</label>
        <form data-f="glassAdd" class="row mb"><input type="number" name="ml" placeholder="Nuova quantità (ml)" class="grow"><button class="btn light small">Aggiungi</button></form>
        ${UI.toggle("settings.showWaterGoal", s.showWaterGoal, "Mostra l'obiettivo")}
        <label class="field mt"><span>Obiettivo indicativo (ml)</span><input type="number" step="100" value="${s.waterGoalMl}" data-bind="settings.waterGoalMl" data-type="num"></label>
        ${UI.toggle("settings.waterReminders", s.waterReminders, "Promemoria facoltativi", "Orari: " + s.reminderHours.join(", "))}
        <label class="field mt"><span>Orari promemoria</span>${UI.chips("settings.reminderHours", [8, 10, 11, 13, 15, 16, 17, 19, 21].map(h => [String(h), h + ":00"]), s.reminderHours.map(String))}</label>
        ${Notify.native() ? `<p class="tiny muted">Le notifiche arrivano anche ad app chiusa.</p>` : `<button class="btn light small block mt" data-a="icsSheet">📅 Promemoria su iPhone (anche ad app chiusa)</button>`}</div>`;
  },
  progressView() {
    const st = S(), k = D.key();
    const days = Insights.daily(st, 30);
    const labels = days.map(x => x.k.slice(8));
    const wkCount = [...Array(8).keys()].reverse().map(i => { const s = D.add(D.monday(), -7 * i); return st.logs.filter(l => l.date >= s && l.date < D.add(s, 7)).length; });
    const totalSessions = st.logs.length, totalDance = st.logs.filter(l => l.kind === "ballo").length;
    const recov = days.filter(x => x.c).slice(-7);
    const milestones = [[1, "Primo allenamento 🌱"], [5, "5 allenamenti"], [10, "10 allenamenti 💪"], [25, "25 allenamenti"], [50, "50 allenamenti 🏅"], [100, "100 allenamenti 🌳"]].filter(([n]) => totalSessions >= n);
    const s = st.settings;
    return `<div class="card"><h3>Costanza</h3><p class="small muted">Attività completate per settimana · totale ${totalSessions} (di cui ${totalDance} lezioni di ballo)</p>${Chart.bars(wkCount, ["-7", "-6", "-5", "-4", "-3", "-2", "-1", "Ora"], { highlight: 7 })}
      ${milestones.length ? `<div class="mt">${milestones.map(m => `<span class="tag accent">${m[1]}</span>`).join("")}</div>` : ""}</div>
      <div class="card"><h3>Energia e benessere</h3><p class="small muted">Ultimi 30 giorni (dai check-in)</p>${Chart.line([{ name: "Energia", values: days.map(x => x.c?.energy ?? null) }, { name: "Umore", values: days.map(x => x.c?.mood ?? null) }, { name: "Sonno", values: days.map(x => x.c?.sleep ?? null) }], labels)}</div>
      <div class="card"><h3>Recupero</h3>${recov.length ? `<p class="small">Negli ultimi 7 check-in: sonno medio <b>${(recov.reduce((a, x) => a + (x.c.sleep || 0), 0) / recov.length).toFixed(1)}/5</b>, indolenzimento medio <b>${(recov.reduce((a, x) => a + (x.c.soreness || 0), 0) / recov.length).toFixed(1)}/5</b>.</p>` : `<p class="small muted">Fai qualche check-in per vedere il tuo recupero.</p>`}</div>
      <div class="card"><h3>Forza e carichi</h3><p class="small">Trovi la progressione di ogni esercizio in <a href="#train/storico">Allenamento → Progressi</a>.</p></div>
      ${s.bodyTracking ? Well.bodyView() : `<div class="card flat"><p class="small muted">Misurazioni e foto corporee sono disattivate. Il successo qui si misura in forza, costanza, energia e serenità. Puoi attivarle (facoltative e private) dal Profilo.</p></div>`}`;
  },
  bodyView() {
    const st = S();
    return `<div class="card"><h3>Misurazioni (private)</h3><p class="tiny muted">Dati di contesto, non indicatori di valore. Registra solo ciò che ti fa stare bene.</p>
      ${st.measurements.slice().reverse().slice(0, 10).map((m, i) => `<div class="ing"><span class="small">${D.nice(m.date)}</span><span class="small muted">${[m.weight && "peso " + m.weight + " kg", m.waist && "vita " + m.waist, m.hips && "fianchi " + m.hips, m.thigh && "coscia " + m.thigh, m.arm && "braccio " + m.arm].filter(Boolean).join(" · ")}</span><button class="link small" data-a="delMeas" data-i="${st.measurements.length - 1 - i}">×</button></div>`).join("") || `<p class="small muted">Nessuna misurazione.</p>`}
      <button class="btn light small mt" data-a="addMeas">${ICON.plus} Aggiungi</button></div>
      <div class="card"><h3>Foto (private)</h3><div class="gallery" id="gal">${st.photos.map(p => `<img data-a="viewPhoto" data-id="${p.id}" id="ph-${p.id}" alt="">`).join("")}</div>
      <button class="btn light small mt" data-a="addPhoto">${ICON.cam} Aggiungi foto</button><p class="tiny muted">Le foto restano solo su questo dispositivo.</p></div>`;
  },
  insightsView() {
    const res = Insights.compute(S());
    if (res.days < 5) return `<div class="card"><div class="empty"><div class="big">🔍</div><p>Servono almeno 5 check-in per iniziare a vedere collegamenti tra sonno, stress, alimentazione, allenamento e benessere.</p><p class="small">Finora: ${res.days}</p><button class="btn light" data-a="go" data-to="well/checkin">Fai il check-in</button></div></div>`;
    return `<div class="card sage"><p class="small">Sulla base di ${res.days} giorni di check-in. Sono associazioni, non cause: osservale con curiosità.</p></div>
      ${res.items.map(i => `<div class="insight"><div class="kicker">${esc(i.label)}</div><p style="margin:.3em 0 0">${esc(i.text)}</p><div class="tiny muted">${Math.abs(i.r) >= .6 ? "Legame marcato" : "Legame moderato"} · ${i.n} giorni</div></div>`).join("") || `<div class="card"><p class="small">Per ora non emergono collegamenti chiari. Continua con i check-in: con più giorni le tendenze diventano più leggibili.</p></div>`}
      ${AI.configured() ? `<button class="btn light block" data-a="aiInsights">✨ Chiedi al coach di interpretarle</button><div id="aiIns"></div>` : ""}`;
  }
};

FORMS.glassAdd = f => { const ml = +f.ml; if (ml > 0 && ml <= 2000) { const s = S().settings; s.glassSizes = [...new Set([...s.glassSizes, ml])].sort((a, b) => a - b); save(); render(); } };
A.undoWater = () => { S().water[D.key()]?.pop(); save(); render(); };
A.saveCheckin = () => {
  const c = TMP.ci || {};
  if (!c.mood && !c.energy && !c.sleep && !c.stress) { UI.toast("Rispondi almeno a una domanda"); return; }
  const lvl = Safety.check(c.note || ""); if (lvl) S().safety.lastFlag = Date.now();
  S().checkins[D.key()] = { ...c, t: Date.now() }; save(); TMP.ci = null; render();
  const adv = Trainer.recoveryAdvice(S());
  if (lvl) UI.sheet("Un pensiero per te", Safety.card(lvl) + `<button class="btn light block" data-a="closeSheet">Grazie</button>`);
  else if (adv.length) UI.sheet("Grazie per il check-in 🌿", adv.map(a => `<p class="small">${esc(a)}</p>`).join("") + `<button class="btn block" data-a="go" data-to="train/calendario">Vedi il calendario</button>`);
  else UI.toast("Check-in salvato 🌿");
};
A.addMeas = () => UI.sheet("Nuova misurazione", `<p class="small muted">Tutti i campi sono facoltativi.</p><form data-f="meas">${[["weight", "Peso (kg)"], ["waist", "Vita (cm)"], ["hips", "Fianchi (cm)"], ["thigh", "Coscia (cm)"], ["arm", "Braccio (cm)"]].map(([k, l]) => `<label class="field"><span>${l}</span><input type="number" step="0.1" name="${k}"></label>`).join("")}<button class="btn block">Salva</button></form>`);
FORMS.meas = f => { const m = { date: D.key() }; for (const k in f) if (f[k]) m[k] = +f[k]; S().measurements.push(m); save(); UI.closeSheet(true); render(); };
A.delMeas = d => { S().measurements.splice(+d.i, 1); save(); render(); };
A.addPhoto = async () => {
  const file = await Img.pick({ camera: false }); if (!file) return;
  const img = await Img.read(file, 1080, .8);
  const id = uid(); await Store.putBlob(id, img.url);
  S().photos.push({ id, date: D.key() }); save(); render();
};
A.viewPhoto = async d => {
  const url = await Store.getBlob(d.id); const p = S().photos.find(x => x.id === d.id);
  UI.sheet(D.nice(p.date), `<img class="photo-prev" style="max-height:none" src="${url}"><button class="btn danger block mt" data-a="delPhoto" data-id="${d.id}">Elimina foto</button>`);
};
A.delPhoto = async d => { await Store.delBlob(d.id); S().photos = S().photos.filter(p => p.id !== d.id); save(); UI.closeSheet(true); render(); };
A.aiInsights = async (d, el) => {
  el.disabled = true; $("#aiIns").innerHTML = UI.loading();
  const res = Insights.compute(S());
  try {
    const t = await AI.guarded({ system: Chat.system(), messages: [{ role: "user", text: `Ecco le correlazioni emerse dai miei check-in (${res.days} giorni): ${res.items.map(i => i.label + " r=" + i.r.toFixed(2)).join("; ") || "nessuna rilevante"}. Medie: ${JSON.stringify(res.avg)}. Interpretale in modo semplice e prudente (associazione non è causa) e proponi 2-3 piccole azioni gentili e sostenibili.` }], maxTokens: 900 });
    $("#aiIns").innerHTML = `<div class="card ai-text">${UI.md(t)}</div>`;
  } catch (e) { $("#aiIns").innerHTML = `<p class="small">${esc(AI.errMsg(e))}</p>`; }
};
// carica le miniature della galleria dopo il render
new MutationObserver(() => { $$("#gal img:not([src])").forEach(async im => { const id = im.id.slice(3); im.src = (await Store.getBlob(id)) || ""; }); }).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });

A.icsSheet = () => {
  TMP.ics = TMP.ics || { water: S().settings.waterReminders || true, checkin: true, training: !!S().program };
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  UI.sheet("Promemoria nel Calendario", `<p class="small">Su iPhone le web app non possono programmare notifiche da sole: Salvia crea eventi ricorrenti nel <b>Calendario</b> con avviso, che arrivano anche ad app chiusa e senza connessione.</p>
    ${UI.toggle("f.ics.water", TMP.ics.water, "💧 Acqua", "Ogni giorno alle " + S().settings.reminderHours.join(", "))}
    ${UI.toggle("f.ics.checkin", TMP.ics.checkin, "🌿 Check-in serale", "Ogni giorno alle " + S().settings.checkinHour)}
    ${UI.toggle("f.ics.training", TMP.ics.training, "🏋️ Allenamenti e ballo", S().program ? "Ogni settimana, avviso 30 minuti prima" : "Crea prima il programma")}
    <button class="btn block mt" data-a="icsGo">📅 Aggiungi al Calendario</button>
    <div class="card flat mt small"><b>Come funziona</b><ol class="steps mt"><li>Tocca il pulsante: si apre la finestra <i>Aggiungi tutti</i>. Consiglio: scegli un calendario dedicato chiamato "Salvia" (crealo prima nell'app Calendario).</li><li>Se cambi orari o programma, elimina il calendario "Salvia" e ripeti: così non avrai doppioni.</li>${isIOS && window.navigator.standalone ? `<li>Se dall'icona sulla Home non si apre nulla, apri Salvia da <b>Safari</b> e ripeti da lì.</li>` : ""}</ol>
    Le notifiche dei calendari si gestiscono in Impostazioni → Notifiche → Calendario.</div>`);
};
A.icsGo = () => {
  const o = TMP.ics;
  if (!o.water && !o.checkin && !(o.training && S().program)) { UI.toast("Scegli almeno un promemoria"); return; }
  Ics.deliver(Ics.build(o)); UI.toast("Apro il Calendario…");
};
