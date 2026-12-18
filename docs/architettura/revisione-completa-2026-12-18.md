# Revisione completa – 18/12/2026 (sera) · Donato, l'architetto

**Domanda della proprietaria:** "rivedi tutto": com'è l'app oggi, dopo le novità della giornata?
**Cosa ho esaminato:** `pagina/index.html` (1.983 righe, versione con barra dei comandi, coach che parla, pulsante
"Silenzia" nel riquadro della coach, ponte TURN Metered, nomi fino a 24 caratteri), `firebase/firestore.rules`,
`pagina/coach3d.js` e `pagina/coach.json`, `.github/workflows/sito.yml`, `tester/run-tests.js` (64 prove, ultimo
risultato 64/64), i documenti in `docs/`.
**Come ho controllato:** lettura del codice riga per riga nelle parti nuove; due piccoli script Playwright in una
cartella temporanea (non in `tester/`): limite di banda del video e nomi letti dai lettori di schermo per la barra
in basso. Prezzi e regole dei servizi verificati con ricerche web (alcune pagine non si aprivano da questa sessione:
lo segnalo dove conta).
Rispetto alla [revisione di robustezza del mattino](revisione-robustezza-2026-12-18.md): **tutte le 8 correzioni
sono state applicate** (`cleanRoom`/`cleanMember`/`cleanLive`, `safe()`/`reportError`, `listen()` che riparte, freno
`reopened`, partenza "a turno", regole con `okCycle`/`numOrNull`, `seen` ≤ adesso + 10 min) e sono coperte dalle prove
T54–T64. ADR-12 passa da "Proposta" ad "Accettata".

---

## In breve: il giudizio

**Per provare con amici e conoscenti l'app è in buono stato.** Il codice ora si difende bene dai dati strani,
le novità (barra in basso, chat a pannello, coach che parla, scritte sui video) non introducono errori di tipo
"null" (= il programma cerca di usare una cosa che non c'è) e le prove passano tutte.

**Non è ancora pronta per essere aperta a sconosciuti**, per quattro motivi, in ordine di importanza:

1. **Il database gratuito finisce presto** (letture): circa **4 corsi pieni al giorno**; con 4 sale piene insieme
   le letture gratuite di tutta la giornata finiscono in **~15 minuti** e l'app si ferma per tutti fino alle 9 del
   mattino dopo.
2. **Chiunque abbia un account Google può disturbare**: cacciare le persone dalle sale, cancellare la chat, bloccare
   una sala, riempire il database fino a fermarlo.
3. **Le credenziali del ponte video (TURN) sono pubbliche**: chiunque può consumare il credito Metered di 30 $;
   finito il credito il ponte smette di funzionare (non si pagano soldi in più: la ricarica automatica è spenta).
4. **Manca tutta la parte privacy/legale** (informativa, avviso medico, età minima, cancellazione dei dati)
   e alcuni dati sono più visibili del necessario (nome Google completo, indirizzi IP nei segnali video).

## Tabella dei problemi verificati

| # | Problema | Gravità | Dove | Come l'ho verificato |
|---|---|---|---|---|
| 1 | Letture Firestore: ogni pagina ascolta tutte e 5 le sale; ogni "battito" (ogni 30 s) costa una lettura a ogni pagina aperta | **Alta** (appena cresce) | righe 1940–1966, 541, 1883 | codice + calcolo |
| 2 | Regole: chiunque cancella posti, corsi e messaggi degli altri, riscrive lo stato della sala, crea foto senza limite | **Alta** (con sconosciuti) | `firestore.rules` righe 22–30, 41, 50, 74, 88–96 | lettura delle regole |
| 3 | Credenziali TURN in chiaro nella pagina e nel repository pubblico | **Media** (rischio: solo il credito di 30 $) | riga 1552 | codice |
| 4 | Privacy: nessuna informativa; nome Google completo e indirizzi IP leggibili da tutti; dati che non si cancellano mai | **Alta** prima del lancio | adattatore riga 439; regole righe 54–55, 79–81 | codice + regole |
| 5 | Posti e segnali video "abbandonati" (pagina chiusa senza uscire) restano per sempre nel database | Media | `leave`/`vidStop`, righe 1586–1599, 1737–1753 | codice |
| 6 | Microfono acceso di default e voce della coach da 10 altoparlanti: rischio di eco e rumore | Media (da provare dal vivo) | riga 1573, `say()` 1458 | codice; da provare con 2–3 telefoni |
| 7 | Video a maglia: collegamenti preparati uno alla volta (fino a 4 s ciascuno) | Media/Bassa | righe 1645–1667 | codice |
| 8 | Contatore dei messaggi non letti si ferma dopo 80 messaggi | Bassa | righe 737, 1856–1872 | codice |
| 9 | Chat per lettori di schermo: a ogni messaggio la lista si ricostruisce tutta (può essere riletta da capo) | Bassa | riga 742 (`aria-live` riga 336) | codice |
| 10 | Nomi dei pulsanti "doppi" per i lettori di schermo ("Accendi la telecamera Video", "Voce accesa Silenzia") | Bassa | barra righe 344–350, `.dk::after`, `.mute::after` | **provato** (Playwright, albero di accessibilità) |
| 11 | Barra in basso vuota (striscia scura) nella schermata "Corso finito" | Bassa | `updateRoom` 1127–1132 | codice |
| 12 | Licenza del modello 3D (Michelle/Mixamo) pubblicato come file grezzo in un repository pubblico | Media (legale) | `pagina/coach.json` | ricerca sulle condizioni Mixamo |
| 13 | Font Google caricato dai server Google (indirizzo IP inviato a Google) | Bassa (GDPR) | righe 5–7 | codice |

Nessun nuovo rischio "null" trovato in: barra dei comandi, chat a pannello, `MutationObserver` del contatore,
`coachVoice`, `videoState` (è anche dentro `safe()`), pulsante "Silenzia", `updateTwins`. Il limite di banda del video
(120 kbit/s) **funziona** in Chrome anche se impostato prima del collegamento (provato).

---

## 1. Architettura: com'è fatta oggi

```mermaid
flowchart LR
  T["Telefono<br/>pagina/index.html"] -->|dentro Claude| CS["Servizi Claude<br/>db · user · assets"]
  T -->|sito| FB["Firebase Spark<br/>Accesso Google + Firestore"]
  T -->|video diretto| P["Altri telefoni"]
  T -.->|se la rete blocca| TURN["Ponte TURN Metered<br/>(credito 30 $)"]
  TURN -.-> P
  T -.->|riserva| J["Jitsi (link)"]
  T --> C3["Coach 3D three.js<br/>+ voce del browser"]
```

Le scelte di fondo restano buone per questa fase: niente server da gestire, un solo codice per due posti,
tutto gratis. Le novità di oggi sono ben integrate:
- **Barra dei comandi in basso** (`#dock`: Video, Micro, Inizia, Chat, Esci): stile "app di videochiamata",
  pulsanti grandi 84×58 px (provato), facile da usare col pollice. Sul computer due colonne con la chat sempre aperta.
- **Pulsante "Silenzia"** dentro il riquadro della coach, come chiesto: si vede subito, la scelta resta salvata
  (`localStorage`).
- **Coach che parla** durante tutto l'esercizio: presenta l'esercizio, poi frasi ogni 5–9 secondi a seconda del
  tipo (fiato, cardio, forza, yoga, stretching), consigli tecnici, "Cambia lato", conto alla rovescia negli
  esercizi intensi. Tutto con la voce del browser: zero costi.
- **Ponte TURN Metered**: chi non riusciva a vedersi (reti aziendali, alcuni operatori) ora passa dal ponte.

Il punto debole architetturale è **uno**: la pagina "ascolta" troppo (vedi problema 1). È la prossima cosa da
cambiare nella struttura.

---

## 2. Dettaglio dei problemi

### 1. Letture del database: il piano gratuito finisce presto – ALTA
- **Dove:** `boot()` righe 1940–1966: ogni pagina aperta (anche solo nella lobby) apre **26 ascolti**
  (5 sale × documento sala, `members`, `chat`, `sig`, `live` + la propria foto). Il battito (`heartbeat`, ogni 30 s,
  riga 1883) aggiorna il proprio posto; Firestore fa pagare **1 lettura per ogni documento cambiato, a ogni pagina che
  lo ascolta**.
- **Calcolo (corso pieno: 10 persone, 5' attesa + 40' corso):** 10 persone × 90 battiti = 900 scritture, ciascuna letta
  da 10 pagine = **9.000 letture**; più segnali video (~900), chat (~300–2.000), aperture della pagina (~300).
  Totale **~10.000–12.000 letture per corso**. Quota gratuita: **50.000 letture al giorno** → **~4 corsi pieni al giorno**.
- **4 sale piene insieme (40 persone):** 40 × 2 battiti al minuto = 80 scritture/minuto × 40 pagine = 3.200 letture
  al minuto → quota finita in **~15 minuti**.
- **Peggiora col tempo:** i posti e i segnali "abbandonati" (problema 5) vengono riletti a ogni apertura della pagina.
- **Cosa vede l'utente:** a quota finita compare "Ho perso il collegamento con le sale, riprovo…" e nessuno può
  entrare né continuare fino alle 9 del mattino (azzeramento a mezzanotte ora del Pacifico).
- **Correzione consigliata (in ordine di guadagno):**
  1. **In sala ascoltare solo la propria sala** (`members`, `chat`, `sig`, `live`); **nella lobby** solo i documenti
     sala, `live` e `members` (niente `chat` e `sig`).
  2. `sig`: ascoltare solo i segnali dove compaio io (due ricerche `where("a","==",uid)` e `where("b","==",uid)`);
     `chat`: solo `where("cycle","==",mioCiclo)`.
  3. Battito ogni 60 s (con `STALE_MS` 150 s); durante il corso ogni 90–120 s.
  4. Quando gli utenti crescono: piano **Blaze** (a consumo) con avviso di spesa. Il costo è piccolo: qualche
     centesimo di dollaro ogni 100.000 letture (da verificare sul calcolatore Google Cloud); le quote gratuite restano.
  - Stima dopo 1–3: **~2.000–3.000 letture per corso pieno → 15–20 corsi al giorno gratis.**

### 2. Regole del database: chiunque può disturbare – ALTA (prima di aprire a sconosciuti)
Il sito è pubblico e basta un qualsiasi account Google. Con un po' di pratica (la console del browser) oggi un
utente malevolo può:

| Cosa può fare | Regola che lo permette | Effetto per gli altri |
|---|---|---|
| Cancellare i posti degli altri | `members` riga 41 `allow delete: if signedIn()` | vengono buttati fuori ("Sei uscito dalla sala…") |
| Riscrivere lo stato della sala (nuovo ciclo, fase `live` con fine lontanissima) | `rooms` righe 24–29 (controlla i tipi ma non i valori) | chi aspetta viene buttato fuori; la sala resta "In corso" e non si entra |
| Far partire il corso di un gruppo che aspetta, o cancellare un corso | `live` righe 47–50 | corso che parte o sparisce all'improvviso |
| Cancellare tutta la chat; scrivere con un nome finto | `chat` riga 74; `name` libero (righe 69–72) | messaggi spariti, impersonazione |
| Riempire `photos` (300 KB a foto) o `people` (campi liberi) | righe 88–97 | 1 GiB di spazio pieno in ~3.500 scritture → database bloccato per tutti |
| Esaurire apposta letture/scritture gratuite con uno script | nessun limite di frequenza | app ferma fino al mattino dopo |
| Leggere i segnali video di tutti (con gli **indirizzi IP**) e i nomi Google di tutti | `sig` riga 55, `accounts` riga 80 | dati personali esposti (vedi problema 4) |
| Usare le credenziali TURN per sé | pagina pubblica (problema 3) | credito Metered consumato |

**Correzioni consigliate:**
- `members`: `allow delete: if member == request.auth.uid || (member.matches('bot-.*') && isOwner()) ||
  resource.data.seen < request.time.toMillis() - 600000` (si possono pulire solo i posti vecchi di 10 minuti).
- `chat`: cancella solo il proprio messaggio, la proprietaria, o messaggi più vecchi di 2 ore (`resource.data.at`).
- `live`: `liveEndsAt - liveAt` uguale a 40 minuti (2.400.000 ms, con piccola tolleranza), `liveAt` vicino ad adesso;
  cancellazione solo se `liveEndsAt` è passato.
- `rooms`: `endsAt` non oltre 6 minuti nel futuro; `liveEndsAt` non oltre 41 minuti.
- `sig`: lettura solo per `a` o `b` (`allow read: if resource.data.a == request.auth.uid || resource.data.b == request.auth.uid`)
  → serve il punto 1.2 sopra (le ricerche filtrate), altrimenti l'ascolto viene rifiutato.
- `people`: solo il campo `photo` (stringa corta o null). `photos`: id uguale a un valore deciso (es. `<uid>-1`,
  `<uid>-2`) per avere al massimo 2 foto a persona.
- **Firebase App Check** (gratuito, con reCAPTCHA): il database accetta solo richieste dalla nostra pagina, non da
  script. Non blocca un esperto deciso, ma ferma i dispetti facili.
- Le regole vanno provate con l'emulatore Firebase (vedi §8) prima di pubblicarle.

### 3. Credenziali del ponte TURN pubbliche – MEDIA
- **Dove:** riga 1552 `TURN_USER`/`TURN_PASS`, nella pagina pubblica e nel repository pubblico su GitHub.
- **Scenario:** chiunque legga la pagina può usare il ponte Metered per il proprio traffico (es. un'altra app di video).
- **Effetto:** il credito omaggio (30 $) si consuma; finito il credito **il ponte smette di funzionare** e chi ha una
  rete "difficile" torna a non vedersi (resta Jitsi). **Nessun addebito extra** perché la ricarica automatica è spenta:
  tenetela spenta.
- **Correzione consigliata:** credenziali **a scadenza** create al momento, una per persona:
  1. un piccolo servizio gratuito (**Cloudflare Worker**, piano gratuito con 100.000 richieste al giorno) riceve dalla
     pagina il "biglietto" dell'accesso Firebase (ID token), lo controlla, chiede a Metered una credenziale con
     `expiryInSeconds` = 3 ore e `label` = utente (API Metered `POST /api/v1/turn/credential?secretKey=…`;
     la chiave segreta resta nel Worker, mai nella pagina) e la restituisce;
  2. la pagina chiede la credenziale quando si accende la telecamera;
  3. poi si **cancella la credenziale fissa** dal pannello Metered.
  Attenzione: Metered dice che una credenziale nuova può impiegare fino a ~2 minuti per funzionare ovunque → chiederla
  già all'ingresso in sala. (Fonte: documentazione Metered "Create TURN Credential" ed "Expiring TURN credentials".)
- **Alternativa da valutare insieme:** **Cloudflare TURN**: 1.000 GB al mese gratuiti, poi 0,05 $/GB (Metered: ~0,40 $/GB
  oltre i pacchetti). Anche qui le credenziali si creano con il Worker. Con lo stesso lavoro si ottiene un ponte molto
  più economico (prezzi da ricontrollare sulle pagine ufficiali: non le ho potute aprire da qui).
- **Piccolo miglioramento:** oggi ci sono 4 indirizzi TURN; ne bastano 2 (`turn:…:80` UDP e `turns:…:443` TCP):
  meno attese e meno "prenotazioni" del ponte.
- Nella **versione Claude** vale lo stesso discorso (stessa pagina).

### 4. Privacy e GDPR – ALTA prima del lancio
**Dati personali trattati oggi:**

| Dato | Dove | Chi lo vede | Quanto resta |
|---|---|---|---|
| Account Google (uid, email, nome, foto) | Firebase Authentication | solo la proprietaria (console) | finché non si cancella l'account |
| **Nome e cognome Google + foto** | `accounts/<uid>` | **tutti gli utenti con accesso**, anche di altre sale | per sempre |
| Nome scelto, orari di presenza, sala, telecamera accesa | `members` | tutti con accesso | per sempre se la pagina si chiude senza "Esci" (problema 5) |
| Foto profilo (volto) | `photos` | tutti con accesso (gli id sono nei posti) | finché non la si cambia |
| Messaggi della chat | `chat` | tutti con accesso | fino alla prossima apertura della sala |
| **Indirizzi IP** (nei segnali video) | `sig` | **tutti con accesso** | per sempre se non si spegne la telecamera |
| Video e voce | direttamente tra i telefoni o tramite Metered (Canada) | i presenti | non registrati (bene) |
| Nome e scelta voce | memoria del browser (`localStorage`) | solo il telefono | – (tecnico, nessun consenso necessario) |

**Cosa serve prima di aprire a sconosciuti:**
1. **Informativa privacy** e **condizioni d'uso** (pagina raggiungibile dalla lobby e accettazione al primo accesso):
   titolare, dati, scopi, base giuridica, fornitori (Google Firebase – USA, Metered – Canada, Jitsi/8x8 se si usa il
   link, Google Fonts), conservazione, diritti e contatto.
2. **Avviso sulla salute**: "consulta il medico prima di allenarti; ti alleni sotto la tua responsabilità" (in una
   palestra conta quanto la privacy).
3. **Età minima** (in Italia 14 anni per il consenso ai servizi online) dichiarata all'ingresso.
4. **Minimizzazione:** non salvare il nome Google in `accounts` (oggi non viene nemmeno usato: la pagina usa solo la
   foto); rendere `sig` leggibile solo dalle due persone; pulire posti e segnali vecchi.
5. **"Cancella i miei dati"**: un pulsante che cancella foto, `accounts`, `people` e posti; spiegare come chiedere la
   cancellazione dell'account.
6. **Moderazione**: un modo per segnalare/nascondere un utente nella chat e nel video.
7. Nella console Firebase accettare i termini di trattamento dati (Data Processing Terms).
8. **Font in casa**: scaricare "Outfit" (licenza libera OFL) e servirlo dal sito, così l'indirizzo IP non va a
   Google Fonts (un tribunale tedesco nel 2022 ha ritenuto questo invio non conforme).
Un testo legale davvero a norma conviene farlo rivedere da un esperto.

### 5. Posti e segnali abbandonati – MEDIA
- **Dove:** si cancella il proprio posto solo con "Esci" (`leave`, riga 1751) e i propri segnali solo spegnendo la
  telecamera (`vidStop`, riga 1595). Chi chiude la pagina o perde la batteria lascia `members/<uid>` e `sig/<ciclo>-a-b`
  per sempre (i segnali cambiano nome a ogni corso, quindi si accumulano).
- **Effetto:** più letture a ogni apertura della pagina (problema 1), indirizzi IP che restano (problema 4).
- **Correzione:** all'avvio ognuno cancella i propri segnali di corsi vecchi; chi apre una sala vuota cancella i posti
  con `seen` più vecchio di 10 minuti (regola del problema 2).

### 6. Microfono e voce della coach: eco – MEDIA (da provare dal vivo)
- **Dove:** accendendo la telecamera il microfono parte acceso (`vid.mic = true`, riga 1573); la voce della coach esce
  dall'altoparlante di ogni telefono (`say`, riga 1458).
- **Rischio:** il "cancellatore di eco" del browser toglie la voce degli altri partecipanti, ma la voce sintetica
  del browser spesso non è nel suo riferimento (soprattutto sul computer): ogni microfono può rimandare agli altri la
  voce della coach, sfasata. Con 10 persone: coro di coach, fiatone e rumori. Non l'ho potuto provare qui (servono
  telefoni veri).
- **Correzione consigliata:** durante il corso **microfono spento di default** (pulsante "Micro" per parlare), oppure
  spegnere il microfono mentre la coach parla (eventi `onstart`/`onend` della voce). Prova dal vivo con 2–3 telefoni.
- **Da verificare su iPhone:** che la voce parta senza un tocco dopo aver ricaricato la pagina durante il corso, e che
  continui a sentirsi forte con la telecamera accesa (su iPhone l'audio può passare all'altoparlante "da telefonata").
  Se serve: far dire alla coach una breve frase di benvenuto al tocco di "Entra" (sblocca la voce).
- Nota di stile: le frasi sono al femminile ("Bravissima", "sei fortissima") anche se tra i partecipanti ci saranno uomini
  e i coach di HIIT e Stretching hanno nomi maschili. Valutare frasi neutre ("Ottimo lavoro!", "Grande!").

### 7. Video a maglia: collegamenti uno alla volta – MEDIA/BASSA
- **Dove:** `rtcSync` righe 1645–1667: per ogni persona prepara il collegamento e aspetta la raccolta degli indirizzi
  (`waitIce`, fino a 4 s) **prima di passare alla successiva**.
- **Effetto:** in una sala da 10, con reti lente o UDP bloccato, l'ultima persona può comparire dopo ~30 s.
- **Correzione:** preparare tutti i collegamenti insieme (`Promise.all`) oppure inviare gli indirizzi man mano
  ("trickle ICE").

### 8. Contatore dei messaggi fermo dopo 80 messaggi – BASSA
- **Dove:** la chat mostra solo gli ultimi 80 (`slice(-80)`, riga 737); il contatore conta i messaggi visibili
  (`chatCount`, riga 1856). Con 80 messaggi già presenti il numero non cresce più → il pallino rosso non compare.
- **Correzione:** contare in base all'id/orario dell'ultimo messaggio letto, non al numero di elementi.

### 9–11. Accessibilità e dettagli della barra – BASSA
- **Lettori di schermo (provato):** i pulsanti vengono letti con due nomi ("Accendi la telecamera Video",
  "Apri la chat Chat", "Voce accesa Silenzia" + "premuto"). Correzione: un solo nome con `aria-label`, e per la voce
  nome fisso "Voce della coach" con `aria-pressed`.
- **Chat:** la lista è `aria-live` e viene ricostruita tutta a ogni messaggio → un lettore di schermo può rileggere
  tutto. Correzione: aggiungere solo il messaggio nuovo.
- **Misure (provato a 360 px):** pulsanti della barra 84×58 px (ottimo); "Silenzia" 88×32 px (va bene per la norma
  WCAG AA, che chiede 24 px, ma sotto i 44 px consigliati per le dita: portarlo a 40–44 px). Scritte della barra
  e dei riquadri video a ~10,5 px: piccole per chi ha più di 40 anni → 12 px.
- **Contrasti:** buoni (bianco su nero al 70–92%, rosso chiaro su scuro).
- **Barra vuota:** in "Corso finito" tutti i pulsanti sono nascosti ma la barra scura resta (righe 1127–1132):
  nasconderla (`#dock.hidden = !joined`).
- `:has()` nel CSS (riga 170) non funziona su browser vecchi (Safari < 15.4): lì compare "Video" anche quando non
  serve; premendolo non succede nulla. Trascurabile.

### 12. Licenza del modello 3D – MEDIA (legale)
`pagina/coach.json` è il personaggio **Michelle** di Mixamo (Adobe), pubblicato **come file a sé** in un repository
pubblico (obbligatorio per GitHub Pages gratuito). Mixamo permette di usare personaggi e animazioni **dentro** un'app,
anche commerciale, ma **non** di ridistribuire i file grezzi (fonte: FAQ Mixamo citata dallo staff Adobe nel forum
ufficiale; il testo ufficiale andrebbe riletto). Rischio: richiesta di rimozione.
**Consiglio:** (a) convertire in `.glb` compresso e "impacchettato" con le animazioni dell'app (riduce anche il peso,
vedi §4 prestazioni) e togliere il file grezzo dalla storia del repository; oppure (b) passare a un modello con
licenza libera chiara (es. CC0) – da decidere nel workshop del coach.
Le altre licenze sono a posto: three.js (MIT, intestazione presente in `coach3d.js`), Firebase SDK (Apache 2.0),
font Outfit (OFL).

---

## 3. Costi e limiti

### Firestore (piano Spark gratuito)
Quote: 50.000 letture, 20.000 scritture, 20.000 cancellazioni al giorno, 1 GiB di dati (fonte: documentazione
Firestore "Quotas and limits"). Azzeramento alle 9 del mattino in Italia.

| Situazione | Scritture | Letture |
|---|---|---|
| 1 persona: apertura della pagina | – | ~30 + tutti i posti/segnali vecchi |
| 1 corso pieno (10 persone, 45 min) | ~1.100 | **~10.000–12.000** |
| 4 sale piene insieme (40 persone) | ~4.400 | **~150.000** (quota finita in ~15 min) |
| Dopo le correzioni del problema 1 | ~600 per corso | ~2.000–3.000 per corso |

Con il piano Blaze si pagano solo le letture oltre la quota gratuita: per questa app sono centesimi al giorno
(da verificare sul calcolatore Google; impostare un **avviso di budget**, che però avvisa e non blocca).

### Ponte TURN Metered (credito 30 $, ricarica spenta)
Il ponte si usa **solo** per le coppie che non riescono a collegarsi direttamente (di solito 10–20%; di più con
operatori mobili che usano reti "condivise"). Il traffico conta **in entrata e in uscita**.

| Calcolo | Valore |
|---|---|
| Un video 240p (≤120 kbit/s) + audio (~30–40 kbit/s) + imballaggio | ~180 kbit/s ≈ **1,35 MB al minuto** per direzione |
| Passando dal ponte (entra + esce) | ~2,7 MB/min per direzione → **~5,4 MB al minuto per coppia** (fino al doppio se tutte e due le persone usano il ponte) |
| Corso da 40 min, una coppia sul ponte | **~220 MB** |
| Sala da 10 con le telecamere accese: 45 coppie; 15% sul ponte (~7 coppie) | **~1,5 GB per corso** |
| Caso peggiore: tutte le 45 coppie sul ponte | **~10 GB per corso** |
| Personal trainer (5 persone, 10 coppie), 15% sul ponte | ~0,35 GB per lezione |

Al prezzo indicativo di ~0,40 $/GB (prezzo "oltre il pacchetto" di Metered; **da controllare nel pannello Metered**,
non ho potuto aprire la pagina prezzi), 30 $ ≈ 75 GB ≈ **circa 50 corsi pieni normali, oppure 7–8 nel caso peggiore**,
**più** quello che consuma chi copia le credenziali. Guardare ogni settimana la voce "Usage" del pannello Metered.
Con Cloudflare TURN (1.000 GB/mese gratis) lo stesso uso costerebbe 0 €.

### Peso sul telefono
`index.html` 125 KB (38 KB compresso), `coach3d.js` 655 KB (166 KB compresso), `coach.json` **4,3 MB (2,3 MB compresso)**.
Primo ingresso in sala con rete mobile: ~2,5 MB da scaricare.

---

## 4. Prestazioni sul telefono
- **Video a maglia fino a 10 persone:** ogni telefono codifica il proprio video **9 volte** (un codificatore per ogni
  collegamento) e ne decodifica 9: ~1,4 Mbit/s in uscita e in entrata. Più il coach 3D a 30 immagini al secondo.
  Sui telefoni medi va, sui vecchi scalda e consuma batteria (stima: 15–25% di batteria in 45 minuti su un telefono
  medio; va misurato). **Consiglio:** oltre 5–6 telecamere mostrare il video solo di 4 persone (le altre con la foto)
  o abbassare a 8 fps; oltre i 10 serve un server video (SFU, es. LiveKit o Cloudflare Realtime) con costi.
- **Coach 3D:** impostazioni già prudenti (`powerPreference: "low-power"`, nitidezza massima ×2, 30 fps, si ferma se la
  pagina è nascosta). Si può scendere a 20 fps quando la batteria è bassa.
- **Voce:** nessun costo di rete o batteria rilevante.

## 5. Manutenibilità: conviene dividere il file?
`index.html` ha 1.983 righe: CSS (~230 righe), adattatore Firebase (~160), corsi e frasi della coach (~400 di dati),
coach disegnato (~180), video (~150), logica delle sale (~600). Per chi non programma e lavora con Claude, un file
unico è comodo; ma ogni modifica rischia di toccare parti lontane, e i corsi sono **dati** che la proprietaria vorrà
cambiare spesso.
**Consiglio: dividere poco e bene, senza strumenti di compilazione:**
1. `pagina/corsi.js` – corsi, esercizi, frasi e consigli della coach (`X`, `COURSES`, `KIND`, `LINES`, `TIPS`): si
   cambiano senza toccare il resto.
2. `pagina/stile.css` – lo stile.
3. `pagina/video.js` – videochiamata e TURN (la parte più delicata).
Il resto resta in `index.html`. L'artefatto Claude accetta più file (come già succede per `coach3d.js`). Da fare
**dopo** sicurezza e letture, insieme a un giro di prove di Elisa.

## 6. Qualità delle prove: cosa manca
Le 64 prove coprono bene lobby, sale, partenza, sale gemelle, dati cattivi, foto, video tra 2 persone. Mancano:
1. **Prove delle regole del database** con l'emulatore Firebase (cosa può e non può fare un utente malevolo):
   la mancanza più importante.
2. **Conteggio delle letture**: una prova che conta quante notifiche arrivano al database finto durante un corso
   (così il problema 1 non torna).
3. Nuove parti: barra in basso (pulsanti giusti in ogni fase), chat a pannello e contatore, "Silenzia" nel riquadro,
   frasi della coach a tempo (`coachVoice`: nessuna frase sopra "Cambia lato", conto alla rovescia), scritte sui video
   (`videoState`), nome di 24 caratteri a 360 px.
4. Video con **3 o più** persone e con collegamento che fallisce (scritta "La rete blocca il video").
5. Accessibilità automatica (es. axe-core) su lobby e sala.
6. **Prove su telefoni veri** (iPhone Safari e Android Chrome): voce con telecamera accesa, eco, batteria, rete mobile.
Le prove si fanno solo quando la proprietaria lo chiede.

---

## 7. Cosa fare, in ordine

**Subito (prima di invitare persone che non conosci):**
1. **Ridurre le letture** (problema 1, punti 1–3). ~1 giorno di lavoro + prove.
2. **Regole più strette + App Check** (problema 2), insieme al filtro su `sig` e alla pulizia dei dati vecchi (problema 5).
3. **Privacy minima** (problema 4): informativa, avviso medico, età, niente nome Google in `accounts`.
4. Tenere **spenta la ricarica automatica** di Metered e guardare l'uso ogni settimana.

**Presto (prossime 2–3 settimane):**
5. **Credenziali TURN a scadenza** con un Cloudflare Worker (problema 3); valutare il passaggio a Cloudflare TURN.
6. **Microfono spento di default durante il corso** + prova dal vivo dell'eco e della voce su iPhone (problema 6).
7. Collegamenti video in parallelo (problema 7); piccoli ritocchi di accessibilità e contatore (8–11).
8. Prove: regole con emulatore, conteggio letture, parti nuove (§6).

**Più avanti:**
9. Modello 3D: licenza e peso (problema 12, workshop del coach).
10. Dividere il file in 3–4 parti (§5); font servito dal sito.
11. Oltre 10 persone o tante sale piene: piano Blaze con avviso di budget; server video (SFU) se servono sale più grandi.

Le decisioni nuove e proposte sono in [decisioni.md](decisioni.md) (ADR-13…ADR-17); le priorità in [roadmap.md](roadmap.md).

## Fonti
- Firestore, quote e fatturazione: https://firebase.google.com/docs/firestore/quotas · https://firebase.google.com/docs/firestore/pricing
- Metered, credenziali a scadenza: https://metered.ca/docs/turn-rest-api/post-create-credential · https://www.metered.ca/docs/turnserver-guides/expiring-turn-credentials
- Metered, prezzi (pagina non apribile da qui; dati da ricerca): https://metered.ca/pricing
- Cloudflare TURN, prezzi e domande: https://developers.cloudflare.com/realtime/turn/faq/
- Mixamo, licenza (forum ufficiale Adobe): https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775
