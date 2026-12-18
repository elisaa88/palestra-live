# Palestra Live – Scheda tecnica (come è costruita l'app)

Redatta da: Donato, l'architetto · 18/12/2026 (aggiornata la sera: TURN Metered, barra dei comandi, coach che parla, nomi 24) · Dati controllati sul codice (`pagina/index.html`,
`firebase/firestore.rules`, `.github/workflows/sito.yml`, `tester/run-tests.js`).
Per i dettagli: `documento-architetturale.md`; per le scelte: `decisioni.md`.

## 1. Lo schema

```mermaid
flowchart TB
  U["Telefono / computer<br/>browser (Chrome, Safari…)"]
  subgraph P["Pagina – pagina/index.html (HTML + CSS + JavaScript)"]
    APP["Script principale<br/>sale, timer, corsi, chat, foto"]
    AD["Adattatore<br/>(primo script: si accende solo fuori da Claude)"]
    C3["Coach 3D<br/>coach3d.js (three.js) + coach.json (modello)"]
    VO["Voce della coach che guida e motiva<br/>Web Speech API del browser"]
    DOCK["Barra dei comandi in basso<br/>Video · Micro · Inizia · Chat · Esci"]
    CAM["Telecamera e microfono<br/>getUserMedia"]
  end
  subgraph CL["Posto 1 – Artefatto Claude"]
    CS["Servizi Claude<br/>db · user · assets"]
  end
  subgraph FB["Posto 2 – Sito indipendente (Firebase, piano Spark gratuito)"]
    AUTH["Firebase Authentication<br/>accesso con Google"]
    FS["Cloud Firestore<br/>database in tempo reale"]
  end
  subgraph GH["GitHub"]
    REPO["Repository<br/>codice + documenti + prove"]
    ACT["GitHub Actions<br/>sito.yml"]
    PAGES["GitHub Pages<br/>ospita il sito"]
  end
  STUN["STUN Google / Metered<br/>(trova l'indirizzo per il video)"]
  TURN["Ponte TURN Metered<br/>(se la rete blocca il video; credito 30 $)"]
  JIT["Jitsi Meet<br/>(videochiamata di riserva)"]
  PEER["Altri partecipanti"]

  U --> P
  APP -->|dentro Claude| CS
  APP --> AD
  AD -->|fuori da Claude| AUTH
  AD --> FS
  APP --> C3
  APP --> VO
  APP --> CAM
  CAM -->|video diretto WebRTC| PEER
  APP -. segnali video nel database .-> FS
  CAM -.-> STUN
  CAM -. se serve .-> TURN -.-> PEER
  APP --> DOCK
  APP -. link .-> JIT
  REPO --> ACT --> PAGES -->|scarica la pagina| U
```

**Versione a blocchi (testo semplice):**

```
 [Telefono / browser]
        |
        v
 [PAGINA  pagina/index.html]  -- HTML + CSS + JavaScript, un solo file
   |-- Script principale: sale, timer 5 min, corsi 40 min, chat, foto, posti
   |-- Coach 3D (three.js)  -> se non si carica: coach disegnato (SVG)
   |-- Voce della coach (sintesi vocale del browser): guida e motiva per tutto l'esercizio, pulsante "Silenzia"
   |-- Barra dei comandi in basso (Video, Micro, Inizia, Chat, Esci); chat a pannello sul telefono
   |-- Telecamera (getUserMedia) -> VIDEO DIRETTO tra i telefoni (WebRTC)
   |                                  aiutato da STUN; ponte TURN Metered se la rete blocca; riserva: link Jitsi
   |-- Adattatore -----------------------------------------------+
        |                                                         |
   dentro Claude                                          fuori da Claude (sito)
        v                                                         v
 [Servizi Claude: db, user, assets]          [Firebase: Authentication Google + Cloud Firestore]

 [GitHub: codice] --(GitHub Actions, sito.yml)--> [GitHub Pages: il sito pubblico]
```

## 2. Cosa usiamo

| Cosa | Nome tecnico | A cosa serve | Dove sta nel repository | Costo |
|---|---|---|---|---|
| Linguaggio della pagina | **HTML** | struttura: sale, pulsanti, riquadri | `pagina/index.html` | 0 € |
| Linguaggio dello stile | **CSS** | colori, forme, versione telefono, tema scuro | dentro `pagina/index.html` | 0 € |
| Linguaggio del programma | **JavaScript** | tutto il funzionamento (timer, corsi, chat, video…) | dentro `pagina/index.html` | 0 € |
| Regole del database | **Firestore Security Rules** (linguaggio delle regole) | chi può leggere e scrivere cosa | `firebase/firestore.rules` (da incollare a mano nella console) | 0 € |
| Linguaggio delle prove | **Node.js** (JavaScript fuori dal browser) | far girare le prove automatiche | `tester/run-tests.js` | 0 € |
| Database (sito) | **Cloud Firestore**, piano **Spark** gratuito | sale, posti, corsi, chat, foto in tempo reale | collegato dall'adattatore in `pagina/index.html` | 0 € entro i limiti |
| Database (Claude) | **database dell'artefatto** Claude | le stesse cose, nella versione su Claude | nessun file: servizio di Claude | 0 € |
| Accesso (sito) | **Firebase Authentication** con **Google Sign-In** | entrare con l'account Google | adattatore in `pagina/index.html` | 0 € |
| Accesso (Claude) | **account Claude** | nome e foto dell'utente Claude | servizio di Claude | 0 € |
| Ospitare il sito | **GitHub Pages** | rendere la pagina visibile a tutti | pubblica la cartella `pagina/` | 0 € (repository pubblico) |
| Pubblicazione automatica | **GitHub Actions** | a ogni modifica di `pagina/` rifà il sito | `.github/workflows/sito.yml` | 0 € |
| Ospitare la versione Claude | **Artefatto Claude** | l'app dentro Claude | slug `ecf4b420-…` (vedi CLAUDE.md) | incluso in Claude |
| Libreria del Firebase | **Firebase JS SDK 13.5.1** | parlare con Firebase | scaricato da `gstatic.com` | 0 € |
| Libreria 3D | **three.js 0.187** | disegnare il coach in 3D | compilato in `pagina/coach3d.js` | 0 € |
| Strumento di "impacchettamento" | **esbuild 0.28** | riunisce three.js e il codice del coach in un solo file | usato fuori dal repository; risultato: `pagina/coach3d.js` | 0 € |
| Modello 3D | **Michelle** (personaggio con scheletro Mixamo), formato **glTF** in JSON | il corpo del coach | `pagina/coach.json` (~4,3 MB) | 0 € (licenza da verificare, vedi workshop coach) |
| Ripiego del coach | **SVG** disegnato dal codice | coach semplice se il 3D non si carica | dentro `pagina/index.html` | 0 € |
| Carattere | **Google Font "Outfit"** | il carattere delle scritte | collegato in `pagina/index.html` | 0 € |
| Videochiamata | **WebRTC** "peer-to-peer" (da telefono a telefono, senza server video) | le telecamere nei riquadri dei posti | `pagina/index.html` (segnali nella raccolta `sig`) | 0 € |
| Aiuto per il video | **STUN** di Google e Metered | ogni telefono scopre il proprio indirizzo in rete | `pagina/index.html` (`RTC_CFG`) | 0 € |
| Ponte per il video | **TURN Metered** (`global.relay.metered.ca`, porte 80/443) | inoltra il video quando il collegamento diretto è bloccato | `pagina/index.html` (`TURN_USER`/`TURN_PASS`, **oggi pubbliche**, vedi ADR-13/16) | credito omaggio 30 $, ricarica automatica spenta |
| Video di riserva | **Jitsi Meet** (`meet.jit.si`) | link a una videochiamata esterna se il video non va | `pagina/index.html` | 0 € |
| Telecamera | **getUserMedia** (funzione del browser) | foto profilo e videochiamata | `pagina/index.html` | 0 € |
| Voce | **Web Speech API** (`speechSynthesis`) | la coach presenta l'esercizio, poi guida e motiva ogni 5–9 s (`KIND`, `LINES`, `TIPS`, `coachVoice`), "Cambia lato", conto alla rovescia; pulsante "Silenzia" nel riquadro | `pagina/index.html` | 0 € |
| Comandi della sala | **barra fissa in basso** (`#dock`) + chat a pannello sul telefono, due colonne sul computer | comandi sempre a portata di pollice | `pagina/index.html` | 0 € |
| Prove automatiche | **Playwright** (con Chromium) | apre la pagina in più browser finti e controlla 64 casi (ultimo giro: 64/64) | `tester/run-tests.js` | 0 € |
| Agenti di aiuto | **Elisa** (tester), **Giovanna** (project manager), **Donato** (architetto) | prove, requisiti, architettura | `.claude/agents/` · documenti in `docs/` | consumano token Claude, solo su richiesta |

## 3. Cosa salviamo nel database

| Raccolta (collezione) | Cosa contiene | Campi principali | Chi scrive |
|---|---|---|---|
| `rooms/<sala>` | stato di ogni sala (yoga, hiit, pilates, stretching, personal) | `phase` (fase), `cycle` (gruppo attuale), `endsAt`, `waitMs` | chi entra o fa partire il corso |
| `rooms/<sala>/members` | chi è seduto nella sala | `name` (max 24 caratteri), `cycle`, `joinedAt`, `seen` (battito ogni 30 s), `photo`, `cam`, `bot` | ognuno il proprio posto; ospiti finti solo la proprietaria |
| `rooms/<sala>/live` | corsi partiti (le "sale gemelle") | `liveAt` (inizio), `liveEndsAt` (fine) | chi fa partire il corso |
| `rooms/<sala>/sig` | segnali per collegare il video tra due persone | `a`, `b`, `offer`, `answer`, `cycle`, `v`, `av` | le due persone collegate |
| `rooms/<sala>/chat` | messaggi della sala (max 200 caratteri, nome max 24) | `uid`, `name`, `text`, `at`, `cycle` | ognuno a nome suo |
| `accounts/<utente>` | nome e foto dell'account Google | `name`, `avatar` | ognuno il proprio |
| `people/<utente>` | quale foto profilo ha scelto | `photo` | ognuno il proprio |
| `photos/<id>` | foto caricate, piccole (max ~200 KB, in testo) | `owner`, `data`, `at` | chi carica la foto |
| `config/owner` | chi è la proprietaria (strumenti di prova) | `uid` | solo a mano dalla console Firebase |

## 4. Come si pubblica una modifica (un codice, due posti)

1. Si modifica **una volta** `pagina/index.html` (o i file del coach in `pagina/`).
2. Controllo veloce della sintassi; le prove di Elisa solo se la proprietaria le chiede.
3. **Posto 1 – Claude:** si controlla che l'artefatto sia uguale alla copia in `pagina/`, poi si pubblica la nuova versione.
4. **Posto 2 – sito:** si salva su GitHub (commit sul ramo `main`): GitHub Actions (`sito.yml`) pubblica da solo
   la cartella `pagina/` su GitHub Pages in un paio di minuti.
5. Se sono cambiate le **regole del database**, la proprietaria le incolla a mano in Firebase → Firestore Database →
   Regole → Pubblica.

## 5. Costi e limiti

**Costo attuale: 0 €.** Tutto è sul piano gratuito: GitHub (repository pubblico, Pages, Actions), Firebase Spark,
STUN, Jitsi pubblico, voce e telecamera del browser. Unica eccezione: il ponte TURN Metered usa un credito omaggio
(30 $) con ricarica automatica spenta: finito il credito il ponte si ferma, senza addebiti.

Limiti principali:
- **Firestore gratuito:** 50.000 letture, 20.000 scritture e 20.000 cancellazioni al giorno, 1 GiB di dati; superata
  una soglia, quell'operazione si blocca fino all'azzeramento (verso le 9 del mattino in Italia). Oggi ogni pagina
  ascolta tutte e 5 le sale: con ~4 corsi pieni al giorno le letture finiscono (calcolo in `revisione-completa-2026-12-18.md`).
- **Video:** il ponte TURN costa ~220 MB per ogni coppia che lo usa in un corso (30 $ ≈ 50 corsi pieni normali,
  7–8 nel caso peggiore; credenziali oggi pubbliche); con 10 persone ogni telefono invia 9 video (pesante per batteria e rete).
- **Coach 3D:** ~5 MB da scaricare (`coach3d.js` + `coach.json`), si scarica entrando in sala; su telefoni vecchi
  si usa il coach disegnato.
- **Foto:** piccole e salvate nel database (niente Storage, per restare gratis).
- **Sicurezza:** le regole oggi permettono ad ogni utente autenticato di cancellare posti, corsi e messaggi altrui e
  non controllano il tipo di alcuni campi (vedi `revisione-robustezza-2026-12-18.md` e la fase sicurezza della roadmap).
- **Claude:** nell'app Claude la fotocamera è bloccata; funziona aprendo la pagina dal browser.

Ultima revisione completa: [revisione-completa-2026-12-18.md](revisione-completa-2026-12-18.md).
