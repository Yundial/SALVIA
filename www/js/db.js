// Persistenza locale (IndexedDB) e account sul dispositivo.
const KV = (() => {
  let db = null;
  function open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("salvia-db", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => { db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  }
  const store = mode => db.transaction("kv", mode).objectStore("kv");
  const wrap = req => new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
  return {
    open,
    get: k => wrap(store("readonly").get(k)),
    set: (k, v) => wrap(store("readwrite").put(v, k)),
    del: k => wrap(store("readwrite").delete(k)),
    keys: () => wrap(store("readonly").getAllKeys()),
  };
})();

const Auth = (() => {
  const enc = new TextEncoder();
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  async function hash(password, salt) {
    if (crypto.subtle) {
      const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
      const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(salt), iterations: 120000, hash: "SHA-256" }, key, 256);
      return hex(bits);
    }
    // Fallback (contesti non sicuri): hash semplice ripetuto
    let h = 2166136261 >>> 0; const s = salt + password;
    for (let r = 0; r < 5000; r++) for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i) + r; h = Math.imul(h, 16777619) >>> 0; }
    return "f" + h.toString(16);
  }
  const rid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  async function users() { return (await KV.get("users")) || []; }
  async function register(username, password) {
    username = username.trim();
    if (username.length < 2) throw new Error("Scegli un nome utente di almeno 2 caratteri.");
    if (password.length < 6) throw new Error("La password deve avere almeno 6 caratteri.");
    const list = await users();
    if (list.some(u => u.username.toLowerCase() === username.toLowerCase())) throw new Error("Questo nome utente esiste già su questo dispositivo.");
    const salt = rid();
    const u = { id: rid(), username, salt, hash: await hash(password, salt), created: Date.now() };
    list.push(u); await KV.set("users", list);
    return u;
  }
  async function login(username, password) {
    const u = (await users()).find(x => x.username.toLowerCase() === username.trim().toLowerCase());
    if (!u || (await hash(password, u.salt)) !== u.hash) throw new Error("Nome utente o password non corretti.");
    return u;
  }
  async function changePassword(uid, oldPw, newPw) {
    const list = await users(); const u = list.find(x => x.id === uid);
    if (!u || (await hash(oldPw, u.salt)) !== u.hash) throw new Error("La password attuale non è corretta.");
    if (newPw.length < 6) throw new Error("La nuova password deve avere almeno 6 caratteri.");
    u.salt = rid(); u.hash = await hash(newPw, u.salt); await KV.set("users", list);
  }
  async function removeUser(uid) {
    const list = (await users()).filter(x => x.id !== uid); await KV.set("users", list);
    for (const k of await KV.keys()) if (String(k).startsWith("u:" + uid + ":")) await KV.del(k);
  }
  return { register, login, users, changePassword, removeUser, rid };
})();

// Stato dell'utente corrente
const Store = (() => {
  let uid = null, state = null, timer = null;
  const defaults = () => ({
    onboarded: false,
    profile: {
      name: "", age: "", height: "", weight: "", sex: "", activity: "moderata", experience: "principiante",
      trainingPrefs: ["pesi", "corpo", "pilates", "yoga", "mobilita", "cardio"], equipment: ["tappetino"], days: 3, minutes: 45, availableDays: [0, 1, 2, 3, 4, 5, 6],
      dance: { enabled: true, days: [1, 3], time: "19:00", minutes: 60 }, treadmill: true, weights: [], trainingSetupDone: false,
      workoutTime: "18:00", diet: "onnivora", allergies: [], dislikes: "", needs: "", sleepQuality: 3, stress: 3,
      goals: ["massa", "forza", "resistenza", "composizione"], focus: ["glutei", "gambe", "addome", "upper"], mealTimes: { colazione: "07:30", spuntino: "16:30", pranzo: "13:00", cena: "20:00" },
      busyDays: [], proAgreed: false, proNotes: ""
    },
    settings: {
      noNumbers: false, showNutrients: true, foodTracking: true, waterGoalMl: 2000, showWaterGoal: true, glassSizes: [150, 250, 330, 500],
      defaultGlass: 250, waterReminders: false, reminderHours: [10, 13, 16, 19], checkinReminder: false, checkinHour: 21,
      bodyTracking: false, aiProvider: "gemini", aiKey: "", aiModel: "", chatMemory: true
    },
    diary: {}, water: {}, checkins: {}, mealPlan: null, program: null, week: null, activeSession: null, logs: [], liberta: [], measurements: [], photos: [],
    chat: [], coachNotes: [], tipCache: null, safety: { lastFlag: 0 }
  });
  function deepMerge(base, add) {
    for (const k in add) {
      if (add[k] && typeof add[k] === "object" && !Array.isArray(add[k]) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) deepMerge(base[k], add[k]);
      else base[k] = add[k];
    }
    return base;
  }
  async function load(id) {
    uid = id;
    const saved = await KV.get("u:" + uid + ":state");
    state = deepMerge(defaults(), saved || {});
    return state;
  }
  function save(now) {
    clearTimeout(timer);
    const run = () => KV.set("u:" + uid + ":state", JSON.parse(JSON.stringify(state))).catch(e => console.error(e));
    if (now) return run();
    timer = setTimeout(run, 250);
  }
  const blobKey = id => "u:" + uid + ":blob:" + id;
  return {
    load, save, get state() { return state; }, get uid() { return uid; },
    reset() { uid = null; state = null; },
    putBlob: (id, data) => KV.set(blobKey(id), data),
    getBlob: id => KV.get(blobKey(id)),
    delBlob: id => KV.del(blobKey(id)),
    async exportAll() {
      const blobs = {};
      for (const k of await KV.keys()) if (String(k).startsWith("u:" + uid + ":blob:")) blobs[String(k).split(":blob:")[1]] = await KV.get(k);
      return { app: "Salvia", version: 1, exported: new Date().toISOString(), state, blobs };
    },
    async importAll(data) {
      if (!data || data.app !== "Salvia" || !data.state) throw new Error("File di backup non valido.");
      state = deepMerge(defaults(), data.state);
      for (const [id, v] of Object.entries(data.blobs || {})) await KV.set(blobKey(id), v);
      await save(true);
    },
    async wipeData() {
      for (const k of await KV.keys()) if (String(k).startsWith("u:" + uid + ":")) await KV.del(k);
      const name = state.profile.name;
      state = defaults(); state.profile.name = name; await save(true);
    }
  };
})();
