// Logica applicativa: date, analisi nutrizionale qualitativa, meal planner, generatore schede, progressi, correlazioni, sicurezza.

// ---------------- Date ----------------
const D = {
  key(d = new Date()) { const x = new Date(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); },
  parse(k) { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); },
  add(k, n) { const d = D.parse(k); d.setDate(d.getDate() + n); return D.key(d); },
  dow(k) { return (D.parse(k).getDay() + 6) % 7; }, // 0 = lunedì
  monday(k = D.key()) { return D.add(k, -D.dow(k)); },
  days: ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"],
  short: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
  nice(k) { return D.parse(k).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }); },
  hm(t = new Date()) { return String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0"); },
  toMin(hm) { const [h, m] = (hm || "0:0").split(":").map(Number); return h * 60 + (m || 0); }
};

// ---------------- Nutrizione qualitativa ----------------
const Nutri = {
  itemFromFood(food, grams) {
    const k = grams / 100;
    return { foodId: food.id, name: food.name, cat: food.cat, grams: Math.round(grams), p: +(food.p * k).toFixed(1), c: +(food.c * k).toFixed(1), f: +(food.f * k).toFixed(1), fib: +(food.fib * k).toFixed(1), micros: food.micros || "" };
  },
  sum(items) {
    return items.reduce((a, i) => ({ p: a.p + (+i.p || 0), c: a.c + (+i.c || 0), f: a.f + (+i.f || 0), fib: a.fib + (+i.fib || 0) }), { p: 0, c: 0, f: 0, fib: 0 });
  },
  // Equilibrio del piatto: presenza dei gruppi, non quantità da raggiungere
  balance(items) {
    const t = Nutri.sum(items);
    const has = cats => items.some(i => cats.includes(i.cat));
    const vegG = items.filter(i => ["verd", "frutta"].includes(i.cat)).reduce((a, i) => a + (+i.grams || 0), 0);
    return {
      P: t.p >= 12 || has(["prot", "leg"]),
      C: t.c >= 25 || has(["carb"]),
      F: t.f >= 5 || has(["grassi"]),
      V: vegG >= 60 || has(["verd", "frutta", "leg"]),
      fib: t.fib, totals: t
    };
  },
  ideas(bal, slot, special) {
    if (special) return [];
    const out = [];
    if (!bal.P) out.push(slot === "colazione" || slot === "spuntino" ? "Se ti va, aggiungi yogurt, latte, uova o frutta secca per una colazione più saziante." : "Potresti aggiungere una fonte proteica: legumi, uova, pesce, carne, tofu o formaggi.");
    if (!bal.C) out.push("Un carboidrato (pane, pasta, riso, patate, cereali) dà energia stabile e rende il pasto più soddisfacente.");
    if (!bal.V) out.push("Una porzione di verdura o frutta aggiunge colore, fibre e micronutrienti.");
    if (!bal.F) out.push("Un filo d'olio extravergine, avocado o frutta secca aiuta l'assorbimento delle vitamine e la sazietà.");
    if (bal.fib < 4 && bal.V) out.push("Per più fibre puoi scegliere cereali integrali o aggiungere legumi.");
    return out.slice(0, 3);
  },
  varietyWeek(diary, endKey = D.key()) {
    const foods = new Set(), cats = new Set(), micros = new Set();
    let meals = 0;
    for (let i = 0; i < 7; i++) {
      const k = D.add(endKey, -i);
      (diary[k] || []).forEach(m => { meals++; (m.items || []).forEach(it => { foods.add((it.name || "").toLowerCase()); cats.add(it.cat); (it.micros || "").split(",").map(s => s.trim()).filter(Boolean).forEach(x => micros.add(x)); }); });
    }
    return { foods: foods.size, cats: cats.size, micros: [...micros], meals };
  }
};

// ---------------- Preferenze, allergie, adattamento ricette ----------------
const Diet = {
  ALLERGENS: ["glutine", "lattosio", "uova", "frutta a guscio", "arachidi", "pesce", "crostacei", "soia", "sesamo"],
  allowedFood(food, p) {
    if (!food) return true;
    if ((p.allergies || []).some(a => food.allergens.includes(a))) return false;
    if (p.diet === "vegetariana" && NON_VEG_IDS.has(food.id)) return false;
    if (p.diet === "vegana" && ANIMAL_IDS.has(food.id)) return false;
    if (p.diet === "pescetariana" && NON_VEG_IDS.has(food.id) && !food.allergens.some(a => a === "pesce" || a === "crostacei")) return false;
    const dis = (p.dislikes || "").toLowerCase().split(/[,;\n]/).map(s => s.trim()).filter(s => s.length > 2);
    if (dis.some(d => food.name.toLowerCase().includes(d))) return false;
    return true;
  },
  adaptRecipe(r, p) {
    const ing = []; let name = r.name;
    for (const [id, g, txt] of r.ing) {
      if (!id) { ing.push([null, 0, txt]); continue; }
      const food = FOOD_BY_ID[id];
      if (Diet.allowedFood(food, p)) { ing.push([id, g]); continue; }
      const sub = (SUBSTITUTES[id] || []).map(x => FOOD_BY_ID[x]).find(f => Diet.allowedFood(f, p));
      if (!sub) return null;
      ing.push([sub.id, Math.round(g * (food.portion ? sub.portion / food.portion : 1)) || g]);
      const subShort = sub.name.replace(/\s*\(.*\)/, "").toLowerCase();
      const tok = food.name.replace(/\s*\(.*\)/, "").toLowerCase().split(/\s+/).find(t => t.length > 3 && name.toLowerCase().includes(t));
      if (/frittata/i.test(name) && food.id === "uova") name = name.replace(/frittata/i, "Tortino di " + subShort);
      else if (tok) name = name.replace(new RegExp(tok, "i"), subShort);
      else if (food.cat === "prot" && !name.toLowerCase().includes(subShort)) name += " · con " + subShort;
    }
    return Recipe.expand({ ...r, name: name.charAt(0).toUpperCase() + name.slice(1), ing });
  }
};

const Recipe = {
  expand(r) {
    const items = r.ing.filter(i => i[0]).map(([id, g]) => Nutri.itemFromFood(FOOD_BY_ID[id], g));
    const extras = r.ing.filter(i => !i[0]).map(i => i[2]);
    return {
      id: r.id, name: r.name, slot: r.slot, time: r.time, steps: r.steps, workout: r.workout || null,
      ingredients: items.map(i => ({ ...i, qty: i.grams + " g" })).concat(extras.map(t => ({ name: t, qty: "", cat: "cond", grams: 0, p: 0, c: 0, f: 0, fib: 0 }))),
      alternatives: RECIPES.filter(x => x.slot === r.slot && x.id !== r.id).slice(0, 0).map(x => x.name),
      source: "ricettario"
    };
  },
  nutrition(rec) { return Nutri.sum(rec.ingredients || []); },
  fromAI(m) {
    const ingredients = (m.ingredients || m.ingredienti || []).map(i => {
      const name = i.name || i.nome || "";
      const grams = +(i.grams || i.grammi || 0);
      const match = FOODS.find(f => f.name.toLowerCase() === name.toLowerCase()) || FOODS.find(f => name.toLowerCase().includes(f.name.toLowerCase().split(" ")[0]) && f.name.length > 3);
      const base = match && grams ? Nutri.itemFromFood(match, grams) : { name, cat: i.cat || i.categoria || "cond", grams, p: 0, c: 0, f: 0, fib: 0 };
      return { ...base, name, qty: i.qty || i.quantita || (grams ? grams + " g" : "") };
    });
    const n = m.nutrition || m.nutrienti || {};
    return {
      id: "ai-" + Math.random().toString(36).slice(2, 8), name: m.name || m.nome || "Ricetta", slot: m.slot || m.pasto, time: m.time_min || m.tempo || 20,
      steps: m.steps || m.procedimento || [], ingredients, alternatives: m.alternatives || m.alternative || [],
      aiNutrition: { p: +(n.protein_g || n.proteine_g || 0), c: +(n.carbs_g || n.carboidrati_g || 0), f: +(n.fat_g || n.grassi_g || 0), fib: +(n.fiber_g || n.fibre_g || 0) },
      source: "ai"
    };
  }
};

// ---------------- Meal planner offline ----------------
const Planner = {
  seedRand(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; },
  pool(slot, p) { return RECIPES.filter(r => r.slot === slot && !r.workout).map(r => Diet.adaptRecipe(r, p)).filter(Boolean); },
  snackPool(kind, p) { return RECIPES.filter(r => r.slot === "spuntino" && (kind ? r.workout === kind : !r.workout)).map(r => Diet.adaptRecipe(r, p)).filter(Boolean); },
  trainingDaysFromProgram(program) {
    if (!program) return [];
    return Object.entries(program.days).filter(([, v]) => (v || []).some(s => Trainer.INTENSITY[s.kind] >= 2)).map(([k]) => +k);
  },
  workoutTimeFor(program, d, p) {
    const s = (program?.days[d] || []).find(x => x.kind === "ballo" && x.time);
    return s ? s.time : p.workoutTime || "18:00";
  },
  week(p, program, seed = Date.now()) {
    const rnd = Planner.seedRand(seed);
    const pick = (arr, used) => { const avail = arr.filter(r => !used.has(r.id)); const src = avail.length ? avail : arr; const r = src[Math.floor(rnd() * src.length)]; used.add(r.id); return r; };
    const used = { colazione: new Set(), pranzo: new Set(), cena: new Set(), spuntino: new Set() };
    const pools = { colazione: Planner.pool("colazione", p), pranzo: Planner.pool("pranzo", p), cena: Planner.pool("cena", p), spuntino: Planner.snackPool(null, p) };
    const tdays = Planner.trainingDaysFromProgram(program);
    const days = [];
    for (let d = 0; d < 7; d++) {
      const busy = (p.busyDays || []).includes(d);
      const meals = [];
      for (const slot of ["colazione", "pranzo", "spuntino", "cena"]) {
        let pool = pools[slot];
        if (busy) { const quick = pool.filter(r => r.time <= 15); if (quick.length) pool = quick; }
        if (!pool.length) continue;
        const train = tdays.includes(d);
        if (slot === "spuntino" && train) {
          const wt = D.toMin(Planner.workoutTimeFor(program, d, p));
          const kind = Math.abs(wt - D.toMin(p.mealTimes.spuntino)) < 150 && wt > D.toMin(p.mealTimes.spuntino) ? "pre" : "post";
          const sp = Planner.snackPool(kind, p);
          if (sp.length) { meals.push({ slot, time: kind === "pre" ? Planner.minToHm(wt - 75) : Planner.minToHm(wt + 75), recipe: sp[Math.floor(rnd() * sp.length)], note: kind === "pre" ? "Prima dell'allenamento" : "Dopo l'allenamento" }); continue; }
        }
        meals.push({ slot, time: p.mealTimes[slot], recipe: pick(pool, used[slot]) });
      }
      meals.sort((a, b) => D.toMin(a.time) - D.toMin(b.time));
      days.push({ day: d, training: tdays.includes(d), busy, meals });
    }
    return { weekStart: D.monday(), created: Date.now(), source: "ricettario", days };
  },
  minToHm(m) { m = Math.max(0, Math.min(23 * 60 + 59, m)); return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); },
  alternativesFor(meal, p) {
    const pool = meal.slot === "spuntino" ? Planner.snackPool(meal.recipe.workout || null, p) : Planner.pool(meal.slot, p);
    return pool.filter(r => r.id !== meal.recipe.id);
  },
  ingredientSubs(item, p) {
    const ids = SUBSTITUTES[item.foodId] || FOODS.filter(f => f.cat === item.cat && f.id !== item.foodId).slice(0, 6).map(f => f.id);
    return ids.map(id => FOOD_BY_ID[id]).filter(f => f && Diet.allowedFood(f, p)).slice(0, 5);
  }
};

// ---------------- Allenamento (casa, ballo, tapis roulant, calendario) ----------------
const Trainer = {
  TEMPLATES: {
    lowerG: { title: "Glutei e gambe", kind: "forza", slots: ["squat", "hinge", "glute", "lunge", "glute", "core"] },
    upperC: { title: "Parte superiore e core", kind: "forza", slots: ["push_h", "pull_h", "push_v", "pull_v", "arms", "core", "core"] },
    total: { title: "Total body", kind: "forza", slots: ["squat", "pull_h", "push_h", "hinge", "glute", "core"] },
    glutes: { title: "Focus glutei e core", kind: "forza", slots: ["glute", "hinge", "lunge", "glute", "core", "core"] },
    core: { title: "Core e addominali", kind: "corpo", slots: ["core", "core", "pilates", "core", "glute", "mobility"] },
    functional: { title: "Funzionale a corpo libero", kind: "corpo", slots: ["squat", "push_h", "lunge", "pull_h", "core", "cardio"] },
    pilates: { title: "Pilates", kind: "pilates", slots: ["pilates", "core", "pilates", "glute", "pilates", "core", "mobility"] },
    yoga: { title: "Yoga e respiro", kind: "yoga", slots: ["yoga", "yoga", "yoga", "yoga", "mobility", "yoga"] },
    mobility: { title: "Mobilità e stretching", kind: "mobilita", slots: ["mobility", "mobility", "mobility", "mobility", "mobility", "yoga"] },
  },
  KIND_LABEL: { ballo: "Ballo", forza: "Pesi", corpo: "Corpo libero", tapis: "Tapis roulant", pilates: "Pilates", yoga: "Yoga", mobilita: "Mobilità", recupero: "Recupero" },
  KIND_ICON: { ballo: "💃", forza: "🏋️", corpo: "🤸", tapis: "🚶", pilates: "🧘", yoga: "🧘", mobilita: "🌿", recupero: "☁️" },
  INTENSITY: { ballo: 2, forza: 3, corpo: 2, tapis: 1, pilates: 1, yoga: 1, mobilita: 0 },
  LEVEL: { principiante: 1, intermedio: 2, avanzato: 3 },
  PRIMARY: ["bilanciere", "macchine", "cavi", "kettlebell", "sbarra", "manubri", "elastici", "tapis"],
  equipOk(ex, equip) {
    if (ex.equip.includes("nessuna")) return true;
    const prim = ex.equip.filter(q => Trainer.PRIMARY.includes(q));
    if (prim.length) {
      if (!prim.some(q => equip.includes(q))) return false;
      if (ex.equip.includes("panca") && !equip.includes("panca") && ["bilanciere"].some(q => ex.equip.includes(q))) return false;
      if (ex.equip.includes("panca") && !equip.includes("panca") && prim.length === 1 && ["glute", "push_h"].includes(ex.pattern)) return false;
      return true;
    }
    return ex.equip.some(q => q === "tappetino" || equip.includes(q));
  },
  scheme(goal, level, ex, isMain) {
    if (ex.unit === "sec") return { sets: level === 1 ? 2 : 3, reps: ex.type === "yoga" || ex.type === "mobilita" ? "30-45" : "20-40", rest: 30 };
    if (ex.unit === "min") return { sets: 1, reps: "20-30", rest: 0 };
    if (["yoga", "pilates", "mobilita"].includes(ex.type)) return { sets: 2, reps: "8-10", rest: 20 };
    const base = {
      forza: isMain ? { sets: 4, reps: "5-8", rest: 120 } : { sets: 3, reps: "8-10", rest: 90 },
      massa: isMain ? { sets: 4, reps: "8-12", rest: 90 } : { sets: 3, reps: "10-15", rest: 60 },
      composizione: isMain ? { sets: 3, reps: "8-12", rest: 90 } : { sets: 3, reps: "10-15", rest: 60 },
      resistenza: { sets: 3, reps: "12-15", rest: 45 },
      benessere: { sets: 3, reps: "10-12", rest: 60 }
    }[goal] || { sets: 3, reps: "10-12", rest: 60 };
    return { ...base, sets: Math.max(2, base.sets - (level === 1 ? 1 : 0)) };
  },
  mainGoal(goals) { for (const g of ["massa", "forza", "composizione", "resistenza", "benessere"]) if ((goals || []).includes(g)) return g; return "benessere"; },
  sid() { return "s" + Math.random().toString(36).slice(2, 9); },

  // Pianifica la settimana: il ballo è fisso, le sessioni di casa si distribuiscono evitando sovrapposizioni intense
  build(params) {
    const p = { experience: "principiante", sessions: 3, minutes: 45, equipment: ["nessuna", "tappetino"], prefs: ["pesi", "corpo"], focus: [], goals: ["benessere"], dance: [], availableDays: [0, 1, 2, 3, 4, 5, 6], ...params };
    const level = Trainer.LEVEL[p.experience] || 1;
    const goal = Trainer.mainGoal(p.goals);
    const days = {}; for (let i = 0; i < 7; i++) days[i] = [];
    const danceDays = new Set();
    (p.dance || []).forEach(dc => { danceDays.add(+dc.day); days[+dc.day].push({ id: Trainer.sid(), kind: "ballo", title: dc.name || "Lezione di ballo", minutes: +dc.minutes || 60, time: dc.time || "", fixed: true, exercises: [] }); });
    const free = (p.availableDays || []).map(Number).filter(d => !danceDays.has(d));
    const maxHome = Math.max(0, Math.min(+p.sessions || 0, free.length - (free.length >= 3 ? 1 : 0)));
    const hasWeights = p.equipment.some(q => ["manubri", "kettlebell", "bilanciere", "elastici"].includes(q));
    const treadmill = p.equipment.includes("tapis");
    const soft = ["pilates", "yoga", "mobilita"].filter(t => p.prefs.includes(t));
    const softTpl = t => t === "mobilita" ? "mobility" : t;
    let list;
    if (p.prefs.length && p.prefs.every(t => ["yoga", "pilates", "mobilita"].includes(t))) list = Array.from({ length: maxHome }, (_, i) => softTpl(soft[i % soft.length]));
    else {
      const strength = maxHome <= 1 ? ["total"] : maxHome === 2 ? ["lowerG", "upperC"] : ["lowerG", "upperC", p.focus.includes("glutei") ? "glutes" : "total"];
      list = [...strength];
      const extras = [];
      if (treadmill || p.prefs.includes("cardio")) extras.push("tapis");
      soft.forEach(t => extras.push(softTpl(t)));
      if (p.focus.includes("addome")) extras.push("core");
      extras.push("mobility");
      while (list.length < maxHome && extras.length) list.push(extras.shift());
      list = list.slice(0, maxHome);
      if (!hasWeights) list = list.map(t => ["lowerG", "upperC", "total", "glutes"].includes(t) ? (t === "upperC" ? "functional" : t) : t);
    }
    const ctx = { goal, level, minutes: +p.minutes || 45, equipment: p.equipment, prefs: p.prefs, focus: p.focus, usedGlobal: new Set(), seed: 0, weights: p.weights || [] };
    const sessions = list.map((tpl, i) => tpl === "tapis" ? Trainer.tapisSession(ctx) : Trainer.session(tpl, { ...ctx, seed: i }));
    // posizionamento greedy
    const assigned = {};
    const intenseAt = d => days[d].some(s => Trainer.INTENSITY[s.kind] >= 3);
    const order = sessions.map((s, i) => i).sort((a, b) => Trainer.INTENSITY[sessions[b].kind] - Trainer.INTENSITY[sessions[a].kind]);
    for (const i of order) {
      const s = sessions[i];
      let best = null, bestScore = -1e9;
      for (const d of free) {
        if (days[d].length) continue;
        const prev = (d + 6) % 7, next = (d + 1) % 7;
        let sc = 0;
        const it = Trainer.INTENSITY[s.kind];
        if (it >= 3) {
          if (intenseAt(prev)) sc -= 4; if (intenseAt(next)) sc -= 4;
          if (s.legs) { if (danceDays.has(prev)) sc -= 3; if (danceDays.has(next)) sc -= 3; }
          if (danceDays.has(prev) && !s.legs) sc -= 1;
          const others = Object.keys(days).filter(k => intenseAt(+k)).map(Number);
          sc += others.length ? Math.min(...others.map(o => Math.min(Math.abs(o - d), 7 - Math.abs(o - d)))) : 3;
        } else {
          if (danceDays.has(prev)) sc += 2; // giorno dopo il ballo: attività leggera
          if (intenseAt(prev) || intenseAt(next)) sc += 1;
        }
        sc -= d * 0.01;
        if (sc > bestScore) { bestScore = sc; best = d; }
      }
      if (best !== null) { days[best].push(s); assigned[i] = best; }
    }
    return { created: Date.now(), params: p, days };
  },
  pickFor(pattern, ctx, usedDay) {
    for (const pat of pattern.split("|")) {
      const cands = EXERCISES.filter(e => (e.pattern === pat || (pat === "pilates" && e.type === "pilates") || (pat === "yoga" && e.type === "yoga") || (pat === "mobility" && e.type === "mobilita"))
        && e.level <= ctx.level && Trainer.equipOk(e, ctx.equipment) && !usedDay.has(e.id) && !(pat === "cardio" && e.unit === "min"));
      if (!cands.length) continue;
      const hasW = ctx.equipment.some(q => ["manubri", "kettlebell", "bilanciere"].includes(q));
      const score = e => (ctx.prefs.includes(e.type) ? 3 : 0) + (hasW && e.type === "pesi" ? 2 : 0) + (e.focus.some(f => ctx.focus.includes(f)) ? 2 : 0) + (ctx.usedGlobal.has(e.id) ? -2 : 0) + (e.level === ctx.level ? 1 : 0) + (((e.id.length * 7 + ctx.seed * 13) % 10) / 10);
      cands.sort((a, b) => score(b) - score(a));
      return cands[0];
    }
    return null;
  },
  session(tpl, ctx) {
    const t = Trainer.TEMPLATES[tpl] || Trainer.TEMPLATES.total;
    const soft = ["pilates", "yoga", "mobilita"].includes(t.kind);
    const count = ctx.count || Math.max(3, Math.min(t.slots.length + 1, Math.round((ctx.minutes - (soft ? 0 : 7)) / (soft ? 6 : 8))));
    const usedDay = new Set(), exercises = [];
    if (!soft) {
      const w = EX_BY_ID["world-s-greatest-stretch"];
      exercises.push({ exId: w.id, name: w.name, sets: 1, reps: "6 per lato", rest: 0, unit: "reps", notes: "Riscaldamento" });
      usedDay.add(w.id);
    }
    let slots = [...t.slots];
    while (slots.length < count) slots.push(soft ? slots[slots.length % t.slots.length] : (ctx.focus.includes("glutei") ? "glute" : "core"));
    slots.slice(0, count).forEach((pat, i) => {
      const ex = Trainer.pickFor(pat, ctx, usedDay);
      if (!ex) return;
      usedDay.add(ex.id); ctx.usedGlobal.add(ex.id);
      const sc = Trainer.scheme(ctx.goal, ctx.level, ex, i < 2 && ["pesi", "corpo"].includes(ex.type));
      exercises.push({ exId: ex.id, name: ex.name, sets: sc.sets, reps: sc.reps, rest: sc.rest, unit: ex.unit, notes: "", load: Trainer.startLoad(ex, ctx.weights, ctx.level) });
    });
    return { id: Trainer.sid(), kind: t.kind, title: t.title, minutes: ctx.minutes, legs: ["lowerG", "glutes", "total"].includes(tpl), tpl, exercises };
  },
  tapisSession(ctx) {
    const main = ctx.level === 1 ? "camminata-veloce-in-pendenza" : ctx.level === 2 ? "intervalli-cammino-corsa" : "corsa-leggera-sul-tapis-roulant";
    const m = Math.max(20, Math.min(45, ctx.minutes - 10));
    const ex = [
      { exId: "camminata-sul-tapis-roulant", name: "Camminata sul tapis roulant", sets: 1, reps: "5", rest: 0, unit: "min", notes: "Riscaldamento" },
      { exId: main, name: EX_BY_ID[main].name, sets: 1, reps: String(m - 10), rest: 0, unit: "min", notes: "" },
      { exId: "camminata-sul-tapis-roulant", name: "Camminata sul tapis roulant", sets: 1, reps: "5", rest: 0, unit: "min", notes: "Defaticamento" },
      { exId: "hip-flexor-stretch", name: "Hip flexor stretch", sets: 1, reps: "30-45", rest: 0, unit: "sec", notes: "" },
      { exId: "stretching-femorali", name: "Stretching femorali", sets: 1, reps: "30-45", rest: 0, unit: "sec", notes: "" },
    ];
    return { id: Trainer.sid(), kind: "tapis", title: "Tapis roulant · " + (ctx.level === 1 ? "camminata in pendenza" : ctx.level === 2 ? "intervalli" : "corsa leggera"), minutes: m, exercises: ex };
  },
  recoverySession(minutes = 20) {
    const ctx = { goal: "benessere", level: 1, minutes, equipment: ["tappetino", "nessuna"], prefs: ["mobilita", "yoga"], focus: [], usedGlobal: new Set(), seed: Date.now() % 50, weights: [] };
    const s = Trainer.session("mobility", { ...ctx, count: 5 });
    s.title = "Recupero attivo e mobilità"; s.minutes = minutes;
    return s;
  },
  lighten(s) {
    return { ...s, id: Trainer.sid(), title: s.title.replace(/ \(versione leggera\)$/, "") + " (versione leggera)", light: true, minutes: Math.round(s.minutes * .75),
      exercises: s.exercises.map(e => ({ ...e, sets: Math.max(1, e.sets - 1), notes: (e.notes ? e.notes + " · " : "") + (e.unit === "reps" && e.load ? "carico un po' più leggero" : "ritmo comodo") })) };
  },
  quick(minutes, equipment, focus, level = 1, weights = []) {
    const ctx = { goal: "benessere", level, minutes, equipment, prefs: ["pesi", "corpo", "funzionale"], focus: focus ? [focus] : [], usedGlobal: new Set(), seed: Date.now() % 97, weights };
    const tpl = focus === "glutei" ? "glutes" : focus === "addome" ? "core" : focus === "mobilita" ? "mobility" : focus === "upper" ? "upperC" : focus === "gambe" ? "lowerG" : "total";
    const s = Trainer.session(tpl, { ...ctx, count: minutes <= 10 ? 4 : minutes <= 15 ? 5 : minutes <= 20 ? 6 : 7 });
    s.title = "Sessione rapida · " + minutes + " min"; s.minutes = minutes;
    s.exercises = s.exercises.map(e => ({ ...e, sets: Math.min(e.sets, minutes <= 15 ? 2 : 3), rest: Math.min(e.rest, 45) }));
    return s;
  },
  // ---- Settimana in corso (istanza del calendario) ----
  makeWeek(program, start = D.monday()) {
    const days = {};
    for (let d = 0; d < 7; d++) days[d] = (program?.days[d] || []).map(s => ({ ...JSON.parse(JSON.stringify(s)), id: Trainer.sid(), status: "planned" }));
    return { start, days, notes: [] };
  },
  ensureWeek(state) {
    const mon = D.monday();
    if (state.program && (!state.week || state.week.start !== mon)) { state.week = Trainer.makeWeek(state.program, mon); return true; }
    return false;
  },
  findSession(week, id) {
    for (const d in week.days) { const s = week.days[d].find(x => x.id === id); if (s) return { s, day: +d }; }
    return null;
  },
  // Riorganizza senza obbligo di recupero: sposta ciò che è saltato solo se c'è spazio sensato, altrimenti lo lascia andare
  reorganize(week, today = D.dow(D.key())) {
    const msgs = [];
    for (let d = 0; d < today; d++) week.days[d].forEach(s => { if (s.status === "planned" && !s.fixed) s.status = "skipped"; });
    const missed = [];
    for (let d = 0; d <= 6; d++) week.days[d].forEach(s => { if (s.status === "skipped" && !s.fixed && !s.handled) missed.push({ s, d }); });
    missed.sort((a, b) => Trainer.INTENSITY[b.s.kind] - Trainer.INTENSITY[a.s.kind]);
    const dayIntensity = d => Math.max(-1, ...week.days[d].filter(s => s.status !== "skipped").map(s => Trainer.INTENSITY[s.kind]));
    const emptyFuture = () => [...Array(7).keys()].filter(d => d > today && week.days[d].every(s => s.status === "skipped"));
    for (const m of missed) {
      m.s.handled = true;
      const it = Trainer.INTENSITY[m.s.kind];
      if (it === 0) continue;
      const cands = emptyFuture().filter(d => {
        if (it >= 3 && (dayIntensity(d - 1) >= 3 || (d < 6 && dayIntensity(d + 1) >= 3))) return false;
        if (it >= 3 && m.s.legs && ((d > 0 && week.days[d - 1].some(x => x.kind === "ballo")) || (d < 6 && week.days[d + 1].some(x => x.kind === "ballo")))) return false;
        return true;
      });
      const restLeft = emptyFuture().length;
      if (cands.length && restLeft > 1) {
        const d = cands[cands.length > 1 ? 1 : 0] ?? cands[0];
        const ns = { ...JSON.parse(JSON.stringify(m.s)), id: Trainer.sid(), status: "planned", moved: true };
        delete ns.handled;
        week.days[d].push(ns);
        msgs.push(`"${m.s.title}" spostata a ${D.days[d].toLowerCase()}.`);
      } else msgs.push(`"${m.s.title}" non viene recuperata: la settimana resta equilibrata così, e va benissimo.`);
    }
    if (!missed.length) msgs.push("Nessuna sessione da riorganizzare: la settimana è in equilibrio.");
    return msgs;
  },
  // ---- Carichi e progressione ----
  loadsFor(ex, weights) {
    if (!ex) return [];
    const types = ex.equip.filter(q => ["manubri", "kettlebell", "bilanciere"].includes(q));
    return [...new Set((weights || []).filter(w => types.includes(w.type) && +w.kg > 0).map(w => +w.kg))].sort((a, b) => a - b);
  },
  startLoad(ex, weights, level) {
    const L = Trainer.loadsFor(ex, weights); if (!L.length) return null;
    const iso = ["arms"].includes(ex.pattern) || /alzate|reverse|kickback|face/i.test(ex.name);
    const lower = ["squat", "hinge", "lunge", "glute"].includes(ex.pattern);
    if (iso) return L[0];
    if (lower) return L[Math.min(L.length - 1, Math.floor(L.length * (level === 1 ? .5 : .75)))];
    return L[Math.min(L.length - 1, Math.floor(L.length * (level === 1 ? .34 : .5)))];
  },
  lastPerformance(logs, exId) {
    for (let i = logs.length - 1; i >= 0; i--) {
      const e = (logs[i].exercises || []).find(x => x.exId === exId && x.sets.some(s => s.done));
      if (e) return { date: logs[i].date, sets: e.sets.filter(s => s.done), rpe: logs[i].rpe };
    }
    return null;
  },
  suggestion(logs, planned, weights) {
    const last = Trainer.lastPerformance(logs, planned.exId);
    const ex = EX_BY_ID[planned.exId];
    if (!last) return planned.load ? { text: `Carico di partenza suggerito: ${planned.load} kg. Scegli un peso con cui finisci la serie con 2-3 ripetizioni "in riserva".`, w: planned.load } : null;
    const top = +String(planned.reps).split("-").pop() || 0;
    const allTop = last.sets.length >= planned.sets && last.sets.every(s => (+s.r || 0) >= top);
    const w = Math.max(...last.sets.map(s => +s.w || 0));
    if (allTop && (last.rpe || 7) <= 8 && w > 0) {
      const next = Trainer.loadsFor(ex, weights).find(k => k > w);
      if (next) return { text: `L'ultima volta hai completato tutte le ripetizioni con ${w} kg: se ti senti bene prova ${next} kg.`, w: next };
      return { text: `Hai raggiunto il carico più alto che possiedi (${w} kg): progredisci con 2-3 ripetizioni in più, discesa lenta di 3 secondi o una pausa di 1 secondo nel punto più difficile.`, w };
    }
    if (allTop && w === 0 && planned.unit === "reps") return { text: "Hai completato tutte le ripetizioni: aggiungi 1-2 ripetizioni o rallenta la discesa.", w: 0 };
    return { text: `L'ultima volta: ${last.sets.map(s => (s.w ? s.w + "kg×" : "") + (s.r || "-")).join(", ")}. Mantieni e cura la tecnica.`, w };
  },
  recoveryAdvice(state, k = D.key()) {
    const c = state.checkins[k];
    const d = D.dow(k);
    const wk = state.week;
    const danceToday = wk?.days[d]?.some(s => s.kind === "ballo");
    const danceYesterday = d > 0 && wk?.days[d - 1]?.some(s => s.kind === "ballo" && s.status === "done");
    const recent = state.logs.filter(l => l.date > D.add(k, -7) && l.kind !== "mobilita").length;
    const msgs = [];
    if (c && (c.energy <= 2 || c.sleep <= 2)) msgs.push("Oggi energia o sonno sono più bassi: puoi scegliere la versione leggera, una sessione di mobilità o spostare l'allenamento. Sono tutte scelte valide.");
    if (c && c.soreness >= 4) msgs.push("Senti molti dolori muscolari: meglio lavorare sui distretti meno affaticati, oppure mobilità e una camminata tranquilla.");
    if (danceYesterday && c && c.energy <= 3) msgs.push("Ieri hai ballato: se ti senti stanca oggi puoi alleggerire la sessione o trasformarla in recupero attivo.");
    if (danceToday && wk.days[d].some(s => Trainer.INTENSITY[s.kind] >= 3 && s.status === "planned")) msgs.push("Oggi c'è anche il ballo: valuta di spostare la sessione con i pesi per non sovrapporre due allenamenti intensi.");
    if (recent >= 6) msgs.push("Ti sei allenata quasi ogni giorno questa settimana: un giorno di riposo aiuta forza e recupero.");
    return msgs;
  },
  e1rm(w, r) { return w && r ? w * (1 + r / 30) : 0; }
};

// ---------------- Benessere: correlazioni ----------------
const Insights = {
  pearson(xs, ys) {
    const n = xs.length; if (n < 5) return null;
    const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); dx += (xs[i] - mx) ** 2; dy += (ys[i] - my) ** 2; }
    if (!dx || !dy) return null;
    return num / Math.sqrt(dx * dy);
  },
  daily(state, days = 30) {
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const k = D.add(D.key(), -i);
      const c = state.checkins[k];
      out.push({
        k, c,
        water: (state.water[k] || []).reduce((a, w) => a + w.ml, 0),
        trained: state.logs.some(l => l.date === k) ? 1 : 0,
        meals: (state.diary[k] || []).length
      });
    }
    return out;
  },
  compute(state) {
    const d = Insights.daily(state, 30);
    const withC = d.filter(x => x.c);
    const res = [];
    const pair = (label, fx, fy, pos, neg, filter = () => true) => {
      const rows = withC.filter(filter);
      const xs = rows.map(fx), ys = rows.map(fy);
      if (xs.some(v => v == null || isNaN(v)) || ys.some(v => v == null || isNaN(v))) return;
      const r = Insights.pearson(xs, ys);
      if (r !== null && Math.abs(r) >= 0.3) res.push({ label, r, text: r > 0 ? pos : neg, n: rows.length });
    };
    pair("Sonno → energia", x => x.c.sleep, x => x.c.energy, "Nei giorni in cui dormi meglio tendi ad avere più energia.", "Curiosamente, sonno ed energia sembrano andare in direzioni opposte: osserviamo ancora qualche giorno.");
    pair("Sonno → umore", x => x.c.sleep, x => x.c.mood, "Un sonno migliore sembra accompagnarsi a un umore più sereno.", "Sonno e umore non sembrano legati nel modo atteso.");
    pair("Stress → energia", x => x.c.stress, x => x.c.energy, "Lo stress e l'energia salgono insieme: forse le giornate intense ti attivano.", "Quando lo stress è alto l'energia tende a calare: pause e respirazione possono aiutare.");
    pair("Stress → sonno", x => x.c.stress, x => x.c.sleep, "Stress e sonno non mostrano un legame negativo.", "Le giornate più stressanti sono spesso seguite da un sonno meno riposante.");
    pair("Allenamento → umore", x => x.trained, x => x.c.mood, "Nei giorni in cui ti alleni il tuo umore tende a essere migliore.", "Nei giorni di allenamento l'umore è un po' più basso: forse servono sessioni più brevi o più piacevoli.");
    pair("Allenamento → motivazione", x => x.trained, x => x.c.motivation, "Allenarti sembra alimentare la tua motivazione.", "Nei giorni di allenamento la motivazione è più bassa: potresti spostare le sessioni in momenti più comodi.");
    pair("Idratazione → energia", x => x.water, x => x.c.energy, "Nei giorni in cui bevi di più riporti più energia.", "Idratazione ed energia non mostrano un legame positivo per ora.", x => x.water > 0);
    pair("Pasti regolari → energia", x => x.meals, x => x.c.energy, "Quando fai pasti regolari durante la giornata la tua energia tende a essere più stabile.", "Per ora pasti registrati ed energia non mostrano un legame chiaro.", x => x.meals > 0);
    pair("Pasti regolari → umore", x => x.meals, x => x.c.mood, "Mangiare con regolarità sembra accompagnarsi a un umore migliore.", "Per ora pasti registrati e umore non mostrano un legame chiaro.", x => x.meals > 0);
    const avg = f => { const v = withC.map(f).filter(x => x != null && !isNaN(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return { items: res.sort((a, b) => Math.abs(b.r) - Math.abs(a.r)), days: withC.length, avg: { mood: avg(x => x.c.mood), energy: avg(x => x.c.energy), sleep: avg(x => x.c.sleep), stress: avg(x => x.c.stress) } };
  }
};

// ---------------- Sicurezza e linguaggio ----------------
const Safety = {
  CRISIS: /suicid|farla finita|togliermi la vita|non voglio pi[uù] vivere|ammazzarmi|uccidermi|autolesion|tagliarmi|farmi del male/i,
  ED: /vomit|lassativ|diuretic|digiun|abbuff|purg|non (ho )?mangiato (niente|nulla)|salt(are|o|erò) (il|i|la|le) (pasto|pasti|cena|pranzo|colazione)|mangiare (di )?meno (per|domani)|compensar|bruciare (quello|ciò|tutto|quanto)|smaltire|devo recuperare|non merito di mangiare|calorie (da|per) bruciare/i,
  DISTRESS: /senso di colpa|mi sento in colpa|mi faccio schifo|odio il mio corpo|sono grass|ho esagerato|ho sgarrato|rovinat|fuori controllo|mi vergogno/i,
  check(text) {
    if (!text) return 0;
    if (Safety.CRISIS.test(text)) return 3;
    if (Safety.ED.test(text)) return 2;
    if (Safety.DISTRESS.test(text)) return 1;
    return 0;
  },
  card(level) {
    if (level >= 3) return `<div class="support crisis"><b>Non sei sola/o.</b> Se stai pensando di farti del male, parlane subito con qualcuno.<br>Emergenza: <a href="tel:112">112</a> · Telefono Amico Italia: <a href="tel:0223272327">02 2327 2327</a> (WhatsApp 324 011 7252).</div>`;
    if (level === 2) return `<div class="support"><b>Quello che senti conta.</b> Non c'è nulla da compensare o recuperare. Se il rapporto con il cibo ti sta facendo soffrire, un professionista esperto può aiutarti davvero.<br>Numero Verde SOS Disturbi Alimentari: <a href="tel:800180969">800 180 969</a> (gratuito e anonimo, lun-ven 9-21).</div>`;
    if (level === 1) return `<div class="support soft">Un pasto, o una giornata, non definisce la tua alimentazione. Il senso di colpa non è un segnale che hai fatto qualcosa di sbagliato: puoi semplicemente tornare alla tua routine al prossimo pasto, senza cambiare nulla.</div>`;
    return "";
  }
};

// ---------------- Suggerimenti quotidiani ----------------
const TIPS = [
  "Arrivare ai pasti con una fame moderata aiuta ad ascoltare meglio la sazietà: pasti regolari sono un ottimo alleato.",
  "Il recupero fa parte dell'allenamento: è durante il riposo che i muscoli si adattano e diventano più forti.",
  "Aggiungere un colore in più nel piatto (una verdura o un frutto) è un modo semplice per aumentare varietà e micronutrienti.",
  "Le proteine distribuite durante la giornata sostengono la massa muscolare: prova a includerne una fonte in ogni pasto principale.",
  "Una routine serale costante e uno schermo meno luminoso prima di dormire possono migliorare la qualità del sonno.",
  "Tutti i cibi possono far parte di un'alimentazione equilibrata: è l'insieme delle settimane a contare, non il singolo pasto.",
  "La progressione graduale (un po' più di carico, una ripetizione in più) è la chiave per diventare più forti in sicurezza.",
  "Tre respiri lenti prima di mangiare aiutano a passare dalla modalità 'di corsa' alla modalità 'gusto'.",
  "I carboidrati sono il carburante preferito per gli allenamenti intensi: includerli nei giorni di allenamento aiuta la performance.",
  "Bere un bicchiere d'acqua quando ti svegli è un piccolo gesto che aiuta a iniziare la giornata.",
  "Anche 10 minuti di camminata dopo i pasti possono migliorare energia e digestione.",
  "Il sonno è uno dei fattori più potenti per forza, recupero e umore: proteggilo come un allenamento.",
  "Se oggi hai poco tempo, una sessione breve vale comunque: la costanza conta più della perfezione.",
  "I legumi sono una fonte preziosa di proteine, fibre e ferro: prova a inserirli 2-3 volte a settimana.",
  "Le occasioni sociali e il piacere del cibo sono parte della salute, non un'eccezione da gestire.",
  "Riscaldarsi 5 minuti prima di allenarsi prepara articolazioni e muscoli e migliora la qualità della sessione.",
  "La frutta secca è uno spuntino comodo e ricco di grassi buoni, vitamina E e magnesio.",
  "Ascoltare la fame non significa ignorarla: mangiare quando hai fame è un atto di cura verso il tuo corpo.",
  "Una buona tecnica vale più di qualche chilo in più sul bilanciere.",
  "Lo stress cronico influenza sonno, energia e appetito: anche 5 minuti di respirazione lenta possono aiutare.",
  "Pesce azzurro, noci e semi di lino forniscono omega-3, utili per cuore e cervello.",
  "Variare gli esercizi ogni qualche settimana mantiene l'allenamento stimolante senza perdere i progressi.",
  "Lo yoga e la mobilità migliorano il range di movimento e possono rendere più efficaci anche gli allenamenti di forza.",
  "Non serve 'meritarsi' il cibo: il tuo corpo ha bisogno di energia ogni giorno, che tu ti alleni o no.",
  "I cereali integrali danno energia più stabile e più fibre: puoi alternarli con quelli raffinati come preferisci.",
  "Celebra i progressi funzionali: salire le scale più facilmente o sollevare la spesa senza fatica sono grandi risultati.",
  "La luce del mattino aiuta a regolare il ritmo sonno-veglia: prova a uscire qualche minuto appena puoi.",
  "Un pasto dopo l'allenamento con proteine e carboidrati sostiene il recupero muscolare.",
  "L'idratazione non deve essere perfetta: bere quando hai sete e un po' di più quando fa caldo o ti alleni va benissimo.",
  "Sei più della tua alimentazione e del tuo allenamento: dedica tempo anche alle cose che ti fanno stare bene."
];
