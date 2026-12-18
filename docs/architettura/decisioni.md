# Palestra Live – Registro delle decisioni (ADR)

Redatto da: l'architetto · Ultimo aggiornamento: 18/12/2026

ADR = "Architecture Decision Record", cioè una scheda per ogni decisione importante: perché l'abbiamo presa
e cosa comporta. Le decisioni 1–10 erano già state prese prima di questo registro: sono scritte qui il 17/12/2026.
Stati: **Accettata** · **Da rivedere** · **Sostituita da ADR-xx**.

---

## ADR-01 – Un solo codice per due posti, con un adattatore
- Data: 17/12/2026 (registrata) · Stato: Accettata · Requisiti: BR-11
- Contesto: si vuole provare l'app nell'artefatto Claude e aprirla a tutti con un sito gratuito.
- Decisione: un solo file `pagina/index.html`. Il codice usa sempre l'interfaccia dei servizi Claude (`db`, `user`, `assets`);
  se `window.claude` manca, il primo script (`window.PL_STANDALONE`) la imita usando Firebase.
- Motivi: ogni modifica si fa una volta sola; meno errori di copie diverse.
- Alternative scartate: due codici separati (doppia fatica); solo sito (si perde la comodità di Claude).
- Conseguenze: l'adattatore deve imitare bene i servizi Claude; ogni modifica va portata nell'artefatto e su GitHub.

## ADR-02 – Firebase Spark senza Storage; foto come data URL in Firestore
- Data: 17/12/2026 (registrata) · Stato: Accettata (da rivedere se le foto crescono) · Requisiti: BR-08, BR-11
- Contesto: il sito ha bisogno di database, accesso e foto, a costo zero.
- Decisione: Firestore + accesso Google sul piano Spark; le foto (max ~200 KB) salvate come testo "data URL"
  nella collezione `photos`, senza Cloud Storage.
- Motivi: gratis, niente carta di credito, un solo servizio da configurare.
- Alternative scartate: Cloud Storage (sui progetti nuovi richiede il piano a consumo Blaze); un server nostro.
- Conseguenze: foto piccole; ogni foto letta consuma traffico in uscita (10 GiB/mese gratuiti); documento max 1 MiB.

## ADR-03 – Pubblicazione su GitHub Pages con Actions, repo pubblico
- Data: 17/12/2026 (registrata) · Stato: Accettata
- Decisione: `.github/workflows/sito.yml` pubblica la cartella `pagina/` a ogni modifica su `main`.
- Motivi: gratis, automatico, nessun server.
- Alternative scartate: Firebase Hosting (altro strumento da imparare), Netlify/Vercel (altro account).
- Conseguenze: tutto il codice e i file in `pagina/` sono **pubblici**: niente segreti nel codice; attenzione alle
  licenze dei modelli 3D (alcune vietano di ridistribuire i file "grezzi", vedi workshop del 18/12).

## ADR-04 – Coach 3D con three.js, modello glTF in JSON, ripiego SVG
- Data: 17/12/2026 (registrata) · Stato: Da rivedere (workshop 18/12/2026) · Requisiti: BR-07
- Decisione: `coach3d.js` (three.js compilato) + `coach.json` (modello glTF con scheletro); pose degli esercizi
  generate dal codice; se il 3D non parte resta il coach disegnato in SVG.
- Motivi: nessun video da registrare, funziona in tutti e due i posti, un solo personaggio per tutti gli esercizi.
- Alternative scartate: video registrati (pesanti, servono riprese); solo SVG (troppo semplice).
- Conseguenze: movimenti poco realistici (la proprietaria li trova "non ben definiti"); 4,3 MB da scaricare.

## ADR-05 – Corsi da 40 minuti definiti nel codice
- Data: 17/12/2026 (registrata) · Stato: Accettata · Requisiti: BR-05, BR-06
- Decisione: la tabella `COURSES` nel codice (blocchi, esercizi, secondi, ripetizioni). Tutti calcolano
  l'esercizio attuale dal tempo trascorso da `liveAt`.
- Motivi: nessun dato da sincronizzare durante il corso; zero letture extra.
- Alternative scartate: corsi nel database (più flessibili, ma servono pagine di gestione).
- Conseguenze: per cambiare un corso serve modificare il codice.

## ADR-06 – Sala sempre libera con `rooms/<sala>/live/<ciclo>`
- Data: 17/12/2026 (registrata) · Stato: Accettata · Requisiti: BR-16, BR-04, BR-15
- Decisione: alla partenza il corso si "sposta" in `live/<ciclo>` e il documento della sala torna subito `idle` con un nuovo ciclo.
  I corsi finiti si cancellano alla prossima nuova attesa.
- Motivi: chi arriva tardi non aspetta 40 minuti; ogni gruppo ha chat e video propri (per `cycle`).
- Alternative scartate: più sale per tipo (es. `hiit-2`): più complicato nella lobby e nelle regole.
- Conseguenze: la partenza la scrive un browser qualsiasi (nessun arbitro); se le regole non sono aggiornate
  il codice ripiega sul vecchio comportamento (corso nella stessa sala).

## ADR-07 – Videochiamata WebRTC a maglia, segnali in Firestore, solo STUN Google, Jitsi di riserva
- Data: 17/12/2026 (registrata) · Stato: Accettata (da rivedere oltre i test reali) · Requisiti: BR-10
- Decisione: ognuno si collega direttamente con ognuno (maglia); offerta/risposta in `rooms/<sala>/sig`;
  video piccolo (240×240, 12 fps, 120 kbit/s); STUN di Google; link Jitsi sempre disponibile.
- Motivi: gratis, video dentro la pagina nei quadrati dei posti, nessun server video.
- Alternative scartate: server video SFU (costo, complessità); solo Jitsi (si esce dalla pagina).
- Conseguenze: senza TURN alcune reti non si collegano; con 10 persone ogni telefono invia 9 video.

## ADR-08 – Voce del coach con la sintesi vocale del browser
- Data: 17/12/2026 (registrata) · Stato: Accettata · Requisiti: BR-07
- Decisione: `speechSynthesis` con voce italiana; parla a inizio esercizio e "Cambia lato" a metà.
- Motivi: gratis, nessun file audio, funziona offline.
- Alternative scartate: voci registrate o generate (file da preparare e scaricare).
- Conseguenze: la voce cambia da telefono a telefono; su alcuni browser serve un tocco prima che possa parlare.

## ADR-09 – Agenti di supporto (Elisa, Giovanna, architetto) e prove solo su richiesta
- Data: 17/12/2026 (registrata) · Stato: Accettata
- Decisione: Elisa (tester, Playwright con servizi finti), Giovanna (requisiti e tracciabilità), architetto
  (architettura e strategie). Si usano e le prove si eseguono solo quando lo chiede la proprietaria.
- Motivi: risparmiare token; dopo una modifica basta il controllo veloce della sintassi.
- Conseguenze: tra una prova e l'altra possono restare difetti non visti; le prove non toccano Firebase vero né il video vero.

## ADR-10 – Proprietaria riconosciuta con `config/owner`
- Data: 17/12/2026 (registrata) · Stato: Accettata · Requisiti: BR-13
- Decisione: sul sito la proprietaria è l'uid scritto a mano in `config/owner` (nessuno può scriverlo dall'app).
- Conseguenze: il documento va creato a mano nella console Firebase, altrimenti gli strumenti di prova non compaiono sul sito.

## ADR-12 – I dati del database non sono affidabili: lettura difensiva ed errori isolati
- Data: 18/12/2026 · Stato: Proposta · Fonte: `revisione-robustezza-2026-12-18.md`
- Contesto: un corso chiamato `constructor`, un nome numerico o un `seen` nel futuro (permessi dalle regole o dal
  database dell'artefatto senza regole proprie) bloccano la pagina; un errore in `tick()` ferma tutte le sale.
- Decisione: (1) `tick()` e ogni ascolto del database protetti con `try/catch` (una scheda rotta non ferma le altre);
  (2) i dati letti passano da funzioni di pulizia (`cleanRoom`, `cleanMember`, `cleanLive`, `cleanChat`) e le mappe
  usano `Object.create(null)`; (3) regole Firestore con tipi e valori ammessi; (4) avviso amichevole per gli errori
  non previsti; (5) ascolti che ripartono da soli dopo un errore.
- Alternative scartate: correggere solo i singoli punti trovati (i prossimi dati strani bloccherebbero di nuovo tutto).
- Conseguenze: poche decine di righe in più; servono prove "dati cattivi" (Elisa) quando la proprietaria le chiede.

---
Prossime decisioni attese: ADR-11 coach realistico (workshop 18/12/2026).
