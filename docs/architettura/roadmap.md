# Palestra Live – Roadmap

Redatto da: l'architetto · Data: 17/12/2026 · Versione 0.2 (18/12/2026 sera: priorità aggiornate dopo la revisione completa)
Ordine = priorità. Ogni fase: obiettivo, lavoro, rischi, costi. "BR" = requisiti di Giovanna.

## Priorità aggiornate (18/12/2026 sera) – dalla [revisione completa](revisione-completa-2026-12-18.md)
Fatto il 18/12: correzioni di robustezza (ADR-12), sale gemelle, ponte TURN Metered (ADR-13), barra dei comandi
(ADR-14), coach che parla e motiva (ADR-15), nomi fino a 24 caratteri.

| Quando | Cosa | Fase sotto | Costo |
|---|---|---|---|
| **Subito** (prima di invitare sconosciuti) | Ridurre le letture: ascoltare solo la propria sala, `sig`/`chat` filtrati, battito più lento | Fase 3 | 0 € |
| **Subito** | Regole "anti-dispetto" + App Check + pulizia posti/segnali abbandonati | Fase 2 | 0 € |
| **Subito** | Privacy minima: informativa, avviso medico, età minima, niente nome Google in `accounts`, `sig` privati | Fase 2 | 0 € (+ revisione legale) |
| **Subito** | Ricarica automatica Metered spenta; controllo settimanale dell'uso | Fase 4 | 0 € |
| Presto | Credenziali TURN a scadenza (Cloudflare Worker, ADR-16); valutare Cloudflare TURN | Fase 4 | 0 € |
| Presto | Microfono spento di default nel corso; prova dal vivo di eco e voce su iPhone/Android | Fase 4 | 0 € |
| Presto | Collegamenti video in parallelo; ritocchi accessibilità; prove nuove (regole con emulatore, conteggio letture) | Fasi 4–5 | 0 € |
| Più avanti | Coach realistico + licenza e peso del modello (workshop) | Fase 1 | 0 € |
| Più avanti | Dividere `index.html` in 3–4 file (corsi, stile, video); font servito dal sito | nuova Fase 7 | 0 € |
| Più avanti | PWA; Blaze con avviso di budget quando si cresce; SFU per sale grandi | Fasi 6, 3, 4 | centesimi / da valutare |

---

## Fase 1 – Coach realistico con Mixamo (proposta: dopo sicurezza e letture) — BR-07, BR-18
- **Obiettivo**: movimenti veri (registrati da persone, "motion capture") e corpo realistico con muscoli visibili.
- **Lavoro**: decidere nel workshop ([workshop-2026-12-18-coach-realistico.md](workshop-2026-12-18-coach-realistico.md));
  la proprietaria scarica da Mixamo personaggio + animazioni; noi convertiamo in un unico file `.glb` compresso
  e colleghiamo ogni esercizio alla sua animazione; dove manca l'animazione resta la posa attuale.
- **Rischi**: Mixamo ha molti movimenti fitness ma pochi di yoga/pilates; licenza (non ridistribuire i file grezzi,
  il repo è pubblico); peso del file sul telefono.
- **Costi**: 0 € (serve solo un account Adobe gratuito).

## Fase 2 – Sicurezza delle regole e privacy, prima di aprire a sconosciuti — BR-12, BR-17
- **Obiettivo**: nessuno può rovinare le sale degli altri; informativa privacy conforme al GDPR.
- **Lavoro**:
  1. Regole: oggi `members`, `live` e `chat` hanno `allow delete: if signedIn()` → chiunque autenticato cancella
     posti, corsi e messaggi altrui. Cambiare in: cancella solo il proprio (o la proprietaria); per la pulizia
     dei dati vecchi permettere la cancellazione solo se il dato è scaduto (es. `seen` più vecchio di 90 s,
     `liveEndsAt` passato, chat di un ciclo finito). Limitare `rooms/<sala>` (es. `endsAt` non oltre 5 min nel futuro)
     e `live` (`liveEndsAt - liveAt` = durata del corso). Controllare i campi di `people`.
  2. Privacy (BR-17): pagina "Privacy" (chi tratta i dati, quali: nome, foto, messaggi, account Google, video che
     passa direttamente tra i partecipanti; servizi esterni: Google Firebase, Google STUN, Jitsi; durata; come chiedere
     la cancellazione), accettazione al primo accesso, pulsante "cancella i miei dati" (foto, accounts, people).
     Le immagini delle persone e il video sono dati personali: niente registrazioni.
  3. Controllare che `config/owner` esista sul sito (altrimenti gli strumenti di prova non compaiono): si crea a mano in
     Firebase → Firestore → collezione `config`, documento `owner`, campo `uid` (stringa) = il proprio uid
     (si legge in Authentication → Utenti).
- **Rischi**: regole troppo strette bloccano la pulizia automatica → provarle con Elisa (su richiesta) o con l'emulatore Firebase.
- **Costi**: 0 €. Per un testo privacy davvero a norma conviene una revisione di un esperto (costo variabile).

## Fase 3 – Restare nel piano gratuito Firebase (letture) — BR-11
**Quote gratuite attuali di Firestore** (Standard edition, verificate il 17/12/2026 tramite ricerca sulla pagina
ufficiale "Usage and limits", https://firebase.google.com/docs/firestore/quotas — la pagina non era apribile
direttamente da questa sessione): 1 GiB di dati, **50.000 letture/giorno**, **20.000 scritture/giorno**,
20.000 cancellazioni/giorno, 10 GiB/mese di traffico in uscita; si azzerano verso mezzanotte ora del Pacifico
(le 9 del mattino in Italia). Superata una quota, sul piano Spark quell'operazione si blocca fino all'azzeramento.

**Stima dell'uso attuale** (dal codice: ogni pagina aperta ascolta, per tutte e 5 le sale, sala + `members` + `chat`
+ `sig` + `live`; ogni modifica di un documento costa 1 lettura **a ogni pagina aperta**; battito ogni 30 s):

| Situazione | Scritture | Letture |
|---|---|---|
| 1 corso pieno (10 persone, 5' attesa + 40' corso), nessun altro collegato | ~1.000 (900 battiti, ~90 segnali video, chat) | **~10.500** (battiti 900 × 10 pagine = 9.000; segnali ~900; chat ~300; apertura ~300; foto ~90) |
| 4 sale piene insieme (40 persone) | ~4.000 | **~150.000** (ogni battito arriva a 40 pagine) → quota esaurita in ~15 minuti |
| Una persona che guarda la lobby durante 1 corso pieno | – | +~1.000 per ogni spettatore |

Conclusione: oggi bastano **circa 4 corsi pieni al giorno** (letture), poi l'app si ferma fino al mattino dopo.
- **Lavoro** (in ordine di guadagno):
  1. In sala ascoltare solo la **propria** sala; nella lobby solo i 4 documenti sala e `live` (non `members`, `chat`, `sig`):
     le letture diventano proporzionali alla sala, non a tutti i collegati.
  2. Battito ogni 60–90 s (con `STALE_MS` adeguato) e solo durante l'attesa; durante il corso basta molto meno.
  3. `sig`: ascoltare solo i documenti dove compaio io (due ricerche `a == io`, `b == io`).
  4. In alternativa per presenza e segnali: Firebase **Realtime Database** (si paga a traffico, non a lettura;
     sul piano gratuito: 100 connessioni simultanee, 1 GB, 10 GB/mese – fonte: https://firebase.google.com/pricing).
  5. Se si cresce: piano Blaze a consumo con un limite di spesa/avviso sul budget (prezzo per 100.000 letture: pochi
     centesimi di dollaro, da verificare sul calcolatore Google Cloud).
- **Stima dopo i punti 1–3**: ~2.000–3.000 letture per corso pieno → ~15–20 corsi/giorno gratis.
- **Rischi**: modifiche alla parte più delicata (presenza e partenza) → serve un giro di prove di Elisa.
- **Costi**: 0 €.

## Fase 4 – Affidabilità del video — BR-10
- **Obiettivo**: tutti si vedono, anche dietro reti restrittive.
- **Stato 18/12**: TURN Metered attivo (ADR-13) con credenziali fisse e pubbliche; credito 30 $, ricarica spenta.
  Consumo: ~5,4 MB al minuto per coppia sul ponte (~220 MB a corso); 30 $ ≈ 50 corsi pieni normali.
- **Lavoro**: proteggere le credenziali (ADR-16). Opzione consigliata: Cloudflare Realtime TURN,
  1.000 GB/mese gratuiti poi 0,05 $/GB (fonte: https://developers.cloudflare.com/realtime/turn/faq/ e pagina prezzi Cloudflare;
  le pagine non sono del tutto concordi, ricontrollare prima). Le credenziali TURN vanno create "al momento" da un piccolo
  servizio (es. Cloudflare Worker gratuito), non scritte nella pagina pubblica.
  Limiti della maglia: con 10 persone ogni telefono manda 9 video (~1,1 Mbit/s in uscita) → offrire "solo audio" o
  "vedo solo il coach e 3 persone"; oltre 10 persone serve un server video (SFU, es. Jitsi o Cloudflare Realtime), con costi.
- **Rischi**: un secondo servizio da gestire.
- **Costi**: 0 € prevedibili per l'uso attuale.

## Fase 5 – Prestazioni sul telefono — BR-14
- **Obiettivo**: la sala si apre in pochi secondi anche con rete mobile.
- **Lavoro**: modello in `.glb` binario compresso (meshopt/Draco) e texture ridotte (1024 px, WebP/KTX2): da ~4,3 MB a ~1–1,5 MB
  (stima); `coach3d.js` solo con le parti di three.js usate; caricare il coach mentre si è in attesa; abbassare la qualità
  del 3D se il telefono è lento o la batteria è bassa.
- **Costi**: 0 €.

## Fase 6 – App installabile (PWA)
- **Obiettivo**: icona sul telefono, apertura a schermo intero, file del coach già in memoria.
- **Lavoro**: `manifest.webmanifest`, icone, piccolo "service worker" che conserva pagina e coach; avviso "Aggiungi alla schermata Home".
  Solo sul sito (nell'artefatto Claude non serve). I negozi app (Play Store/App Store) si valutano dopo: costi
  (Apple 99 $/anno) e revisione.
- **Costi**: 0 €.

## Fase 7 – Codice più facile da mantenere
- **Obiettivo**: cambiare corsi e frasi della coach senza toccare il resto.
- **Lavoro**: `pagina/corsi.js` (corsi, esercizi, frasi), `pagina/stile.css`, `pagina/video.js`; nessuno strumento di
  compilazione; l'artefatto Claude pubblica più file. Giro di prove di Elisa.
- **Costi**: 0 €.

## Più avanti
- Coach che somiglia alla proprietaria (BR-18), corsi modificabili senza toccare il codice, statistiche d'uso, prove delle regole con l'emulatore.
