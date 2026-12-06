# Salvia · AI Personal Wellness Coach

Nutrizione, allenamento a casa e benessere, con un approccio non restrittivo ed eating-disorder-informed:
niente calorie, niente limiti, niente giudizi.

## Contenuto
- `www/` — l'app completa (HTML/CSS/JS, dati salvati sul dispositivo con IndexedDB)
- `.github/workflows/build-apk.yml` — crea l'**APK Android** con GitHub Actions (Capacitor)
- `.github/workflows/pwa-iphone.yml` — pubblica la **versione iPhone** (PWA) su GitHub Pages
- `assets/` — icona e schermata di avvio

## APK Android
1. Crea un nuovo repository su GitHub (es. `salvia-app`) e carica **tutto** il contenuto di questa cartella, compresa `.github`.
2. Vai su **Actions → Crea APK Android → Run workflow** (parte anche da solo a ogni push su `main`).
3. A fine build apri l'esecuzione, scarica l'artifact **Salvia-APK**, estrai `Salvia.apk` e installalo sul telefono
   (consenti l'installazione da origini sconosciute).

## iPhone (PWA)
1. Nel repository: **Settings → Pages → Source: GitHub Actions**.
2. Esegui **Actions → Pubblica versione iPhone (PWA)**. L'indirizzo compare nel riepilogo del workflow
   (es. `https://TUO-UTENTE.github.io/salvia-app/`).
3. Apri il link con **Safari** sull'iPhone → **Condividi → Aggiungi alla schermata Home**.
   L'app si apre a schermo intero e funziona anche offline.

Nota: GitHub Pages gratuito richiede un repository pubblico. Il codice non contiene dati personali né chiavi:
i dati restano solo sul dispositivo.

## Intelligenza artificiale
Foto dei piatti, chat libera, piani e schede AI richiedono una chiave API:
- **Google Gemini** (piano gratuito): aistudio.google.com → *Get API key*
- oppure **Anthropic Claude**: console.anthropic.com

Incollala in **Profilo → Intelligenza artificiale**. Senza chiave l'app funziona comunque: ricettario,
piano settimanale, schede, calendario, diario, check-in, idratazione, progressi e risposte di base del coach.

## Dati e privacy
- Account locale con password (cifrata con PBKDF2), dati solo su questo dispositivo.
- Esportazione/importazione backup in JSON (utile per passare da Android a iPhone), cancellazione dati e account.
- Misure e foto corporee disattivate per impostazione predefinita.

## Supporto
Salvia non sostituisce medici, dietisti o psicologi.
Numero Verde SOS Disturbi Alimentari: 800 180 969 · Telefono Amico Italia: 02 2327 2327 · Emergenze: 112
