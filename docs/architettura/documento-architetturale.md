# Palestra Live – Documento architetturale

Redatto da: l'architetto · Data: 17/12/2026 · Versione 0.2 (18/12/2026 sera: TURN Metered, barra dei comandi, coach che parla, regole più severe; vedi [revisione completa](revisione-completa-2026-12-18.md))
Collegati: [decisioni.md](decisioni.md) (ADR) · [roadmap.md](roadmap.md) · requisiti di Giovanna in [../requisiti.md](../requisiti.md) (BR-xx)

> Come leggere questo documento: ogni parola tecnica ha accanto una spiegazione breve tra parentesi
> o un esempio. Gli schemi sono in Mermaid (GitHub li disegna da solo quando apri il file).

---

## 1. Obiettivi e vincoli

| Obiettivo | Da dove viene |
|---|---|
| Sale da 10 persone, attesa di 5 minuti o "Inizia ora", corso da 40 minuti a blocchi | BR-03, BR-04, BR-05, BR-15 |
| Chi arriva tardi trova subito una sala libera ("sala sempre libera") | BR-16 |
| Coach animato con voce che spiega l'esercizio | BR-07 |
| Vedersi e sentirsi durante la lezione, gratis e senza installare nulla | BR-10 |
| Foto profilo e chat della sala | BR-08, BR-09 |

Vincoli che guidano ogni scelta:
1. **Costo zero** (oggi 0 €): solo servizi con piano gratuito.
2. **Proprietaria principiante**: poche parti da gestire, niente server da tenere acceso.
3. **Un solo codice per due posti** (BR-11): artefatto Claude e sito su GitHub Pages.
4. **Funziona sul telefono** (BR-14).

## 2. Vista d'insieme

Tutta l'app è **una sola pagina web** (`pagina/index.html`, ~100 KB) che gira nel browser di ogni persona.
Non esiste un nostro server: la "memoria comune" è il database (Firestore oppure il database dei servizi Claude),
e ogni browser lo ascolta in tempo reale (come un gruppo WhatsApp: quando uno scrive, tutti ricevono).

```mermaid
flowchart LR
  subgraph Browser["Browser di ogni persona"]
    P["pagina/index.html<br/>lobby, sala, timer, chat, foto"]
    A["Adattatore Firebase<br/>(window.PL_STANDALONE, 1° script)"]
    C3["coach3d.js (three.js, ~650 KB)<br/>+ coach.json (modello glTF, ~4,3 MB)"]
    SVG["Coach disegnato SVG<br/>(ripiego)"]
    V["Voce: sintesi vocale del browser<br/>(speechSynthesis, it-IT)"]
    RTC["Video WebRTC<br/>(RTCPeerConnection)"]
  end
  subgraph Claude["Posto 1: artefatto Claude"]
    CS["Servizi Claude<br/>db, user, assets"]
  end
  subgraph Sito["Posto 2: sito indipendente"]
    GH["GitHub Pages<br/>(pubblica pagina/ con Actions)"]
    FA["Firebase Authentication<br/>(accesso Google)"]
    FS["Cloud Firestore<br/>(piano Spark gratuito)"]
  end
  STUN["STUN Google<br/>stun.l.google.com"]
  J["Jitsi Meet<br/>meet.jit.si (riserva)"]

  P -->|"se window.claude c'è"| CS
  P -->|"se manca"| A --> FA & FS
  GH -->|"scarica la pagina"| P
  P --> C3
  C3 -.->|"se non si carica"| SVG
  P --> V
  P --> RTC
  RTC -->|"segnali (offerta/risposta)"| FS
  RTC <-->|"video diretto tra i presenti"| RTC
  RTC --> STUN
  P -->|"link"| J
```

**L'adattatore** (parola chiave: "traduttore"): la pagina parla sempre la "lingua" dei servizi Claude
(`db.doc(...)`, `user.id()`, `assets.upload(...)`). Sul sito, dove Claude non c'è, il primo `<script>` crea
`window.PL_STANDALONE`, che traduce quelle stesse chiamate in chiamate Firebase. Così il resto del codice è identico.

## 3. Modello dei dati

Percorsi uguali in tutti e due i posti. Le 4 sale sono fisse: `yoga`, `hiit`, `pilates`, `stretching`.

| Percorso | Cosa contiene | Campi | Chi lo scrive |
|---|---|---|---|
| `rooms/<sala>` | La **sala d'attesa** attuale | `phase` (idle/waiting/live), `cycle` (id del gruppo), `endsAt`, `waitMs`, `liveAt`, `liveEndsAt` | chiunque entri / faccia partire |
| `rooms/<sala>/members/<uid>` | Un posto occupato | `name`, `joinedAt`, `seen` (ultimo "battito"), `cycle`, `photo`, `cam`, `bot` | ognuno il suo; `bot-*` solo la proprietaria |
| `rooms/<sala>/live/<ciclo>` | Un **corso partito** | `liveAt`, `liveEndsAt` | chi fa partire il corso |
| `rooms/<sala>/sig/<ciclo>-<a>-<b>` | Segnali video tra due persone | `cycle`, `a`, `b`, `v`, `offer`, `answer`, `av` | solo `a` e `b` |
| `rooms/<sala>/chat/<id>` | Messaggio di chat | `uid`, `name`, `text` (≤ 200), `cycle` | l'autore |
| `accounts/<uid>` | Nome e foto dell'account Google | `avatar`, `name` | il titolare |
| `people/<uid>` | Quale foto ha scelto | `photo` | il titolare |
| `photos/<id>` | Foto caricata, come testo (data URL) | `owner`, `data` (< 300 KB), `at` | il titolare |
| `config/owner` | Chi è la proprietaria | `uid` | solo a mano dalla console |

Cose che **non** sono nel database ma nel codice: i corsi (`COURSES`: blocchi ed esercizi con durata in secondi,
totale 40 minuti), i nomi e le spiegazioni dei 45 esercizi, le costanti `CAP = 10`, `WAIT_MS = 5 min`,
`BEAT_MS = 30 s` (battito), `STALE_MS = 90 s` (dopo 90 s senza battito un posto è considerato vuoto).

## 4. Flussi principali

### 4.1 Entrare in sala
1. La pagina si apre: sul sito chiede l'accesso Google (BR-11), poi scrive `accounts/<uid>`.
2. Ascolta in tempo reale, per **ognuna delle 4 sale**: il documento sala, `members`, `chat`, `sig`, `live`.
3. "Entra": se la sala è vuota crea un nuovo `cycle` e fa partire l'attesa (5 minuti); poi scrive il proprio posto.
   Entrando nella prima attesa cancella chat e corsi vecchi già finiti (pulizia).
4. Ogni 30 s il browser aggiorna `seen` (il "battito": "sono ancora qui").

### 4.2 Partenza del corso e sala sempre libera (BR-04, BR-15, BR-16)

Lo stato non è "comandato" da un server: ogni browser **calcola** la fase da solo ogni secondo
(`derive()` per la sala d'attesa, `session()` per il proprio gruppo). Il primo browser che vede
"10 persone" o "tempo scaduto" (o chi preme "Inizia ora") scrive la partenza.

```mermaid
sequenceDiagram
  autonumber
  participant A as Browser di Anna (in attesa)
  participant B as Altri 9 browser
  participant DB as Firestore
  participant N as Nuovo arrivato
  Note over A,B: ogni secondo tick() → derive(): 10 presenti oppure fine dei 5 minuti → fase "starting"
  A->>DB: set rooms/hiit/live/<ciclo> {liveAt, liveEndsAt = liveAt + 40'}
  A->>DB: set rooms/hiit {phase:"idle", cycle: <nuovo ciclo>}  (sala di nuovo libera)
  DB-->>B: notifica: nuovo live/<ciclo> + sala idle
  Note over A,B: session(): il mio ciclo è in live/ → corso in corso (esercizio = tempo trascorso da liveAt)
  N->>DB: "Entra" → nuova attesa con il nuovo ciclo (chat e video separati)
  Note over A,B: dopo liveEndsAt → "Corso finito"
  N->>DB: alla prossima nuova attesa cancella live/<ciclo> finiti e chat vecchie (BR-16 AC-16.4)
```

Punti di forza: niente server; se due browser scrivono la partenza insieme, scrivono lo stesso valore.
Punti deboli: chiunque autenticato può scrivere nel documento sala (servono "partecipanti onesti");
l'ora usata è quella del telefono di ciascuno (un orologio sbagliato di 1 minuto sfasa l'esercizio).

### 4.3 Videochiamata dentro la pagina (WebRTC a maglia)

"A maglia" = ognuno si collega direttamente con ognuno degli altri (10 persone → 45 collegamenti,
e ogni telefono invia il proprio video 9 volte). Il database serve solo da "postino" per lo scambio iniziale.

```mermaid
sequenceDiagram
  autonumber
  participant A as Browser A (id minore: chiama)
  participant DB as Firestore rooms/<sala>/sig
  participant B as Browser B (risponde)
  participant S as STUN Google
  A->>A: getUserMedia (240x240, 12 fps) e members.cam = true
  B->>B: telecamera accesa, members.cam = true
  A->>S: "qual è il mio indirizzo pubblico?"
  A->>DB: set sig/<ciclo>-A-B {offer (SDP), v}
  DB-->>B: notifica offerta
  B->>S: "qual è il mio indirizzo pubblico?"
  B->>DB: update {answer (SDP), av = v}
  DB-->>A: notifica risposta
  A-->>B: video e audio diretti (max 120 kbit/s per video)
  Note over A,B: se in 20 s nessuna risposta, o collegamento "failed": riprova. Se non va: link Jitsi
  A->>DB: spegnendo la telecamera cancella i propri sig/
```

Dal 18/12 c'è anche un **ponte TURN Metered** (un "ponte" che inoltra il video quando i due telefoni non riescono a
parlarsi direttamente, es. reti aziendali o alcuni operatori mobili): credito omaggio di 30 $, ricarica automatica
spenta (ADR-13). Le credenziali oggi sono scritte nella pagina pubblica: da proteggere con credenziali a scadenza
(ADR-16). Se nemmeno il ponte basta, resta il link Jitsi `meet.jit.si/PalestraLive-<sala>-<ciclo>` (BR-10).
Sui riquadri compare cosa succede al video di ognuno (`videoState`: "Collegamento…", "La rete blocca il video",
"Tocca per vedere"). I collegamenti oggi si preparano uno alla volta (fino a 4 s ciascuno): da fare in parallelo.

### 4.4 Chat e foto
- Chat: messaggi in `rooms/<sala>/chat`, con il `cycle` del gruppo; si vedono solo quelli del proprio gruppo.
- Foto: sul sito la foto (max ~200 KB) diventa testo "data URL" in `photos/<id>`; ogni browser la legge
  una volta e la tiene in memoria. Nell'artefatto si usano gli `assets` di Claude. Fotocamera bloccata nell'app Claude.

### 4.5 Coach e voce
- `coach3d.js` (three.js compilato) carica `coach.json`: un modello glTF (formato standard dei modelli 3D) con
  scheletro di 67 nodi e solo 2 animazioni (`SambaDance`, `TPose`). **Le pose dei 45 esercizi sono costruite
  dal codice** muovendo le ossa, non registrate da una persona vera: per questo alcuni movimenti sembrano poco definiti.
- Se il 3D non si carica, resta il coach disegnato in SVG (BR-07 AC-07.3).
- La voce usa la sintesi vocale del browser (italiano): presenta l'esercizio, poi guida e motiva per tutto
  l'esercizio (frasi ogni 5–9 s secondo il tipo, consigli tecnici, "Cambia lato", conto alla rovescia negli esercizi
  intensi; ADR-15). Il pulsante "Silenzia" è nel riquadro della coach.
- I comandi della sala stanno in una **barra fissa in basso** (Video, Micro, Inizia, Chat, Esci); sul telefono la
  chat è un pannello sopra la barra con il numero di messaggi non letti, sul computer è una colonna a destra (ADR-14).

## 5. Sicurezza e regole del database

Regole in `firebase/firestore.rules` (incollate a mano nella console). Cosa va bene oggi:
- serve l'accesso per leggere/scrivere; ognuno scrive solo il proprio posto, i propri messaggi, le proprie foto;
- limiti di lunghezza (nome ≤ 24, chat ≤ 200, foto < 300 KB) e solo le 5 sale previste;
- dal 18/12 tipi e valori controllati: fase ammessa, ciclo valido (`okCycle`), orari numerici (`numOrNull`),
  `seen` non oltre 10 minuti nel futuro;
- ospiti finti (`bot-*`) solo per la proprietaria (`config/owner`).

Buchi noti (da chiudere prima di aprire a sconosciuti, vedi roadmap fase 2):
1. `members`, `live`, `chat`: **`allow delete: if signedIn()`** → chiunque abbia un account Google può cancellare
   i posti, i corsi partiti e i messaggi degli altri (serve alla pulizia automatica, ma è troppo largo).
2. `rooms/<sala>`: chiunque può riscrivere fase e timer (i tipi sono controllati, i valori no).
7. `sig` leggibile da tutti: contiene gli **indirizzi IP** di chi accende la telecamera; `accounts` contiene il nome
   Google completo (non usato dalla pagina).
8. Credenziali TURN pubbliche; nessun limite di frequenza (App Check non attivo).
Cosa può fare oggi un utente malevolo e come chiuderlo: [revisione completa §2](revisione-completa-2026-12-18.md).
3. `live/<ciclo>`: nessun controllo che la durata sia 40 minuti.
4. `people/<uid>`: nessun controllo dei campi.
5. Tutti i dati sono leggibili da chiunque abbia fatto l'accesso (anche foto e chat di altre sale).
6. La chiave Firebase nella pagina è pubblica per natura: la protezione sono le regole, non la chiave.

## 6. Prestazioni

| Elemento | Peso | Nota |
|---|---|---|
| `index.html` | ~100 KB | leggero |
| `coach3d.js` | ~650 KB | three.js intero; si carica solo entrando in sala |
| `coach.json` | ~4,3 MB | modello glTF in testo (base64): ~30% più pesante del formato binario `.glb` |
| Video | 240×240, 12 fps, 120 kbit/s per persona | con 9 altri: ~1,1 Mbit/s in uscita e in entrata |

Sul telefono: 4,3 MB con rete mobile lenta = 5–15 s di attesa; il 3D + 9 video + decodifica consumano batteria.

## 7. Limiti noti e rischi

| Rischio | Effetto | Gravità |
|---|---|---|
| Letture Firestore: ogni pagina ascolta **tutte e 5 le sale** (26 ascolti), battito ogni 30 s | ~4 corsi pieni al giorno esauriscono le 50.000 letture gratuite (calcolo in roadmap fase 3) | Alta, appena cresce |
| Regole di cancellazione larghe | dispetti: posti e messaggi cancellati | Alta con sconosciuti |
| Credenziali TURN pubbliche | il credito Metered (30 $) può essere consumato da altri, poi il ponte si ferma | Media |
| Microfoni aperti + voce della coach da 10 altoparlanti | eco e rumore | Media (da provare dal vivo) |
| Posti e segnali abbandonati restano nel database | più letture, IP esposti | Media |
| Maglia a 10 persone | telefoni lenti si scaldano, video a scatti | Media |
| Orologi dei telefoni diversi | esercizio sfasato di qualche secondo | Bassa |
| Privacy non scritta (BR-17) | non si può aprire al pubblico | Alta prima del lancio |
| Licenza del modello 3D attuale (`SambaDance` fa pensare a un personaggio Mixamo degli esempi three.js) | da verificare l'origine | Media |

## 8. Costi
Oggi **0 €**: GitHub Pages (repo pubblico), Firebase Spark, STUN, Jitsi pubblico, sintesi vocale del browser; ponte TURN
Metered con credito omaggio 30 $ e ricarica spenta (~220 MB per coppia sul ponte in un corso; 30 $ ≈ 50 corsi normali).
Primi costi possibili: Firebase Blaze se si superano le quote (pochi centesimi per 100.000 letture, da verificare
sul calcolatore Google), un servizio TURN (Cloudflare: 1.000 GB/mese gratuiti, poi 0,05 $/GB), un modello 3D a pagamento.

## 9. Evoluzioni previste
In ordine (dettagli in [roadmap.md](roadmap.md)): coach realistico (Mixamo) → sicurezza regole + privacy →
riduzione letture Firestore → TURN e video → peso del coach sul telefono → app installabile (PWA).
