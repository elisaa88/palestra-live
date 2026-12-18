# Revisione di robustezza – 18/12/2026 (Donato, architetto)

**Domanda della proprietaria:** l'app è robusta? Ci sono errori di tipo "null pointer"?
("null pointer" = il programma cerca di usare una cosa che non c'è, per esempio "il nome della persona" quando
la persona non ha un nome: in JavaScript appare come `TypeError: Cannot read properties of undefined`.)

**File esaminati:** `pagina/index.html` (adattatore Firebase + script principale, versione del 18/12 con le sale
gemelle `updateTwins`), `firebase/firestore.rules`, sorgente del coach 3D (`coach3d.js`).
**Prove:** piccoli script Playwright in una cartella temporanea (non in `tester/`), con un database finto in cui
ho messo a mano dati mancanti, sbagliati o "cattivi". Tutti i problemi qui sotto sono stati **verificati** (provati o
seguiti riga per riga); i falsi allarmi sono in fondo.

## In breve

| # | Problema | Gravità | Riga | Verificato |
|---|---|---|---|---|
| 1 | Un corso con il nome "constructor" blocca la pagina di **tutti** | **Alta** | 891, 914, 928, 1704 | provato: errore ogni secondo, sale ferme |
| 2 | Un solo errore in una sala ferma **tutto** l'aggiornamento (tick senza protezione) | **Alta** (moltiplica gli altri) | 1604–1609 | provato |
| 3 | Un nome che non è testo (es. numero) blocca la sala | Media | 747, 1064 | provato (versione Claude) |
| 4 | Avvio del corso: scritture ripetute nel database finché arriva l'aggiornamento | Media | 1550–1578 | provato: 31 scritture invece di 3 |
| 5 | "Posto fantasma" con orario nel futuro: posto occupato per sempre e il corso non parte da solo | Media | 836, 1576 | provato |
| 6 | Documento della sala con campi mancanti o sbagliati: "NaN:NaN" o sala bloccata "In chiusura" | Media/Bassa | 845, 955 | provato |
| 7 | Ascolti del database che si spengono senza dirlo e non ripartono | Media | 1694–1710 | letto nel codice |
| 8 | Telecamera: uscire dalla sala durante "Consenti?" o mentre si collega il video | Bassa | 1397, 1442, 1467 | letto nel codice |

Nessun problema trovato nel coach 3D, nella voce, nella foto profilo e nell'accesso con Google: lì i casi
"manca la cosa" sono già gestiti (vedi in fondo).

## Dettaglio dei problemi

### 1. Corso chiamato "constructor": pagina bloccata per tutti – ALTA
- **Dove:** `cards[r.id].live = {}` (riga 891), `var t = c.live[x.cycle]` (914), `t.card.nextSibling` (928);
  `lives[r.id]` costruito con `var o = {}` (1704).
- **Perché:** in JavaScript ogni oggetto `{}` "conosce già" alcune parole (`constructor`, `toString`,
  `hasOwnProperty`…). Se un corso si chiama `constructor`, `c.live["constructor"]` non è vuoto ma è una
  funzione di sistema: il codice crede che la scheda gemella esista già e cerca `t.card` → non c'è → errore.
- **Scenario:** chiunque abbia un account Google può scrivere (le regole lo permettono) `rooms/yoga/live/constructor`
  con due numeri e il proprio posto `members/<suo uid>` con `cycle: "constructor"`. Non serve essere esperti.
- **Cosa vede l'utente:** la lobby si congela (timer fermi, schede che non cambiano), dentro la sala il conto alla
  rovescia si ferma e **il corso non parte**; in console `TypeError: Cannot read properties of undefined (reading 'nextSibling')`
  ogni secondo, su **tutti** i telefoni collegati.
- **Correzione:** usare oggetti "senza parole già note" e accettare solo nomi di corso validi:
  ```js
  cards[r.id] = { …, live: Object.create(null) };                 // riga 891
  var CYCLE_RE = /^[a-z0-9]{4,32}$/;
  var o = Object.create(null);                                    // riga 1704
  s.docs.forEach(function (dd) { if (CYCLE_RE.test(dd.id)) o[dd.id] = dd.data() || {}; });
  ```
  e nelle regole: `match /live/{cycle}` → `&& cycle.matches('[a-z0-9]{4,32}')`.

### 2. Un errore in una sala ferma tutta la pagina – ALTA (è il "moltiplicatore")
- **Dove:** `tick()` (1604–1609) aggiorna in fila tutte le schede, poi la sala, poi `maybeStart()`, senza protezione.
- **Scenario:** basta un dato strano in **una** sala (problemi 1, 3 o futuri) perché un errore interrompa il giro:
  le schede successive, la sala aperta e la partenza del corso non vengono più aggiornate, ogni secondo.
- **Correzione:** isolare ogni pezzo, così un errore rovina al massimo una scheda:
  ```js
  function safe(fn, where) { try { fn(); } catch (e) { reportError(e, where); } }
  function tick() {
    var now = Date.now();
    ROOMS.forEach(function (r) { safe(function () { updateCard(r, now); }, "scheda " + r.id); });
    safe(function () { updateRoom(now); }, "sala");
    safe(maybeStart, "partenza");
  }
  ```

### 3. Nome che non è testo – MEDIA
- **Dove:** `(m.name || "?").charAt(0)` (747) e `s.nm.textContent = m.name` (1064).
- **Scenario:** nel sito Firebase le regole obbligano `name` a essere testo, quindi oggi non succede. Nella
  **versione Claude** il database dell'artefatto non ha regole proprie (controllato: elenco regole vuoto, valgono
  quelle predefinite) e non controlla il tipo dei campi: un posto con `name: 5` (o un dato scritto da una versione
  sbagliata) basta.
- **Cosa vede l'utente:** dentro quella sala il timer resta fermo su "5:00" e i posti non si aggiornano;
  errore `(m.name || "?").charAt is not a function`.
- **Correzione:** `var nm = typeof m.name === "string" ? m.name.slice(0, 14) : "";` e usare `nm` in tutti e due i punti
  (meglio ancora: una funzione `cleanMember` che pulisce ogni posto appena letto, vedi raccomandazione 2).

### 4. Partenza del corso: scritture ripetute – MEDIA
- **Dove:** `startCourse` (1550–1571) e `maybeStart` (1574–1578).
- **Perché:** alla fine di `startCourse` c'è `tick()` → `maybeStart()` → `startCourse()` di nuovo. Finché
  l'aggiornamento della sala (`rooms/<sala>` col nuovo ciclo) non è ancora arrivato dal database, la pagina pensa
  ancora "si parte" e **riscrive** `rooms/<sala>` ogni volta che la scrittura precedente finisce.
- **Prova:** con un database finto in cui la conferma della scrittura arriva in 0,1 s e l'aggiornamento in 1,5–3 s:
  **31 scritture** invece di 3. Con conferma istantanea la pagina si blocca proprio (ciclo infinito; succede solo
  nel finto, ma mostra che manca il freno). Con Firebase l'aggiornamento locale arriva di solito prima della conferma,
  quindi l'effetto è piccolo; con i servizi Claude dipende da come arrivano gli aggiornamenti.
- **Rischio:** consumo della quota gratuita di scritture (20.000/giorno) e, nel caso peggiore, pagina lenta.
- **Correzione:** ricordare che il ciclo è già stato riaperto e aggiornare subito la copia locale:
  ```js
  var reopened = {};                                   // vicino a "busy"
  if (!reopened[cycle] && (rooms[id].doc || {}).cycle === cycle) {
    reopened[cycle] = true;
    var nd = { phase: "idle", cycle: nextCycle(cycle), endsAt: null, waitMs: null, liveAt: null, liveEndsAt: null };
    rooms[id].doc = nd;                                // copia locale subito aggiornata
    await roomRef(id).set(nd);
  }
  ```

### 5. Posto "fantasma" con orario nel futuro – MEDIA
- **Dove:** `membersOf` (836): un posto vale finché `now - seen < 90 s`; se `seen` è nel futuro vale per sempre.
  `maybeStart` (1576): fa partire il corso solo "la prima persona vera entrata".
- **Scenario:** qualcuno scrive il proprio posto con `seen: 9000000000000000` (le regole controllano solo `name`).
  Resta occupato per sempre; se è il primo della fila, allo scadere dei 5 minuti **nessuno fa partire il corso**:
  gli altri vedono "Si parte" all'infinito (resta solo il pulsante "Inizia ora"). Provato: la scheda mostra anche
  orari assurdi ("16666666:…").
- **Correzione:** nella pagina ignorare orari impossibili (`var seen = Math.min(Number(m.seen) || 0, now)`), e se il
  primo non fa partire il corso entro ~10 s lo fa il secondo; nelle regole:
  `request.resource.data.seen is number && request.resource.data.seen <= request.time.toMillis() + 60000`.

### 6. Documento della sala incompleto o con tipi sbagliati – MEDIA/BASSA
- **Dove:** `derive` (845–849), `updateCard` (955), `fmt` (614).
- **Perché:** le regole di `rooms/{sala}` controllano solo **quali** campi ci sono, non **che tipo** hanno né che ci siano.
- **Provato:** `phase: "waiting"` senza `endsAt` (o con `endsAt: "domani"`) → la scheda mostra **"NaN:NaN"**;
  `phase: "live"` senza `liveEndsAt` con una persona dentro → la sala resta **"In chiusura"** e non si può entrare
  finché quella persona non esce.
- **Correzione:** `fmt` a prova di dati strani (`if (!isFinite(ms)) return "–:––";`), in `derive` trattare un `endsAt`
  o `liveEndsAt` non numerico come "scaduto", e nelle regole i tipi:
  `(!('endsAt' in d) || d.endsAt == null || d.endsAt is number)` ecc., `phase in ['idle','waiting','open','live']`.

### 7. Ascolti del database che muoiono in silenzio – MEDIA
- **Dove:** `onSnapshot(..., function () {})` per chat, segnali video, corsi e posti (1695–1710).
- **Perché:** con Firebase, se un ascolto riceve un errore (quota gratuita finita, regole cambiate, permessi) **si
  chiude per sempre**. Solo l'ascolto delle sale mostra un avviso; gli altri tacciono.
- **Cosa vede l'utente:** chat che non riceve più messaggi, posti che non cambiano, corso che "non parte" per lui,
  senza alcun avviso; serve ricaricare la pagina.
- **Correzione:** una funzione unica `listen(ref, onData, nome)` che all'errore mostra l'avviso
  "Ho perso il collegamento, riprovo…" e riapre l'ascolto dopo 5–10 s.

### 8. Telecamera e uscita dalla sala in contemporanea – BASSA
- **Dove:** `vidStart` (1392–1397), `rtcSync` (1458–1479), `newPeer` (1442).
- **Scenario A:** premo "Accendi la telecamera", il telefono chiede "Consenti?", intanto esco dalla sala: dopo il
  consenso `joined.id` non c'è più → errore (catturato). La telecamera si spegne correttamente, ma il messaggio dice
  "controlla di aver dato il permesso", che è sbagliato.
- **Scenario B:** spengo la telecamera o esco mentre il video si sta collegando (attesa fino a 2,5 s): il giro continua,
  `vid.stream` è vuoto → errore catturato → messaggio "Il collegamento video non riesce" anche se l'ho spenta io;
  può restare un segnale `sig/` orfano nel database della sala che ho lasciato.
- **Correzione:** dopo ogni `await` controllare di essere ancora lì:
  `if (!vid.on || !joined || joined.id !== id || joined.cycle !== cyc) return;`.

## Già robusto (falsi allarmi scartati)
- **Coach 3D:** se il browser non ha WebGL, se `coach3d.js`/`coach.json` non si scaricano o se manca un osso, si
  resta sul coach disegnato (righe 1297–1304, `createCoach` lancia un errore gestito). `render` esce se il riquadro
  è largo 0. Nessun rischio di null.
- **Voce:** `speechSynthesis` assente → `say` e `itVoice` escono subito; tutto dentro `try`.
- **Fotocamera e foto:** `getUserMedia` rifiutato o assente → messaggio e "Scegli una foto"; immagini non leggibili →
  messaggio; foto di altri validate con `ID_RE` e formato `data:image/...`.
- **Accesso:** utente non ancora autenticato → la pagina aspetta (`uid` nullo blocca i pulsanti); popup bloccato →
  accesso con reindirizzamento; Firebase non raggiungibile → avviso "Non riesco a collegarmi alle sale".
- **Chat:** testi non validi scartati (`typeof m.text === "string"`), nomi forzati a testo, orari non validi → 00:00.
- **Sale gemelle (`updateTwins`):** se un corso sparisce la scheda viene tolta; se esco dalla sala mentre arriva un
  aggiornamento, `updateRoom` esce subito (`!viewId`); a parte il problema 1, nessun null.
- **Posto senza nome (`name` assente):** si vede solo un riquadro senza nome, nessun errore.
- **Documento della sala cancellato:** `rooms[id].doc` diventa `null` e `derive` usa `{}`: nessun errore.

## Valutazione generale
**Discreta.** Il codice controlla bene le cose "del telefono" (fotocamera, voce, WebGL, accesso) e molti dati
(foto, chat). Il punto debole è uno solo, ma importante: **la pagina si fida troppo dei dati del database**, e
**un singolo errore ferma tutto** perché l'aggiornamento di ogni secondo non è protetto. Con utenti normali e la
stessa versione della pagina oggi non ho visto blocchi; con una persona dispettosa (le regole lo permettono) sì.

## Raccomandazioni architetturali
1. **Isolare gli errori** (subito, 15 minuti): `safe()` in `tick()` e in ogni ascolto del database, così un dato
   rotto rovina al massimo una scheda.
2. **Pulire i dati appena letti** (subito): funzioni `cleanRoom`, `cleanMember`, `cleanLive`, `cleanChat` chiamate nei
   listener (righe 1693–1708) che restituiscono sempre oggetti completi con tipi giusti (testo, numero, orario
   non nel futuro, id del ciclo valido) e scartano il resto; mappe con `Object.create(null)`. Il resto del codice
   può così fidarsi.
3. **Regole del database più strette** (insieme alla fase "sicurezza" della roadmap): tipi e valori ammessi per
   `rooms`, `members` (`seen`, `joinedAt`, `cycle`), `live` (id del ciclo); per la versione Claude valutare regole
   proprie del database dell'artefatto.
4. **Errore globale amichevole**: `window.addEventListener("error")` e `"unhandledrejection"` che mostrano una sola
   volta "Qualcosa non va: ricarica la pagina" e contano gli errori (utile anche a Elisa nelle prove).
5. **Ascolti che si riprendono da soli** (problema 7) e **freno alle scritture ripetute** (problema 4); a Elisa
   chiedere, quando la proprietaria lo vorrà, prove con "dati cattivi" (corso `constructor`, nome numerico,
   `seen` nel futuro, campi mancanti).

**Da correggere subito:** 1 e 2 (insieme risolvono il blocco totale), poi 4 e 5. Proposta registrata come ADR-12.
