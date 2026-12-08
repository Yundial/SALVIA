// Utilità di interfaccia: helper, icone, pittogrammi, grafici, sheet, router, binding.
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const S = () => Store.state;
const save = () => Store.save();
const nn = () => S().settings.noNumbers;
const uid = () => Auth.rid();

const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>',
  food: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a8 8 0 0 0 16 0Z"/><path d="M12 9c0-3 2-5 5-5-.3 3-2 5-5 5Z"/><path d="M12 9c0-2-1.3-3.5-3.5-4"/></svg>',
  train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
  well: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 20 4l-6 16-3-7Z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  leaf: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#DFE7D8"/><path d="M18 44c0-16 12-26 30-26 0 18-10 30-26 30-2 0-3-.5-4-1.2" fill="#8FA587"/><path d="M18 46c6-8 13-14 22-19" stroke="#465C42" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
  drop: '<svg class="drop" viewBox="0 0 26 32"><path d="M13 2C13 2 3 14 3 20a10 10 0 0 0 20 0C23 14 13 2 13 2Z"/></svg>',
};
const dropSvg = full => `<svg class="drop ${full ? "full" : ""}" viewBox="0 0 26 32"><path d="M13 2C13 2 3 14 3 20a10 10 0 0 0 20 0C23 14 13 2 13 2Z"/></svg>`;

// Pittogrammi stilizzati per schema motorio
const PICTO = (() => {
  const st = 'stroke="#465C42" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const head = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#8FA587"/>`;
  const floor = '<path d="M6 92h88" stroke="#DCCCB2" stroke-width="3" stroke-linecap="round"/>';
  const P = {
    squat: head(50, 22) + `<path ${st} d="M50 28v22M50 34l18 6M50 50l-14 10 4 30M50 50l14 10-4 30"/><path d="M34 42h34" stroke="#C59B78" stroke-width="3" stroke-linecap="round"/>`,
    hinge: head(70, 30) + `<path ${st} d="M65 33 40 46M40 46l2 46M40 46l10 46M58 38l2 24"/><rect x="52" y="60" width="16" height="6" rx="2" fill="#C59B78"/>`,
    lunge: head(46, 14) + `<path ${st} d="M46 20v30M46 50l18 10v32M46 50l-16 18-10 6v18"/>`,
    glute: `${head(16, 70)}<path ${st} d="M21 72l28-12M49 60l18 6 4 26M21 74h-2"/><path d="M44 58h12" stroke="#C59B78" stroke-width="5" stroke-linecap="round"/>`,
    push_h: head(18, 52) + `<path ${st} d="M23 55l55 12M30 57l2 33M78 67l4 25"/>`,
    push_v: head(50, 26) + `<path ${st} d="M50 32v28M50 60l-10 32M50 60l10 32M50 36l-14-12-2-12M50 36l14-12 2-12"/><path d="M26 12h48" stroke="#C59B78" stroke-width="3" stroke-linecap="round"/>`,
    pull_h: head(62, 30) + `<path ${st} d="M58 34 40 48l-2 44M40 48l12 44M56 38l-6 16 10 6"/><rect x="54" y="58" width="12" height="7" rx="2" fill="#C59B78"/>`,
    pull_v: `<path d="M20 10h60" stroke="#C59B78" stroke-width="4" stroke-linecap="round"/>` + head(50, 30) + `<path ${st} d="M50 36v26M50 62l-6 28M50 62l6 28M50 40l-16-10-2-20M50 40l16-10 2-20"/>`,
    arms: head(50, 18) + `<path ${st} d="M50 24v32M50 56l-8 36M50 56l8 36M50 30l-8 16 10-6M50 30l10 14 2 14"/><circle cx="52" cy="40" r="4" fill="#C59B78"/>`,
    core: head(16, 58) + `<path ${st} d="M21 60l58 8M30 62v18h12M79 68l6 24"/>`,
    carry: head(50, 16) + `<path ${st} d="M50 22v32M50 54l-8 38M50 54l8 38M50 28l-12 26M50 28l12 26"/><rect x="34" y="54" width="8" height="12" rx="2" fill="#C59B78"/><rect x="58" y="54" width="8" height="12" rx="2" fill="#C59B78"/>`,
    calf: head(50, 14) + `<path ${st} d="M50 20v34M50 54l-6 30 4 4M50 54l6 30 4 4M50 28l-12 20M50 28l12 20"/>`,
    cardio: head(56, 16) + `<path ${st} d="M54 22l-8 30M46 52l14 12 2 26M46 52l-14 16-10-4M52 30l14 10M52 30l-16 4-6 12"/>`,
    mobility: head(26, 40) + `<path ${st} d="M30 44l24 10M54 54l26-4 6 8M54 54l-2 38M34 46l28-22"/>`,
    yoga: head(50, 16) + `<path ${st} d="M50 22v34M50 56l-6 36M50 56l14 6-6 14M50 30l-14-18M50 30l14-18"/>`,
    pilates: head(16, 70) + `<path ${st} d="M21 72h40M61 72l18-18M40 72l16-20M28 70l12-14"/>`,
  };
  return pattern => `<svg viewBox="0 0 100 100">${floor}${P[pattern] || P.squat}</svg>`;
})();
const exPicto = ex => PICTO(ex ? (ex.type === "yoga" ? "yoga" : ex.type === "pilates" ? "pilates" : ex.type === "mobilita" ? "mobility" : ex.pattern) : "squat");

// Grafici semplici (SVG)
const Chart = {
  bars(values, labels, { color = "#8FA587", h = 120, max, fmt = v => v, highlight = -1 } = {}) {
    const w = 320, n = values.length, m = max || Math.max(1, ...values), bw = w / n;
    const bars = values.map((v, i) => {
      const bh = (v / m) * (h - 26);
      return `<rect x="${i * bw + bw * .18}" y="${h - 18 - bh}" width="${bw * .64}" height="${Math.max(bh, v > 0 ? 3 : 0)}" rx="5" fill="${i === highlight ? "#5E7859" : color}"/>
      <text x="${i * bw + bw / 2}" y="${h - 4}" font-size="10" text-anchor="middle" fill="#7D7B70">${esc(labels[i])}</text>`;
    }).join("");
    return `<svg class="chart" viewBox="0 0 ${w} ${h}">${bars}</svg>`;
  },
  line(series, labels, { h = 140, min = 1, max = 5, colors = ["#5E7859", "#C59B78", "#7FA9AE"] } = {}) {
    const w = 320, pad = 18;
    const n = labels.length;
    const x = i => pad + (i * (w - pad * 2)) / Math.max(1, n - 1);
    const y = v => h - 20 - ((v - min) / (max - min || 1)) * (h - 34);
    const grid = [min, (min + max) / 2, max].map(v => `<line x1="${pad}" x2="${w - pad}" y1="${y(v)}" y2="${y(v)}" stroke="#EDE3D2"/>`).join("");
    const paths = series.map((s, si) => {
      const pts = s.values.map((v, i) => v == null ? null : [x(i), y(v)]);
      let d = "", started = false;
      pts.forEach(p => { if (!p) { started = false; return; } d += (started ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); started = true; });
      const dots = pts.filter(Boolean).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${colors[si]}"/>`).join("");
      return `<path d="${d}" stroke="${colors[si]}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${dots}`;
    }).join("");
    const step = Math.ceil(n / 6);
    const lab = labels.map((l, i) => i % step === 0 || i === n - 1 ? `<text x="${x(i)}" y="${h - 4}" font-size="9" text-anchor="middle" fill="#7D7B70">${esc(l)}</text>` : "").join("");
    const legend = series.map((s, si) => `<span class="tag" style="background:none;color:${colors[si]}">● ${esc(s.name)}</span>`).join("");
    return `<svg class="chart" viewBox="0 0 ${w} ${h}">${grid}${paths}${lab}</svg><div>${legend}</div>`;
  }
};

// Sheet, toast, conferme
const UI = {
  sheet(title, html, { onClose } = {}) {
    UI.closeSheet(true);
    const o = document.createElement("div");
    o.className = "overlay"; o.id = "overlay";
    o.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div><div class="sheet-head"><h2>${title}</h2><button class="icon-btn" data-a="closeSheet" aria-label="Chiudi">${ICON.close}</button></div><div id="sheetBody">${html}</div></div>`;
    o.addEventListener("click", e => { if (e.target === o) UI.closeSheet(); });
    o._onClose = onClose;
    document.body.appendChild(o);
    return o;
  },
  setSheet(html) { const b = $("#sheetBody"); if (b) b.innerHTML = html; },
  closeSheet(silent) { try { if (typeof Scan !== "undefined") Scan.stop(); } catch (e) { } const o = $("#overlay"); if (o) { o.remove(); if (!silent && o._onClose) o._onClose(); } },
  toast(msg, ms = 2400) {
    $$(".toast").forEach(t => t.remove());
    const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), ms);
  },
  confirm(title, text, okLabel = "Conferma", danger = false) {
    return new Promise(res => {
      UI.sheet(title, `<p>${text}</p><div class="row mt2"><button class="btn beige grow" id="cNo">Annulla</button><button class="btn ${danger ? "danger" : ""} grow" id="cOk">${okLabel}</button></div>`, { onClose: () => res(false) });
      $("#cNo").onclick = () => { UI.closeSheet(true); res(false); };
      $("#cOk").onclick = () => { UI.closeSheet(true); res(true); };
    });
  },
  loading(text = "Un momento…") { return `<div class="center mt2 mb"><span class="spinner"></span><p class="muted small">${text}</p></div>`; },
  md(t) {
    // markdown minimale e sicuro
    const lines = esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|\s)\*(?!\s)(.+?)\*(?=\s|$|[.,;:!?])/g, "$1<i>$2</i>").split(/\n/);
    let html = "", inList = false;
    for (const l of lines) {
      const m = l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)/);
      if (m) { if (!inList) { html += "<ul>"; inList = true; } html += "<li>" + m[1] + "</li>"; }
      else { if (inList) { html += "</ul>"; inList = false; } if (l.trim()) html += "<p>" + l.replace(/^#+\s*/, "") + "</p>"; }
    }
    if (inList) html += "</ul>";
    return html;
  },
  scale(name, value, labels) {
    return `<div class="scale ${labels ? "labels" : ""}" data-scale="${name}">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="${+value === v ? "on" : ""}" data-a="scalePick" data-v="${v}">${labels ? labels[v - 1] : v}</button>`).join("")}</div>`;
  },
  toggle(path, on, label, desc = "") {
    return `<div class="switch" data-a="togglePath" data-path="${path}"><div class="grow"><div>${label}</div>${desc ? `<div class="small muted">${desc}</div>` : ""}</div><div class="toggle ${on ? "on" : ""}"></div></div>`;
  },
  chips(path, options, selected, multi = true, cls = "") {
    const sel = Array.isArray(selected) ? selected : [selected];
    return `<div class="chips">${options.map(([v, l]) => `<span class="chip ${cls} ${sel.includes(v) ? "on" : ""}" data-a="${multi ? "chipToggle" : "chipPick"}" data-path="${path}" data-v="${esc(v)}">${l}</span>`).join("")}</div>`;
  },
  bal(b) {
    return `<span class="bal" title="Proteine · Carboidrati · Grassi · Verdure e frutta"><i class="P ${b.P ? "on" : ""}">P</i><i class="C ${b.C ? "on" : ""}">C</i><i class="F ${b.F ? "on" : ""}">G</i><i class="V ${b.V ? "on" : ""}">V</i></span>`;
  }
};

// Accesso a proprietà annidate tramite percorso "profile.age"
const Path = {
  get(obj, p) { return p.split(".").reduce((o, k) => o?.[k], obj); },
  set(obj, p, v) { const ks = p.split("."); const last = ks.pop(); const t = ks.reduce((o, k) => (o[k] ??= {}), obj); t[last] = v; }
};

// Immagini: ridimensiona e converte in base64 JPEG
const Img = {
  read(file, max = 1024, q = .82) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => {
        const im = new Image();
        im.onload = () => {
          const s = Math.min(1, max / Math.max(im.width, im.height));
          const c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          const url = c.toDataURL("image/jpeg", q);
          res({ url, mime: "image/jpeg", data: url.split(",")[1] });
        };
        im.onerror = () => rej(new Error("Immagine non leggibile"));
        im.src = fr.result;
      };
      fr.onerror = () => rej(fr.error);
      fr.readAsDataURL(file);
    });
  },
  pick({ camera = true } = {}) {
    return new Promise(res => {
      const i = document.createElement("input"); i.type = "file"; i.accept = "image/*";
      i.style.cssText = "position:fixed;left:-9999px;opacity:0";
      if (camera) i.setAttribute("capture", "environment");
      i.onchange = () => { res(i.files?.[0] || null); i.remove(); };
      document.body.appendChild(i);
      i.click();
    });
  }
};

// Promemoria: notifiche locali native (APK) o promemoria in-app (PWA)
const Notify = {
  native() { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins?.LocalNotifications); },
  async sync() {
    const st = S()?.settings; if (!st) return;
    if (Notify.native()) {
      const LN = window.Capacitor.Plugins.LocalNotifications;
      try {
        const pend = await LN.getPending();
        if (pend.notifications?.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
        if (!st.waterReminders && !st.checkinReminder) return;
        const perm = await LN.requestPermissions();
        if (perm.display !== "granted") return;
        const list = [];
        if (st.waterReminders) st.reminderHours.forEach((h, i) => list.push({ id: 100 + i, title: "Un sorso d'acqua? 💧", body: "Solo un promemoria gentile, se ti va.", schedule: { on: { hour: +h, minute: 0 }, allowWhileIdle: true } }));
        if (st.checkinReminder) list.push({ id: 200, title: "Come è andata oggi? 🌿", body: "Il check-in richiede meno di un minuto.", schedule: { on: { hour: +st.checkinHour, minute: 0 }, allowWhileIdle: true } });
        if (list.length) await LN.schedule({ notifications: list });
      } catch (e) { console.warn("Notifiche", e); }
    } else if ((st.waterReminders || st.checkinReminder) && "Notification" in window && Notification.permission === "default") {
      try { await Notification.requestPermission(); } catch (e) { }
    }
  },
  last: "",
  tick() {
    const st = S()?.settings; if (!st || Notify.native()) return;
    const now = new Date(), tag = D.key() + "-" + now.getHours();
    if (now.getMinutes() > 2 || Notify.last === tag) return;
    let msg = null;
    if (st.waterReminders && st.reminderHours.map(Number).includes(now.getHours())) msg = "Un sorso d'acqua? 💧 Solo un promemoria gentile.";
    if (st.checkinReminder && +st.checkinHour === now.getHours() && !S().checkins[D.key()]) msg = "Come è andata oggi? Il check-in richiede meno di un minuto 🌿";
    if (!msg) return;
    Notify.last = tag;
    UI.toast(msg, 5000);
    try { if ("Notification" in window && Notification.permission === "granted") new Notification("Salvia", { body: msg, icon: "icons/icon-192.png" }); } catch (e) { }
  }
};
setInterval(() => Notify.tick(), 30000);

// Promemoria per iPhone: file calendario (.ics) con eventi ricorrenti e avviso.
const Ics = {
  esc: s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"),
  dt(dateKey, hm) { return dateKey.replace(/-/g, "") + "T" + hm.replace(":", "").padEnd(4, "0") + "00"; },
  stamp() { return new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""); },
  event({ start, minutes = 5, rrule, title, desc = "", alarmMin = 0 }) {
    return ["BEGIN:VEVENT", "UID:" + uid() + "@salvia", "DTSTAMP:" + Ics.stamp(), "DTSTART:" + start, "DURATION:PT" + minutes + "M",
      rrule ? "RRULE:" + rrule : "", "SUMMARY:" + Ics.esc(title), desc ? "DESCRIPTION:" + Ics.esc(desc) : "",
      "URL:" + location.href.split("#")[0] + "#home",
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + Ics.esc(title), "TRIGGER:-PT" + alarmMin + "M", "END:VALARM", "END:VEVENT"].filter(Boolean).join("\r\n");
  },
  build(opts) {
    const st = S(), s = st.settings, today = D.key(), ev = [];
    const BYDAY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
    if (opts.water) s.reminderHours.forEach(h => ev.push(Ics.event({ start: Ics.dt(D.add(today, 1), String(h).padStart(2, "0") + ":00"), rrule: "FREQ=DAILY", title: "💧 Un sorso d'acqua?", desc: "Solo un promemoria gentile da Salvia, se ti va." })));
    if (opts.checkin) ev.push(Ics.event({ start: Ics.dt(D.add(today, 1), String(s.checkinHour).padStart(2, "0") + ":00"), rrule: "FREQ=DAILY", title: "🌿 Check-in di Salvia", desc: "Come è andata oggi? Bastano 30 secondi." }));
    if (opts.training && st.program) {
      for (let d = 0; d < 7; d++) (st.program.days[d] || []).forEach(sess => {
        const time = sess.time || st.profile.workoutTime || "18:00";
        let first = D.add(D.monday(), d); if (first <= today) first = D.add(first, 7);
        ev.push(Ics.event({ start: Ics.dt(first, time), minutes: sess.minutes || 45, rrule: "FREQ=WEEKLY;BYDAY=" + BYDAY[d], alarmMin: 30,
          title: (Trainer.KIND_ICON[sess.kind] || "") + " " + sess.title, desc: sess.kind === "ballo" ? "Lezione di ballo" : "Sessione del tuo programma Salvia. Se oggi sei stanca puoi alleggerirla o spostarla dall'app." }));
      });
    }
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Salvia//Wellness//IT", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Salvia", ...ev, "END:VCALENDAR"].join("\r\n");
  },
  async deliver(text) {
    const file = new File([text], "salvia-promemoria.ics", { type: "text/calendar" });
    const url = URL.createObjectURL(file);
    // Safari apre i file .ics con la finestra "Aggiungi al calendario"
    const a = document.createElement("a"); a.href = url; a.download = "salvia-promemoria.ics"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
};
