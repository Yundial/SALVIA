// Sezione Alimentazione: diario, piano settimanale, libertà alimentare.
const FEEL_BEFORE = ["Affamata/o", "Tranquilla/o", "Stanca/o", "Stressata/o", "Annoiata/o", "Di buon umore", "Di fretta"];
const FEEL_AFTER = ["Soddisfatta/o", "Sazia/o", "Piena/o di energia", "Serena/o", "Appesantita/o", "Ancora con fame", "In colpa"];
const SLOTS = ["colazione", "pranzo", "spuntino", "cena"];

V.food = sub => {
  sub = sub || "diario";
  const body = sub === "piano" ? Food.planView() : sub === "liberta" ? Food.libertaView() : Food.diaryView();
  return `<div class="topbar"><h1>Alimentazione</h1></div>${tabs("food", [["diario", "Diario"], ["piano", "Piano settimanale"], ["liberta", "Libertà alimentare"]], sub)}${body}`;
};

const Food = {
  date: null,
  diaryView() {
    const k = Food.date || D.key(), st = S();
    const entries = st.diary[k] || [];
    const variety = Nutri.varietyWeek(st.diary, k);
    const detailed = st.settings.foodTracking;
    return `<div class="datebar"><button class="icon-btn" data-a="dPrev">${ICON.back}</button><b>${k === D.key() ? "Oggi" : D.nice(k)}</b><button class="icon-btn" data-a="dNext" ${k >= D.key() ? "disabled style='opacity:.3'" : ""}>${ICON.next}</button></div>
      ${SLOTS.map(slot => {
        const list = entries.filter(e => e.slot === slot);
        return `<div class="slot-title"><h3>${SLOT_LABEL[slot]}</h3><button class="btn light small" data-a="addMeal" data-slot="${slot}">${ICON.plus} Aggiungi</button></div>
        ${list.map(e => Food.entryCard(e)).join("") || `<p class="small muted" style="margin:0 0 6px">—</p>`}`;
      }).join("")}
      ${detailed ? `<div class="card mt2"><h3>🌈 Varietà degli ultimi 7 giorni</h3>
        <p class="small">${nn() ? (variety.foods >= 20 ? "Stai portando in tavola tanta varietà." : variety.foods >= 10 ? "Buona varietà: ogni nuovo alimento aggiunge qualcosa." : "Ogni giorno è un'occasione per aggiungere un colore in più.") : `<b>${variety.foods}</b> alimenti diversi · <b>${variety.cats}</b> gruppi alimentari`}</p>
        ${variety.micros.length ? `<div>${variety.micros.slice(0, 12).map(m => `<span class="tag">${esc(m)}</span>`).join("")}</div>` : ""}
        <p class="small muted mt">Idee per arricchire: ${Food.weekIdeas(variety).map(esc).join(" ")}</p></div>` : ""}`;
  },
  weekIdeas(v) {
    const ideas = [];
    if (!v.micros.some(m => /omega-3/.test(m))) ideas.push("Pesce azzurro, noci o semi di lino portano omega-3.");
    if (!v.micros.some(m => /ferro/.test(m))) ideas.push("Legumi e verdure a foglia verde (con un po' di vitamina C) sono ottime fonti di ferro.");
    if (!v.micros.some(m => /calcio/.test(m))) ideas.push("Yogurt, formaggi o bevande vegetali arricchite aiutano con il calcio.");
    if (!v.micros.some(m => /fibre|beta-glucani/.test(m))) ideas.push("Cereali integrali e frutta aggiungono fibre.");
    if (!ideas.length) ideas.push("Prova un ortaggio o un cereale che non mangi da un po'.");
    return ideas.slice(0, 2);
  },
  entryCard(e) {
    const detailed = S().settings.foodTracking && !e.simple;
    const bal = Nutri.balance(e.items || []);
    return `<div class="meal ${e.special ? "special" : ""}" data-a="editMeal" data-id="${e.id}"><div class="meal-head"><div class="grow"><div class="kicker">${esc(e.time || "")}${e.special ? " · 🎉 Occasione speciale" : ""}${e.offPlan ? " · fuori piano" : ""}</div>
      <b>${esc(e.title || (e.items || []).map(i => i.name).join(", ") || "Pasto")}</b></div>${detailed && (e.items || []).length && !e.special ? UI.bal(bal) : ""}</div>
      ${e.feelAfter?.length ? `<div class="mt">${e.feelAfter.map(f => `<span class="tag beige">${esc(f)}</span>`).join("")}</div>` : ""}</div>`;
  },

  // ---------- Editor pasto ----------
  editor() {
    const m = TMP.meal, st = S(), detailed = st.settings.foodTracking;
    const bal = Nutri.balance(m.items);
    const ideas = Nutri.ideas(bal, m.slot, m.special);
    return `${UI.chips("f.meal.slot", SLOTS.map(s => [s, SLOT_LABEL[s]]), m.slot, false)}
      <label class="field mt"><span>Orario</span><input type="time" value="${esc(m.time)}" data-bind="f.meal.time"></label>
      ${m.photoUrl ? `<img class="photo-prev mb" src="${m.photoUrl}" alt="">` : ""}
      ${detailed ? `<div class="card flat"><div class="card-title"><h3>Cosa c'è nel piatto</h3></div>
        ${m.items.map((it, i) => `<div class="ing"><div class="grow"><div>${esc(it.name)}</div><div class="tiny muted">${esc(CAT_LABEL[it.cat] || "")}${it.qtyLabel && (nn() ? !/ g$/.test(it.qtyLabel) : true) ? " · " + esc(it.qtyLabel) : !nn() && it.grams ? " · " + it.grams + " g" : ""}</div></div><button class="link" data-a="mealDelItem" data-i="${i}">Rimuovi</button></div>`).join("") || `<p class="small muted">Aggiungi gli alimenti cercandoli, con una foto o descrivendo il pasto a parole.</p>`}
        <div class="row wrap mt"><button class="btn light small" data-a="mealSearch">🔎 Cerca alimento</button><button class="btn light small" data-a="mealBarcode">▦ Codice a barre</button><button class="btn light small" data-a="mealPhoto">${ICON.cam} Scatta foto</button><button class="btn light small" data-a="mealPhoto" data-g="1">🖼️ Galleria</button></div></div>` : ""}
      <label class="field"><span>${detailed ? "Titolo o descrizione (facoltativo)" : "Cosa hai mangiato (facoltativo)"}</span><input type="text" value="${esc(m.title)}" data-bind="f.meal.title" placeholder="es. Pizza con gli amici"></label>
      ${UI.toggle("f.meal.special", m.special, "🎉 Occasione speciale, pasto fuori o in compagnia", "Nessuna analisi: è un momento da vivere")}
      ${detailed && m.items.length && !m.special ? `<div class="card flat mt"><div class="row between"><h3>Equilibrio del piatto</h3>${UI.bal(bal)}</div>
        ${!nn() ? `<div class="nutri mt">${[["Proteine", bal.totals.p], ["Carboidrati", bal.totals.c], ["Grassi", bal.totals.f], ["Fibre", bal.totals.fib]].map(([l, v]) => `<div><b>${Math.round(v)} g</b>${l}</div>`).join("")}</div>` : ""}
        ${ideas.length ? `<p class="small mt"><b>Idee per completarlo, se ti va:</b></p><ul class="small" style="margin:0;padding-left:18px">${ideas.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : `<p class="small mt">Pasto completo: c'è un po' di tutto 🌿</p>`}
        ${m.analysis ? `<div class="small mt ai-text">${UI.md(m.analysis)}</div>` : ""}</div>` : ""}
      <details class="card flat mt"><summary><b>Come ti sentivi?</b> <span class="small muted">(facoltativo)</span></summary>
        <label class="field mt"><span>Fame prima del pasto</span>${UI.scale("f.meal.hungerBefore", m.hungerBefore, ["Nessuna", "Poca", "Media", "Tanta", "Molta"])}</label>
        <label class="field"><span>Prima mi sentivo…</span>${UI.chips("f.meal.feelBefore", FEEL_BEFORE.map(x => [x, x]), m.feelBefore, true, "soft")}</label>
        <label class="field"><span>Sazietà dopo il pasto</span>${UI.scale("f.meal.fullnessAfter", m.fullnessAfter, ["Ancora fame", "Poca", "Giusta", "Piena/o", "Molto piena/o"])}</label>
        <label class="field"><span>Dopo mi sentivo…</span>${UI.chips("f.meal.feelAfter", FEEL_AFTER.map(x => [x, x]), m.feelAfter, true, "soft")}</label>
        <label class="field"><span>Note</span><textarea data-bind="f.meal.note">${esc(m.note)}</textarea></label></details>
      <div class="row mt">${m.id ? `<button class="btn danger grow" data-a="mealDelete">Elimina</button>` : ""}<button class="btn grow" data-a="mealSave">Salva</button></div>`;
  },
  openEditor(meal) {
    TMP.meal = meal;
    UI.sheet(meal.id ? "Modifica pasto" : "Aggiungi pasto", Food.editor());
  },
  refresh() { UI.setSheet(Food.editor()); },

  // ---------- Ricerca alimenti ----------
  searchView(q = "", online = null) {
    const nq = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const local = q ? FOODS.filter(f => f.id.replace(/-/g, " ").includes(nq.replace(/-/g, " ")) || f.name.toLowerCase().includes(q.toLowerCase())).slice(0, 30) : FOODS.filter(f => ["prot", "carb", "verd", "frutta", "latt"].includes(f.cat)).slice(0, 0);
    return `<button class="link mb" data-a="mealBack">${"← Torna al pasto"}</button>
      <input type="search" id="fq" placeholder="Cerca un alimento (es. yogurt, pasta, mela…)" value="${esc(q)}" autofocus>
      <div class="mt">${local.map(f => `<div class="result" data-a="pickFood" data-id="${f.id}"><div><div>${esc(f.name)}</div><div class="tiny muted">${esc(CAT_LABEL[f.cat])}</div></div><span class="tag">+</span></div>`).join("")}
      ${q && !local.length ? `<p class="small muted">Nessun risultato nel database locale.</p>` : ""}
      ${online ? online : q ? `<button class="btn beige small block" data-a="searchOnline">Cerca anche online (Open Food Facts)</button>` : `<p class="small muted">Scrivi il nome di un alimento. Se non lo trovi puoi cercarlo online tra i prodotti confezionati.</p>`}</div>`;
  },
  bindSearch() {
    const i = $("#fq"); if (!i) return;
    i.focus();
    i.addEventListener("input", () => { const v = i.value, pos = i.selectionStart; UI.setSheet(Food.searchView(v)); Food.bindSearch(); const n = $("#fq"); n.value = v; n.setSelectionRange(pos, pos); });
  },
  portionView(food) {
    const g = food.portion || 100;
    const pc = PIECES[food.id];
    const modes = [...(pc ? [["pezzi", "Quantità (" + pc[2] + ")"]] : []), ["porzione", "Porzione"], ...(!nn() ? [["grammi", "Grammi"]] : [])];
    if (!modes.some(m => m[0] === TMP.pmode)) TMP.pmode = modes[0][0];
    const mode = TMP.pmode;
    const defCount = pc ? Math.max(1, Math.round(g / pc[0])) : 1;
    if (TMP.pcount == null) TMP.pcount = defCount;
    return `<button class="link mb" data-a="mealSearch">← Indietro</button><h3>${esc(food.name)}</h3><p class="small muted">${esc(CAT_LABEL[food.cat] || "")}${food.micros ? " · " + esc(food.micros) : ""}</p>
      ${modes.length > 1 ? `<div class="tabs mt">${modes.map(([k, l]) => `<button class="tab ${mode === k ? "on" : ""}" data-a="pmode" data-m="${k}" data-id="${food.id}">${l}</button>`).join("")}</div>` : ""}
      ${mode === "pezzi" ? `<div class="row center" style="justify-content:center;gap:18px"><button class="icon-btn" data-a="pcount" data-d="-1" data-id="${food.id}">−</button><div><div style="font-family:var(--serif);font-size:2.2rem">${TMP.pcount}</div><div class="small muted">${TMP.pcount === 1 ? pc[1] : pc[2]}</div></div><button class="icon-btn" data-a="pcount" data-d="1" data-id="${food.id}">${ICON.plus}</button></div>
          <div class="chips mt" style="justify-content:center">${[1, 2, 3, 5, 7, 10].map(n => `<span class="chip ${TMP.pcount === n ? "on" : ""}" data-a="pcountSet" data-n="${n}" data-id="${food.id}">${n}</span>`).join("")}</div>`
        : mode === "porzione" ? `<label class="field"><span>Porzione</span>${UI.chips("f.portion", [["0.6", "Piccola"], ["1", "Normale"], ["1.5", "Abbondante"]], TMP.portion || "1", false)}</label>`
        : `<label class="field"><span>Quantità indicativa (g)</span><input type="number" id="pg" value="${g}" inputmode="numeric"></label><div class="chips">${[0.5, 1, 1.5, 2].map(x => `<span class="chip" data-a="setGrams" data-g="${Math.round(g * x)}">${Math.round(g * x)} g</span>`).join("")}</div>`}
      <button class="btn block mt2" data-a="addFood" data-id="${food.id}">Aggiungi al pasto</button>`;
  },

  // ---------- Piano settimanale ----------
  planDay: null,
  planView() {
    const mp = S().mealPlan;
    if (!mp) return `<div class="card"><div class="empty"><div class="big">🗓️</div><h3>Il tuo piano settimanale</h3><p class="small">Pasti completi e vari, costruiti su preferenze, orari, impegni e allenamenti. Nessuna dieta ipocalorica.</p></div>
      <button class="btn block" data-a="genPlan">Genera dal ricettario</button>${AI.configured() ? `<button class="btn light block mt" data-a="genPlanAI">Genera con l'AI</button>` : ""}</div>`;
    const d = Food.planDay ?? D.dow(D.key());
    const day = mp.days.find(x => x.day === d);
    return `<div class="daypick">${D.short.map((l, i) => `<button class="${i === d ? "on" : ""}" data-a="planDaySel" data-d="${i}">${l}${mp.days[i]?.training ? '<span class="dot"></span>' : ""}</button>`).join("")}</div>
      ${day.training ? `<p class="small muted">🏃 Giorno di movimento: il piano include uno spuntino intorno all'allenamento.</p>` : ""}${day.busy ? `<p class="small muted">⏱️ Giornata piena: ricette veloci.</p>` : ""}
      ${day.meals.map(m => `<div class="meal" data-a="openPlanMeal" data-day="${d}" data-slot="${m.slot}" data-rid="${esc(m.recipe.id)}"><div class="meal-head"><div class="grow"><div class="kicker">${SLOT_LABEL[m.slot]} · ${m.time}${m.note ? " · " + esc(m.note) : ""}</div><b>${esc(m.recipe.name)}</b><div class="tiny muted">${m.recipe.time ? m.recipe.time + " min" : ""}</div></div>${UI.bal(Nutri.balance(m.recipe.ingredients))}</div></div>`).join("")}
      <div class="row wrap mt2"><button class="btn light small grow" data-a="shopList">🛒 Lista della spesa</button><button class="btn beige small grow" data-a="regenPlan">Rigenera settimana</button></div>
      <p class="tiny muted mt">Il piano è una guida flessibile: puoi sostituire un pasto o un ingrediente in qualsiasi momento, senza modificare il resto. Le quantità sono indicative; eventuali indicazioni quantitative personalizzate vanno concordate con un professionista.</p>`;
  },
  findPlanMeal(day, slot, rid) {
    const d = S().mealPlan?.days.find(x => x.day === +day);
    return d?.meals.find(m => m.slot === slot && m.recipe.id === rid);
  },
  recipeView(day, m) {
    const r = m.recipe, nut = r.aiNutrition && !r.ingredients.some(i => i.p) ? r.aiNutrition : Recipe.nutrition(r), bal = Nutri.balance(r.ingredients);
    const alts = Planner.alternativesFor(m, S().profile).slice(0, 4);
    return `<div class="kicker">${SLOT_LABEL[m.slot]} · ${m.time}${r.time ? " · " + r.time + " min" : ""}</div><h2 class="mb">${esc(r.name)}</h2>
      <div class="row between mb">${UI.bal(bal)}<span class="tiny muted">${r.source === "ai" ? "Creata dall'AI" : "Dal ricettario"}</span></div>
      <div class="card flat"><h3 class="mb">Ingredienti</h3>${r.ingredients.map((i, idx) => `<div class="ing"><div class="grow">${esc(i.name)}${i.qty ? ` <span class="muted small">· ${esc(i.qty)}</span>` : ""}</div>${i.foodId || i.grams ? `<button class="link small" data-a="swapIng" data-day="${day}" data-slot="${m.slot}" data-rid="${esc(r.id)}" data-i="${idx}">Sostituisci</button>` : ""}</div>`).join("")}</div>
      <div class="card flat"><h3 class="mb">Procedimento</h3><ol class="steps">${(r.steps || []).map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>
      <div class="card flat"><h3 class="mb">Informazioni nutrizionali essenziali</h3>
        ${nn() ? `<p class="small">${[bal.P && "fonte proteica", bal.C && "carboidrati per l'energia", bal.F && "grassi buoni", bal.V && "verdure o frutta"].filter(Boolean).join(", ") || "—"}.</p>` : `<div class="nutri">${[["Proteine", nut.p], ["Carboidrati", nut.c], ["Grassi", nut.f], ["Fibre", nut.fib]].map(([l, v]) => `<div><b>${Math.round(v)} g</b>${l}</div>`).join("")}</div>`}
        ${(() => { const mic = [...new Set(r.ingredients.flatMap(i => (i.micros || "").split(",").map(x => x.trim()).filter(Boolean)))]; return mic.length ? `<div class="mt">${mic.slice(0, 8).map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>` : ""; })()}</div>
      <div class="card flat"><h3 class="mb">Alternative</h3>${(r.alternatives || []).map(a => `<p class="small">• ${esc(a)}</p>`).join("")}${alts.map(a => `<div class="result" data-a="swapMealTo" data-day="${day}" data-slot="${m.slot}" data-rid="${esc(r.id)}" data-to="${esc(a.id)}"><span class="small">${esc(a.name)}</span><span class="tag">Scegli</span></div>`).join("")}
        ${AI.configured() ? `<button class="btn light small block mt" data-a="swapMealAI" data-day="${day}" data-slot="${m.slot}" data-rid="${esc(r.id)}">✨ Chiedi un'alternativa all'AI</button>` : ""}</div>
      <div class="row"><button class="btn grow" data-a="eatPlanned" data-day="${day}" data-slot="${m.slot}" data-rid="${esc(r.id)}">L'ho mangiato</button><button class="btn beige grow" data-a="addMeal" data-slot="${m.slot}" data-off="1">Ho mangiato altro</button></div>`;
  },

  // ---------- Libertà alimentare ----------
  libertaView() {
    const last = S().liberta.slice(-4).reverse();
    return `<div class="card sage"><h2>La mia libertà alimentare</h2><p class="small">Raccontami un'occasione: una cena fuori, una festa, una voglia. Ti aiuto a viverla con serenità, senza cambiare i pasti prima o dopo.</p>
      <textarea id="libText" placeholder="Stasera esco con il mio ragazzo e probabilmente mangeremo una pizza e prenderemo anche un dolce."></textarea>
      <div class="chips mt">${["Stasera esco con il mio ragazzo e probabilmente mangeremo una pizza e prenderemo anche un dolce.", "Domani ho una festa e vorrei mangiare qualche dolce senza sentirmi in colpa.", "Oggi ho voglia di mangiare qualcosa di più sfizioso rispetto al mio solito.", "Ho mangiato qualcosa di diverso da quello previsto nel piano."].map(t => `<span class="chip" data-a="libFill" data-t="${esc(t)}">${esc(t.length > 40 ? t.slice(0, 38) + "…" : t)}</span>`).join("")}</div>
      <button class="btn block mt" data-a="libSend">Parliamone</button></div>
      <div id="libOut"></div>
      ${last.map(l => `<div class="card"><p class="small muted">${esc(l.text)}</p><div class="ai-text">${UI.md(l.reply)}</div></div>`).join("")}`;
  },
  libertaOffline(t) {
    const x = t.toLowerCase();
    const what = /pizza/.test(x) ? "la pizza" : /dolc|torta|gelat|cioccol/.test(x) ? "i dolci" : /aperitiv|spritz/.test(x) ? "l'aperitivo" : /ristorant|cena fuori|esco/.test(x) ? "la cena fuori" : /festa|compleann/.test(x) ? "la festa" : "questo momento";
    if (/diverso|fuori piano|non previsto/.test(x)) return "Nessun problema: il piano è una guida, non una regola. Puoi segnare nel diario quello che hai mangiato davvero e **il resto del piano resta com'è**, senza modifiche per compensare.\n\nUn'alimentazione equilibrata si costruisce nel tempo: un singolo pasto non ne determina la qualità.";
    return `Che bello, goditi ${what}! 🌿 Mangiare è anche condivisione, piacere e relazione, e tutto questo fa parte del benessere.\n- **Prima**: fai i tuoi pasti normali durante la giornata, senza saltarli né ridurli "per fare spazio". Arrivare con una fame moderata ti aiuta a goderti di più il momento.\n- **Durante**: scegli liberamente ciò che ti va. Mangia con calma, gusta i sapori e ascolta come cambia la fame man mano.\n- **Il dolce**: se lo desideri, prendilo. Non c'è niente da "meritare" o da bilanciare.\n- **Dopo**: al pasto successivo torna semplicemente alla tua routine, senza modificare nulla.\n\nUna serata non definisce la tua alimentazione: la definiscono le abitudini di tutte le settimane.`;
  }
};

Food.offToFood = p => {
  const n = p.nutriments || {}; const name = (p.product_name_it || p.product_name || "Prodotto") + (p.brands ? " · " + p.brands.split(",")[0] : "");
  const cats = (p.categories_tags || []).join(" ");
  const cat = /snack|sweet|chocolate|biscuit|dessert|confection/.test(cats) ? "sfizi" : /dairy|yogurt|chees|milk/.test(cats) ? "latt" : /meat|fish|egg/.test(cats) ? "prot" : /legum/.test(cats) ? "leg" : /cereal|bread|pasta|rice/.test(cats) ? "carb" : /fruit/.test(cats) ? "frutta" : /vegetable/.test(cats) ? "verd" : /beverage|drink/.test(cats) ? "bev" : (n.proteins_100g || 0) > 15 ? "prot" : (n.carbohydrates_100g || 0) > 40 ? "carb" : "sfizi";
  const id = "off-" + p.code;
  const serving = +p.serving_quantity || 0;
  const f = { id, name, cat, p: +n.proteins_100g || 0, c: +n.carbohydrates_100g || 0, f: +n.fat_100g || 0, fib: +n.fiber_100g || 0, portion: serving || 100, allergens: [], micros: "", source: "Open Food Facts" };
  if (serving) PIECES[id] = [serving, "porzione della confezione", "porzioni della confezione"];
  (TMP.online ||= {})[id] = f; return f;
};

// ---------- Scanner codice a barre ----------
const Scan = {
  stream: null, reader: null, timer: null, done: false,
  loadZXing() {
    if (window.ZXing) return Promise.resolve();
    return new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/@zxing/library@0.20.0/umd/index.min.js"; sc.onload = res; sc.onerror = () => rej(new Error("Lettore non disponibile offline")); document.head.appendChild(sc); });
  },
  async start(video, onCode) {
    Scan.done = false;
    const found = code => { if (Scan.done) return; Scan.done = true; try { navigator.vibrate?.(80); } catch (e) { } Scan.stop(); onCode(code); };
    if ("BarcodeDetector" in window) {
      let formats = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"];
      try { const sup = await BarcodeDetector.getSupportedFormats(); if (sup.length) formats = formats.filter(f => sup.includes(f)); } catch (e) { }
      const det = new BarcodeDetector({ formats });
      Scan.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      video.srcObject = Scan.stream; await video.play();
      const loop = async () => { if (!Scan.stream || Scan.done) return; try { const r = await det.detect(video); if (r[0]?.rawValue) return found(r[0].rawValue); } catch (e) { } Scan.timer = setTimeout(loop, 200); };
      loop();
    } else {
      await Scan.loadZXing();
      Scan.reader = new ZXing.BrowserMultiFormatReader();
      await Scan.reader.decodeFromConstraints({ video: { facingMode: { ideal: "environment" } } }, video, res => { if (res) found(res.getText()); });
    }
  },
  stop() {
    clearTimeout(Scan.timer);
    Scan.stream?.getTracks().forEach(t => t.stop()); Scan.stream = null;
    try { Scan.reader?.reset(); } catch (e) { } Scan.reader = null;
  },
  async lookup(code) {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=code,product_name,product_name_it,brands,nutriments,serving_quantity,categories_tags`);
    const d = await r.json();
    if (d.status !== 1 || !d.product) return null;
    d.product.code = d.product.code || code;
    return Food.offToFood(d.product);
  }
};
A.mealBarcode = async () => {
  UI.setSheet(`<button class="link mb" data-a="mealBack">← Torna al pasto</button><h3>Inquadra il codice a barre</h3>
    <video id="scanVideo" playsinline muted autoplay style="width:100%;border-radius:16px;background:#222;aspect-ratio:4/3;object-fit:cover"></video>
    <p class="small muted" id="scanMsg">Avvio la fotocamera…</p>
    <form data-f="barcodeManual" class="row"><input type="text" name="code" inputmode="numeric" placeholder="Oppure scrivi il numero sotto il codice" class="grow"><button class="btn small">Cerca</button></form>`);
  try {
    await Scan.start($("#scanVideo"), code => Food.barcodeFound(code));
    const m = $("#scanMsg"); if (m) m.textContent = "Tieni il codice ben illuminato e dritto, a circa 15 cm.";
  } catch (e) {
    const m = $("#scanMsg"); if (m) m.textContent = (e.name === "NotAllowedError" ? "Permesso fotocamera negato: abilitalo nelle impostazioni del telefono." : "Fotocamera non disponibile (" + e.message + ").") + " Puoi scrivere il numero del codice qui sotto.";
  }
};
FORMS.barcodeManual = f => { const c = (f.code || "").replace(/\D/g, ""); if (c.length >= 6) { Scan.stop(); Food.barcodeFound(c); } else UI.toast("Numero non valido"); };
Food.barcodeFound = async code => {
  UI.setSheet(UI.loading("Cerco il prodotto " + esc(code) + "…"));
  try {
    const f = await Scan.lookup(code);
    if (f) { TMP.portion = "1"; TMP.pcount = null; TMP.pmode = null; UI.setSheet(Food.portionView(f)); }
    else UI.setSheet(`<p>Prodotto <b>${esc(code)}</b> non trovato nel database Open Food Facts.</p><div class="row"><button class="btn light grow" data-a="mealSearch">Cerca per nome</button><button class="btn beige grow" data-a="mealBarcode">Riprova</button></div>`);
  } catch (e) { UI.setSheet(`<p>Non riesco a cercare il prodotto: controlla la connessione.</p><button class="btn light block" data-a="mealBack">Torna al pasto</button>`); }
};

// ---------- Azioni diario ----------
A.dPrev = () => { Food.date = D.add(Food.date || D.key(), -1); render(); };
A.dNext = () => { const n = D.add(Food.date || D.key(), 1); if (n <= D.key()) { Food.date = n; render(); } };
A.addMeal = d => {
  const date = ROUTE.name === "food" && Food.date ? Food.date : D.key();
  Food.openEditor({ id: null, date, slot: d.slot || "pranzo", time: D.hm(), items: [], title: "", special: false, note: "", hungerBefore: 0, fullnessAfter: 0, feelBefore: [], feelAfter: [], offPlan: !!d.off });
};
A.editMeal = d => {
  const date = Food.date || D.key();
  const e = (S().diary[date] || []).find(x => x.id === d.id);
  if (!e) return;
  Food.openEditor({ ...JSON.parse(JSON.stringify(e)), date, feelBefore: e.feelBefore || [], feelAfter: e.feelAfter || [] });
  if (e.photo) Store.getBlob(e.photo).then(u => { if (u && TMP.meal?.id === e.id) { TMP.meal.photoUrl = u; Food.refresh(); } });
};
A.mealDelItem = d => { TMP.meal.items.splice(+d.i, 1); Food.refresh(); };
A.mealBack = () => { Scan.stop(); Food.refresh(); };
A.mealSearch = () => { Scan.stop(); UI.setSheet(Food.searchView()); Food.bindSearch(); };
A.pickFood = d => { const f = foodById(d.id); TMP.portion = "1"; TMP.pcount = null; TMP.pmode = null; UI.setSheet(Food.portionView(f)); };
A.setGrams = d => { $("#pg").value = d.g; };
const foodById = id => FOOD_BY_ID[id] || TMP.online?.[id];
A.pmode = d => { TMP.pmode = d.m; UI.setSheet(Food.portionView(foodById(d.id))); };
A.pcount = d => { TMP.pcount = Math.max(1, (TMP.pcount || 1) + +d.d); UI.setSheet(Food.portionView(foodById(d.id))); };
A.pcountSet = d => { TMP.pcount = +d.n; UI.setSheet(Food.portionView(foodById(d.id))); };
A.addFood = d => {
  const f = foodById(d.id), pc = PIECES[f.id];
  let g, qtyLabel = "";
  if (TMP.pmode === "pezzi" && pc) { g = pc[0] * TMP.pcount; qtyLabel = TMP.pcount + " " + (TMP.pcount === 1 ? pc[1] : pc[2]); }
  else if (TMP.pmode === "grammi" && $("#pg")) { g = +($("#pg").value || f.portion || 100); qtyLabel = Math.round(g) + " g"; }
  else { const k = +(TMP.portion || 1); g = Math.round((f.portion || 100) * k); qtyLabel = "porzione " + (k < 1 ? "piccola" : k > 1 ? "abbondante" : "normale"); }
  TMP.meal.items.push({ ...Nutri.itemFromFood(f, g), qtyLabel });
  TMP.pcount = null; TMP.portion = "1";
  Food.refresh(); UI.toast("Aggiunto");
};
A.searchOnline = async () => {
  const q = $("#fq").value.trim(); if (!q) return;
  UI.setSheet(Food.searchView(q, UI.loading("Cerco tra i prodotti…")));
  try {
    const r = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&json=1&page_size=15&fields=code,product_name,product_name_it,brands,nutriments,serving_quantity,allergens_tags,categories_tags`);
    const data = await r.json();
    TMP.online = {};
    const list = (data.products || []).filter(p => (p.product_name_it || p.product_name) && p.nutriments).map(Food.offToFood);
    UI.setSheet(Food.searchView(q, list.length ? `<p class="kicker mt">Prodotti online</p>` + list.map(f => `<div class="result" data-a="pickFood" data-id="${f.id}"><div><div>${esc(f.name)}</div><div class="tiny muted">${esc(CAT_LABEL[f.cat])} · Open Food Facts</div></div><span class="tag">+</span></div>`).join("") : `<p class="small muted">Nessun prodotto trovato online.</p>`));
    Food.bindSearch();
  } catch (e) { UI.setSheet(Food.searchView(q, `<p class="small muted">Ricerca online non disponibile: controlla la connessione.</p>`)); Food.bindSearch(); }
};
A.mealPhoto = async d => {
  const file = await Img.pick({ camera: !d.g }); if (!file) return;
  const img = await Img.read(file, 1024);
  const thumb = await Img.read(file, 480, .75);
  TMP.meal.photoUrl = thumb.url; TMP.mealImg = img;
  UI.setSheet(`<img class="photo-prev" src="${thumb.url}"><div id="phOut">${AI.configured() ? UI.loading("Riconosco gli alimenti nel piatto…") : Food.manualTagView()}</div>`);
  if (!AI.configured()) return;
  try {
    const res = await AI.json(AI.RULES + "\nAnalizzi foto di piatti. Non stimare mai calorie.", `Analizza la foto del pasto (${SLOT_LABEL[TMP.meal.slot]}). Identifica per quanto possibile gli alimenti presenti, distinguendo fonti proteiche, carboidrati, grassi, verdure e frutta. Rispondi in JSON con questa struttura:
{"piatto": "nome breve", "descrizione": "1-2 frasi su ingredienti e nutrienti principali", "alimenti": [{"nome": "...", "categoria": "prot|carb|grassi|verd|frutta|latt|leg|sfizi|bev|cond", "grammi_stimati": 0, "proteine_g": 0, "carboidrati_g": 0, "grassi_g": 0, "fibre_g": 0}], "varieta": "1-2 frasi non giudicanti sulla varietà nutrizionale e se il pasto contiene i componenti di un pasto equilibrato", "suggerimenti": ["massimo 3 idee ADDITIVE e facoltative per renderlo più completo"]}
Se il cibo è un dolce o un piatto da occasione speciale, accoglilo con naturalezza e lascia vuoti i suggerimenti.`, { mime: img.mime, data: img.data });
    TMP.photoRes = res;
    $("#phOut").innerHTML = `<h3 class="mt">${esc(res.piatto || "Il tuo piatto")}</h3><p class="small">${esc(res.descrizione || "")}</p>
      ${(res.alimenti || []).map(a => `<div class="ing"><span>${esc(a.nome)}</span><span class="tag">${esc(CAT_LABEL[a.categoria] || a.categoria || "")}</span></div>`).join("")}
      <p class="small mt"><b>Varietà:</b> ${esc(res.varieta || "")}</p>
      ${(res.suggerimenti || []).length ? `<p class="small"><b>Idee facoltative:</b></p><ul class="small">${res.suggerimenti.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
      <div class="row mt"><button class="btn beige grow" data-a="mealBack">Annulla</button><button class="btn grow" data-a="photoUse">Aggiungi al pasto</button></div>`;
  } catch (e) { $("#phOut").innerHTML = `<p class="small">${esc(AI.errMsg(e))}</p>` + Food.manualTagView(); }
};
Food.manualTagView = () => `<p class="small mt">${AI.configured() ? "" : "Il riconoscimento automatico richiede l'AI (Profilo → Intelligenza artificiale). "}Puoi indicare tu cosa c'è nel piatto:</p>
  ${UI.chips("f.photoCats", [["prot", "Fonte proteica"], ["carb", "Carboidrati"], ["verd", "Verdure"], ["frutta", "Frutta"], ["grassi", "Grassi buoni"], ["latt", "Latticini"], ["leg", "Legumi"], ["sfizi", "Qualcosa di sfizioso"]], TMP.photoCats || [])}
  <div class="row mt"><button class="btn beige grow" data-a="mealBack">Indietro</button><button class="btn grow" data-a="photoManual">Usa la foto</button></div>`;
A.photoManual = () => {
  (TMP.photoCats || []).forEach(c => TMP.meal.items.push({ name: CAT_LABEL[c] + " (dalla foto)", cat: c, grams: 0, p: 0, c: 0, f: 0, fib: 0 }));
  TMP.photoCats = []; Food.refresh();
};
A.photoUse = () => {
  const r = TMP.photoRes || {};
  (r.alimenti || []).forEach(a => {
    const name = a.nome || "Alimento";
    const local = FOODS.find(f => f.name.toLowerCase() === name.toLowerCase());
    TMP.meal.items.push(local && a.grammi_stimati ? Nutri.itemFromFood(local, +a.grammi_stimati) : { name, cat: a.categoria || "cond", grams: Math.round(+a.grammi_stimati || 0), p: +a.proteine_g || 0, c: +a.carboidrati_g || 0, f: +a.grassi_g || 0, fib: +a.fibre_g || 0 });
  });
  if (!TMP.meal.title && r.piatto) TMP.meal.title = r.piatto;
  TMP.meal.analysis = [r.varieta, ...(r.suggerimenti || []).map(s => "- " + s)].filter(Boolean).join("\n");
  Food.refresh();
};
A.mealSave = async () => {
  const m = TMP.meal, st = S();
  const lvl = Safety.check((m.note || "") + " " + (m.title || ""));
  if (lvl) st.safety.lastFlag = Date.now();
  let photo = m.photo || null;
  if (m.photoUrl && !m.photo) { photo = uid(); await Store.putBlob(photo, m.photoUrl); }
  const entry = { id: m.id || uid(), slot: m.slot, time: m.time, title: m.title, items: m.items, special: m.special, simple: !st.settings.foodTracking, photo,
    hungerBefore: m.hungerBefore, fullnessAfter: m.fullnessAfter, feelBefore: m.feelBefore, feelAfter: m.feelAfter, note: m.note, analysis: m.analysis || "", fromPlan: m.fromPlan || null, offPlan: m.offPlan };
  const list = (st.diary[m.date] ||= []);
  const i = list.findIndex(x => x.id === entry.id);
  if (i >= 0) list[i] = entry; else list.push(entry);
  list.sort((a, b) => D.toMin(a.time) - D.toMin(b.time));
  save(); UI.closeSheet(true); render();
  if (lvl || (m.feelAfter || []).includes("In colpa")) UI.sheet("Un pensiero per te", Safety.card(Math.max(1, lvl)) + `<button class="btn light block" data-a="closeSheet">Grazie</button>`);
  else UI.toast(m.offPlan ? "Diario aggiornato. Il resto del piano resta com'è 🌿" : "Registrato 🌿");
};
A.mealDelete = async () => {
  const m = TMP.meal;
  if (!(await UI.confirm("Eliminare questo pasto?", "Verrà rimosso dal diario."))) { Food.openEditor(m); return; }
  const list = S().diary[m.date] || [];
  const e = list.find(x => x.id === m.id); if (e?.photo) Store.delBlob(e.photo);
  S().diary[m.date] = list.filter(x => x.id !== m.id); save(); render();
};

// ---------- Azioni piano ----------
A.planDaySel = d => { Food.planDay = +d.d; render(); };
A.genPlan = () => { S().mealPlan = Planner.week(S().profile, S().program); save(); Food.planDay = D.dow(D.key()); go("food/piano"); render(); UI.toast("Piano creato 🗓️"); };
A.regenPlan = async () => {
  const opts = `<p>Vuoi creare un nuovo piano per la settimana? Quello attuale verrà sostituito.</p><button class="btn block" data-a="genPlan">Dal ricettario</button>${AI.configured() ? `<button class="btn light block mt" data-a="genPlanAI">Con l'AI (più personalizzato)</button>` : ""}`;
  UI.sheet("Nuovo piano", opts);
};
A.genPlanAI = async () => {
  UI.sheet("Creo il tuo piano", UI.loading("L'AI sta preparando 7 giorni di pasti completi e vari… può richiedere un minuto."));
  const st = S(), p = st.profile;
  const tdays = Planner.trainingDaysFromProgram(st.program);
  try {
    const res = await AI.json(Chat.system(), `Crea un piano alimentare settimanale (7 giorni, lunedì=0) con colazione, pranzo, spuntino e cena. Deve essere vario, equilibrato, saziante e MAI ipocalorico o restrittivo; includi con naturalezza anche qualche piatto sfizioso.
Giorni con allenamento o ballo: ${tdays.map(d => D.days[d] + " (" + Planner.workoutTimeFor(st.program, d, p) + ")").join(", ") || "nessuno"}: in quei giorni lo spuntino va posizionato prima o dopo l'allenamento e i pasti includono carboidrati adeguati. Giorni con poco tempo: ${p.busyDays.map(d => D.days[d]).join(", ") || "nessuno"} (ricette ≤15 min).
Rispetta stile alimentare, allergie, alimenti non graditi e orari. Ricette semplici e italiane, quantità indicative per 1 persona. Procedimento max 3 passi brevi.
JSON: {"days":[{"day":0,"meals":[{"slot":"colazione|pranzo|spuntino|cena","time":"HH:MM","name":"...","time_min":10,"ingredients":[{"name":"...","qty":"80 g","grams":80,"cat":"prot|carb|grassi|verd|frutta|latt|leg|sfizi|bev|cond"}],"steps":["..."],"nutrition":{"protein_g":0,"carbs_g":0,"fat_g":0,"fiber_g":0},"alternatives":["...","..."]}]}]}`, null, 16000);
    const days = (res.days || []).slice(0, 7).map((dd, i) => ({ day: dd.day ?? i, training: tdays.includes(dd.day ?? i), busy: p.busyDays.includes(dd.day ?? i), meals: (dd.meals || []).map(m => ({ slot: m.slot, time: m.time || p.mealTimes[m.slot], recipe: { ...Recipe.fromAI(m), slot: m.slot } })) }));
    if (days.length < 7) throw new Error("piano incompleto");
    st.mealPlan = { weekStart: D.monday(), created: Date.now(), source: "ai", days }; save();
    UI.closeSheet(true); Food.planDay = D.dow(D.key()); go("food/piano"); render(); UI.toast("Piano creato con l'AI ✨");
  } catch (e) { UI.setSheet(`<p>${esc(AI.errMsg(e))}</p><button class="btn block" data-a="genPlan">Usa il ricettario</button>`); }
};
A.openPlanMeal = d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (!m) return;
  UI.sheet("Ricetta", Food.recipeView(+d.day, m));
};
A.swapMealTo = d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (!m) return;
  const raw = RECIPES.find(r => r.id === d.to); const rec = Diet.adaptRecipe(raw, S().profile);
  if (!rec) return;
  m.recipe = rec; save(); UI.setSheet(Food.recipeView(+d.day, m)); render(); UI.toast("Pasto sostituito");
};
A.swapMealAI = async d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (!m) return;
  UI.setSheet(UI.loading("Cerco un'alternativa…"));
  try {
    const res = await AI.json(Chat.system(), `Proponi UNA ricetta alternativa per ${SLOT_LABEL[m.slot]} di ${D.days[d.day]} al posto di "${m.recipe.name}", con un equilibrio simile e rispettando preferenze e allergie. JSON: {"name":"...","time_min":15,"ingredients":[{"name":"...","qty":"...","grams":0,"cat":"..."}],"steps":["..."],"nutrition":{"protein_g":0,"carbs_g":0,"fat_g":0,"fiber_g":0},"alternatives":["..."]}`);
    m.recipe = { ...Recipe.fromAI(res), slot: m.slot }; save(); render(); UI.setSheet(Food.recipeView(+d.day, m)); UI.toast("Pasto sostituito ✨");
  } catch (e) { UI.setSheet(`<p>${esc(AI.errMsg(e))}</p>`); }
};
A.swapIng = async d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (!m) return;
  const item = m.recipe.ingredients[+d.i];
  const subs = item.foodId ? Planner.ingredientSubs(item, S().profile) : [];
  UI.setSheet(`<button class="link mb" data-a="openPlanMealBack" data-day="${d.day}" data-slot="${d.slot}" data-rid="${esc(d.rid)}">← Torna alla ricetta</button><h3>Al posto di ${esc(item.name)}</h3>
    ${subs.map(f => `<div class="result" data-a="swapIngTo" data-day="${d.day}" data-slot="${d.slot}" data-rid="${esc(d.rid)}" data-i="${d.i}" data-to="${f.id}"><span>${esc(f.name)}</span><span class="tag">Scegli</span></div>`).join("") || `<p class="small muted">Nessuna sostituzione nel database.</p>`}
    ${AI.configured() ? `<button class="btn light block mt" data-a="swapIngAI" data-day="${d.day}" data-slot="${d.slot}" data-rid="${esc(d.rid)}" data-i="${d.i}">✨ Chiedi all'AI</button>` : ""}`);
};
A.openPlanMealBack = d => { const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (m) UI.setSheet(Food.recipeView(+d.day, m)); };
A.swapIngTo = d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (!m) return;
  const old = m.recipe.ingredients[+d.i], f = FOOD_BY_ID[d.to];
  const oldF = FOOD_BY_ID[old.foodId];
  const g = Math.round((old.grams || 100) * (oldF?.portion ? f.portion / oldF.portion : 1));
  m.recipe.ingredients[+d.i] = { ...Nutri.itemFromFood(f, g), qty: g + " g" };
  delete m.recipe.aiNutrition;
  save(); UI.setSheet(Food.recipeView(+d.day, m)); UI.toast("Ingrediente sostituito");
};
A.swapIngAI = async d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (!m) return;
  const old = m.recipe.ingredients[+d.i];
  UI.setSheet(UI.loading());
  try {
    const res = await AI.json(Chat.system(), `Nella ricetta "${m.recipe.name}" sostituisci l'ingrediente "${old.name}" (${old.qty || ""}) con 3 alternative adatte al mio profilo. JSON: {"options":[{"name":"...","qty":"...","grams":0,"cat":"prot|carb|grassi|verd|frutta|latt|leg|sfizi|bev|cond","why":"breve motivo"}]}`);
    TMP.ingOpts = res.options || [];
    UI.setSheet(`<h3>Al posto di ${esc(old.name)}</h3>${TMP.ingOpts.map((o, i) => `<div class="result" data-a="swapIngAIUse" data-day="${d.day}" data-slot="${d.slot}" data-rid="${esc(d.rid)}" data-i="${d.i}" data-o="${i}"><div><div>${esc(o.name)} <span class="small muted">${esc(o.qty || "")}</span></div><div class="tiny muted">${esc(o.why || "")}</div></div><span class="tag">Scegli</span></div>`).join("")}`);
  } catch (e) { UI.setSheet(`<p>${esc(AI.errMsg(e))}</p>`); }
};
A.swapIngAIUse = d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); const o = TMP.ingOpts[+d.o]; if (!m || !o) return;
  const local = FOODS.find(f => f.name.toLowerCase() === (o.name || "").toLowerCase());
  m.recipe.ingredients[+d.i] = local && o.grams ? { ...Nutri.itemFromFood(local, +o.grams), qty: o.qty } : { name: o.name, qty: o.qty, grams: +o.grams || 0, cat: o.cat || "cond", p: 0, c: 0, f: 0, fib: 0 };
  save(); UI.setSheet(Food.recipeView(+d.day, m)); UI.toast("Ingrediente sostituito ✨");
};
A.eatPlanned = d => {
  const m = Food.findPlanMeal(d.day, d.slot, d.rid); if (!m) return;
  const k = D.key(), st = S();
  (st.diary[k] ||= []).push({ id: uid(), slot: m.slot, time: D.hm(), title: m.recipe.name, items: m.recipe.ingredients.filter(i => i.grams || i.p), special: false, simple: !st.settings.foodTracking, fromPlan: k + m.slot + m.recipe.id, feelBefore: [], feelAfter: [] });
  st.diary[k].sort((a, b) => D.toMin(a.time) - D.toMin(b.time));
  save(); UI.closeSheet(true); render(); UI.toast("Aggiunto al diario 🌿");
};
A.shopList = () => {
  const agg = {};
  S().mealPlan.days.forEach(d => d.meals.forEach(m => m.recipe.ingredients.forEach(i => {
    if (!i.name) return; const k = i.name.toLowerCase();
    agg[k] ||= { name: i.name, g: 0, n: 0, cat: i.cat }; agg[k].g += +i.grams || 0; agg[k].n++;
  })));
  const order = ["verd", "frutta", "prot", "leg", "latt", "carb", "grassi", "sfizi", "bev", "cond"];
  const items = Object.values(agg).sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));
  const txt = items.map(i => "• " + i.name + (i.g ? " (~" + (i.g >= 1000 ? (i.g / 1000).toFixed(1) + " kg" : Math.round(i.g) + " g") + ")" : "")).join("\n");
  TMP.shop = txt;
  UI.sheet("Lista della spesa", `<p class="small muted">Quantità indicative per la settimana.</p>${order.filter(c => items.some(i => i.cat === c)).map(c => `<div class="kicker mt">${esc(CAT_LABEL[c])}</div>${items.filter(i => i.cat === c).map(i => `<label class="ing"><span><input type="checkbox"> ${esc(i.name)}</span><span class="small muted">${i.g ? (i.g >= 1000 ? (i.g / 1000).toFixed(1) + " kg" : Math.round(i.g) + " g") : ""}</span></label>`).join("")}`).join("")}
    <button class="btn light block mt" data-a="shopCopy">Copia la lista</button>`);
};
A.shopCopy = async () => { try { await navigator.clipboard.writeText(TMP.shop); UI.toast("Lista copiata"); } catch (e) { UI.toast("Copia non disponibile"); } };

// ---------- Azioni libertà ----------
A.libFill = d => { $("#libText").value = d.t; };
A.libSend = async (d, el) => {
  const t = $("#libText").value.trim(); if (!t) { UI.toast("Scrivi la tua occasione"); return; }
  const lvl = Safety.check(t); if (lvl) S().safety.lastFlag = Date.now();
  el.disabled = true; $("#libOut").innerHTML = `<div class="card">${UI.loading("Sto pensando a come aiutarti…")}</div>`;
  let reply;
  try {
    if (!AI.configured()) throw new Error("NO_KEY");
    reply = await AI.guarded({ system: Chat.system(`\nMODALITÀ "LA MIA LIBERTÀ ALIMENTARE": l'utente racconta un'occasione speciale o un desiderio. Rispondi in modo naturale, rassicurante e scientificamente corretto. Aiutala/o a viverla con serenità senza modificare i pasti precedenti o successivi. Quando utile suggerisci: come arrivare al pasto senza restrizioni o digiuni preventivi; come ascoltare fame e sazietà; come scegliere liberamente ciò che desidera; come godersi il pasto senza pensare ai valori nutrizionali; come tornare semplicemente alla routine nei pasti successivi. Non imporre strategie per limitare dolci o altri alimenti. Se l'utente dice di aver mangiato qualcosa di diverso dal piano, rassicura che il diario si aggiorna e il resto del piano non cambia.`), messages: [{ role: "user", text: t }], maxTokens: 900 });
  } catch (e) { reply = e.message === "NO_KEY" ? Food.libertaOffline(t) : AI.errMsg(e); }
  S().liberta.push({ t: Date.now(), text: t, reply: reply.trim() }); S().liberta = S().liberta.slice(-20); save();
  $("#libOut").innerHTML = `<div class="card"><div class="ai-text">${UI.md(reply)}</div>${lvl >= 2 ? Safety.card(lvl) : ""}
    <div class="row mt"><button class="btn light small grow" data-a="libToDiary">🎉 Segna nel diario</button><button class="btn beige small grow" data-a="go" data-to="chat">Continua in chat</button></div></div>`;
  $("#libText").value = ""; el.disabled = false;
  TMP.libText = t;
};
A.libToDiary = () => {
  const t = (TMP.libText || "").toLowerCase();
  const slot = /colazion|brunch/.test(t) ? "colazione" : /pranzo/.test(t) ? "pranzo" : /merenda|aperitiv/.test(t) ? "spuntino" : "cena";
  Food.openEditor({ id: null, date: D.key(), slot, time: slot === "cena" ? "20:30" : D.hm(), items: [], title: "", special: true, note: "", hungerBefore: 0, fullnessAfter: 0, feelBefore: [], feelAfter: [] });
};
