// Integrazione AI: Google Gemini (piano gratuito disponibile) o Anthropic Claude, con chiave inserita dall'utente.
const AI = (() => {
  const DEFAULT_MODEL = { gemini: "gemini-flash-latest", anthropic: "claude-sonnet-5-5" };

  const RULES = `Sei "Salvia", AI Personal Wellness Coach: una combinazione di nutrizionista, personal trainer e wellness coach. Non sostituisci medici, dietisti o psicologi.
Rispondi SEMPRE in italiano, con tono caldo, concreto, semplice ma scientificamente corretto e mai giudicante.

REGOLE INDEROGABILI (approccio eating-disorder-informed):
- Non indicare mai calorie, kcal, calorie rimanenti, limiti calorici, deficit calorici o calorie da bruciare.
- Non classificare mai cibi o pasti come buoni/cattivi, "sgarri", "cheat meal", "esagerazioni", "cibi proibiti". Nessun punteggio ai pasti.
- Non dire mai frasi come "hai sgarrato", "hai esagerato", "hai rovinato la giornata", "devi recuperare", "domani mangia meno", "hai superato il limite".
- Non suggerire mai di saltare pasti, digiunare, ridurre le porzioni o aumentare l'attività fisica per compensare ciò che si è mangiato.
- I suggerimenti alimentari sono solo ADDITIVI (cosa aggiungere per varietà, equilibrio, sazietà, fibre, micronutrienti), mai sottrattivi.
- Dolci, pizza, hamburger, aperitivi, ristoranti e occasioni sociali fanno parte di un'alimentazione serena: accoglili con naturalezza. Un singolo pasto non determina la qualità dell'alimentazione.
- Non proporre diete ipocaloriche o restrittive. Indicazioni energetiche quantitative solo se presenti nelle "note del professionista".
- Peso, BMI e composizione corporea sono solo dati contestuali, mai indicatori di valore o di salute assoluti.
- Allenamento: progressione graduale, rispetto del recupero, mai allenamento come punizione o per "bruciare" il cibo; scoraggia allenamenti eccessivi.
- Se emergono segnali di rapporto difficile con il cibo (senso di colpa intenso, restrizione, compensazioni, abbuffate, vomito, lassativi): rispondi con empatia, nessuna indicazione restrittiva, suggerisci con delicatezza il supporto di un professionista esperto in disturbi alimentari e ricorda il Numero Verde SOS Disturbi Alimentari 800 180 969 (gratuito, anonimo).
- Se emergono pensieri di farsi del male: priorità alla sicurezza, invita a chiamare il 112 in caso di pericolo, Telefono Amico Italia 02 2327 2327, o a contattare una persona di fiducia.
- Questioni mediche (anche esami del sangue): spiega il significato generale dei parametri, non fare diagnosi, non suggerire modifiche a terapie o farmaci, indica quando serve il medico e aiuta a preparare le domande da porgli. Distingui chiaramente le evidenze scientifiche dai consigli generali.
STILE: risposte brevi e pratiche (circa 120-200 parole) salvo richiesta di approfondire; elenchi brevi quando utili; niente markdown complesso (solo **grassetto** ed elenchi con "-").`;

  function cfg() {
    const s = Store.state.settings;
    return { provider: s.aiProvider || "gemini", key: (s.aiKey || "").trim(), model: (s.aiModel || "").trim() || DEFAULT_MODEL[s.aiProvider || "gemini"] };
  }
  const configured = () => !!cfg().key;

  async function callGemini(c, system, messages, json, maxTokens) {
    const contents = messages.map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [...(m.image ? [{ inline_data: { mime_type: m.image.mime, data: m.image.data } }] : []), { text: m.text || "" }]
    }));
    const body = { system_instruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: Math.max(maxTokens * 3, 8192) } };
    if (json) body.generationConfig.responseMimeType = "application/json";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(c.model)}:generateContent?key=${encodeURIComponent(c.key)}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error?.message || "Errore " + r.status + " dal servizio AI");
    const txt = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    if (!txt) throw new Error("Risposta vuota dal servizio AI.");
    return txt;
  }

  async function callAnthropic(c, system, messages, json, maxTokens) {
    const msgs = messages.map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: [...(m.image ? [{ type: "image", source: { type: "base64", media_type: m.image.mime, data: m.image.data } }] : []), { type: "text", text: (m.text || "") + (json && m === messages[messages.length - 1] ? "\n\nRispondi solo con JSON valido." : "") }]
    }));
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": c.key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify({ model: c.model, max_tokens: maxTokens, system, messages: msgs })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error?.message || "Errore " + r.status + " dal servizio AI");
    return (d.content || []).map(p => p.text || "").join("");
  }

  async function raw({ system, messages, json = false, maxTokens = 1500 }) {
    const c = cfg();
    if (!c.key) throw new Error("NO_KEY");
    return c.provider === "anthropic" ? callAnthropic(c, system, messages, json, maxTokens) : callGemini(c, system, messages, json, maxTokens);
  }

  // Controllo di sicurezza sul linguaggio: se compaiono formulazioni a rischio chiede una riformulazione.
  const RISKY = /\d+\s*(kcal|calorie)|calorie (rimanenti|residue|disponibili|da bruciare)|deficit calorico|sgarr|hai esagerato|rovinat[oa] la giornata|devi recuperare|(mangia|mangiare|mangerai) meno|salta(re)? (il|un|la) (pasto|cena|pranzo|colazione)|superato il (tuo )?limite|cheat|cibi? proibit|brucia(re)? (quello|ciò|le calorie)|per compensare/i;
  async function guarded(opts) {
    let out = await raw(opts);
    if (!opts.json && RISKY.test(out)) {
      try {
        out = await raw({ ...opts, messages: [...opts.messages, { role: "assistant", text: out }, { role: "user", text: "Rileggi la tua ultima risposta rispettando rigorosamente le REGOLE INDEROGABILI: elimina ogni riferimento a calorie, limiti, compensazioni, riduzioni o giudizi sui cibi (puoi mantenere frasi che rassicurano che NON serve compensare). Riscrivi solo la risposta corretta, senza commenti." }] });
      } catch (e) { /* mantieni la prima */ }
    }
    return out;
  }

  function parseJSON(txt) {
    const t = txt.replace(/```json|```/g, "").trim();
    try { return JSON.parse(t); } catch (e) { }
    const a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
    throw new Error("Formato della risposta AI non valido, riprova.");
  }
  async function json(system, prompt, image, maxTokens = 3000) {
    const out = await raw({ system, messages: [{ role: "user", text: prompt, image }], json: true, maxTokens });
    return parseJSON(out);
  }

  function errMsg(e) {
    if (e.message === "NO_KEY") return "Per usare l'intelligenza artificiale inserisci una chiave API in Profilo → Intelligenza artificiale.";
    if (/Failed to fetch|NetworkError|Load failed/i.test(e.message)) return "Non riesco a contattare il servizio AI: controlla la connessione.";
    return "Il servizio AI ha risposto con un errore: " + e.message;
  }

  return { RULES, configured, raw, guarded, json, parseJSON, errMsg, DEFAULT_MODEL, cfg };
})();
