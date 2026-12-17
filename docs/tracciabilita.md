# Palestra Live – Tracciabilità AC → prove

Redatto da: Giovanna (project manager) · Data: 17/12/2026
Prove: tester/run-tests.js (T01–T29), eseguite da Elisa sulla pagina di allora: **27 superate su 29**.
Le prove usano servizi Claude finti: non provano Firebase, il telefono vero né la chiamata Jitsi vera.

Legenda copertura: **Piena** = la prova controlla ciò che l'AC chiede · **Parziale** = ne controlla solo una parte · **—** = nessuna prova.
Legenda esito: ✅ superata · ❌ fallita · 🔧 fallita, corretto dopo, da riprovare · ⏳ non provata.

| AC | Prove | Copertura | Esito | Note |
|---|---|---|---|---|
| AC-01.1 | T01 | Parziale | ✅ | conta 4 sale; non controlla coach e descrizioni |
| AC-01.2 | T04, T16, T21 | Parziale | ✅ | "x di 10", "Piena", "Libera"; non "In attesa"/"In corso" in lobby |
| AC-01.3 | T04, T06 | Parziale | ✅ | entra ed esce; coach in sala visto da T27/T28 |
| AC-02.1 | T03 | Piena | ✅ | |
| AC-02.2 | T02 | Parziale | ✅ | taglia a 14 solo il campo nome; non controlla cosa vedono gli altri |
| AC-02.3 | — | — | ⏳ | nome che resta dopo il ricaricamento |
| AC-02.4 | T20 | Piena | ✅ | |
| AC-03.1 | T16 | Parziale | ✅ | pulsante Entra disattivato; non il messaggio "La sala è piena." ⚠ con BR-16 la sala si libera subito: rivedere T16 |
| AC-03.2 | T05 | Parziale | ✅ | conteggio e foto; non i nomi |
| AC-03.3 | T06 | Piena | ✅ | |
| AC-03.4 | — | — | ⏳ | chi è inattivo (90 s) viene tolto |
| AC-03.5 | T19 | Piena | ✅ | |
| AC-04.1 | T04, T24 | Piena | ✅ | |
| AC-04.2 | T15 | Piena | ✅ | |
| AC-04.3 | T18 | Piena | ✅ | provato con il timer veloce (stessa logica) |
| AC-04.4 | — | — | ⏳ | tutti escono durante l'attesa |
| AC-04.5 | T05 | Piena | ✅ | |
| AC-04.6 | — | — | ⏳ | AC modificato per BR-16 |
| AC-04.7 | T24 | Piena | ✅ | |
| AC-05.1 | T25, T29 | Piena | ✅ / 🔧 | T25 durata 2400 s ok; T29 mostrava 41 min (Pilates, Stretching), corretto con "½" |
| AC-05.2 | T25 | Piena | ✅ | |
| AC-05.3 | T25 | Piena | ✅ | |
| AC-05.4 | T26 | Parziale | ✅ | nomi dei blocchi; non "giro x di y" |
| AC-05.5 | T21 | Piena | ✅ | |
| AC-06.1 | T26 | Parziale | ✅ | blocco ed esercizio; non la spiegazione |
| AC-06.2 | T26 | Piena | ✅ | |
| AC-06.3 | T26 | Piena | ✅ | |
| AC-06.4 | — | — | ⏳ | T19 prova il ricaricamento solo in attesa, non durante il corso |
| AC-07.1 | T27 | Parziale | ✅ | c'è il coach 3D; non controlla il movimento per esercizio |
| AC-07.2 | — | — | ⏳ | cambio lato a metà |
| AC-07.3 | T28 | Parziale | ✅ | caso file 3D mancante; non il caso senza WebGL |
| AC-07.4 | — | — | ⏳ | saluto in attesa |
| AC-08.1 | T02 | Piena | ✅ | |
| AC-08.2 | T07 | Piena | ✅ | |
| AC-08.3 | T12 | Piena | ✅ | fotocamera finta |
| AC-08.4 | T11 | Piena | ✅ | |
| AC-08.5 | T07 | Piena | ✅ | |
| AC-08.6 | T08, T09 | Parziale | ✅ | non controlla che resti la foto di prima |
| AC-08.7 | T12, T13 | Piena | ✅ | |
| AC-08.8 | T10 | Piena | ✅ | |
| AC-09.1 … AC-09.6 | — | — | ⏳ | nessuna prova sulla chat |
| AC-10.1 | T15 | Parziale | ✅ | solo durante il corso; non in attesa, non "fuori sala = nascosto" |
| AC-10.2 | T15, T17 | Parziale | ✅ | formato del link; non che due persone abbiano lo stesso link |
| AC-10.3 | T17 | Parziale | ✅ | sale diverse; non due corsi della stessa sala |
| AC-10.4 | T15 | Piena | ✅ | |
| AC-11.1 | T01–T29 | Parziale | ✅ | servizi Claude finti |
| AC-11.2 | — | — | ⏳ | sito con Firebase: prova a mano |
| AC-11.3 | — | — | — | controllo sul codice, non serve una prova |
| AC-11.4 | T23 | Piena | ✅ | |
| AC-12.1 … AC-12.5 | — | — | ⏳ | regole del database: serve l'emulatore Firebase o prova a mano |
| AC-13.1 | T14 | Piena | ✅ | |
| AC-13.2 | T18 | Piena | ✅ | |
| AC-13.3 | T15, T16 | Parziale | ✅ | |
| AC-13.4 | — | — | ⏳ | blocco ospiti finti per chi non è proprietaria (regole) |
| AC-14.1 | T22 | Piena | 🔧 | sala usciva di 55 px per la casella della chat; corretto |
| AC-15.1 … AC-15.4 | — | — | ⏳ | "Inizia ora" fatto dopo le prove |
| AC-16.1 … AC-16.5 | — | — | ⏳ | sala libera subito, fatto dopo le prove |
| AC-17.x, AC-18.x | — | — | — | da fare |

## Riepilogo
- AC in tutto: 78. Esclusi i "Da fare" (BR-17, BR-18: 5 AC) e AC-11.3 (controllo sul codice) → **72 AC da provare**.
- **Coperti da prove superate: 42** (26 piena, 16 parziale).
- **Corretti, da riprovare: 2** (AC-14.1 con T22; AC-05.1 con T29). Totale: 42 + 29 + AC-14.1 = 72.
- **Scoperti: 29**, di cui 9 per le novità BR-15/BR-16, 6 chat, 5 regole del database.
  Nota: AC-05.1 è contato tra i superati (T25) e anche tra i "da riprovare" (T29).

## Prove da rivedere (possibili effetti di BR-16)
- T16: dopo il riempimento la sala ora si libera subito, quindi "Entra" può tornare attivo.
- T25 e T26 leggono `rooms/<sala>` con fase "live": ora il corso partito sta in `rooms/<sala>/live/<corso>`.
- T29 legge i minuti con parseInt: con "½" ("2½") va letto anche il mezzo minuto.
