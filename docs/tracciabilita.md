# Palestra Live – Tracciabilità AC → prove

Redatto da: Giovanna (project manager) · Data: 17/12/2026 · Versione 1.2
Prove: tester/run-tests.js (T01–T45), ultima esecuzione completa di Elisa: **45 superate su 45** (tester/results.json).
Le prove usano servizi Claude finti: non provano Firebase, il telefono vero, la voce vera né la videochiamata tra reti diverse.

Legenda copertura: **Piena** = la prova controlla ciò che l'AC chiede · **Parziale** = ne controlla solo una parte · **—** = nessuna prova.
Legenda esito: ✅ superata · ❌ fallita · ⏳ non provata.

| AC | Prove | Copertura | Esito | Note |
|---|---|---|---|---|
| AC-01.1 | T01, T41 | Parziale | ✅ | conta 5 sale e il nome "Personal trainer"; non coach e descrizioni |
| AC-01.2 | T04, T16, T21, T31, T32 | Piena | ✅ | "x di 10", "Libera", "In attesa", "in corso adesso: N persone" |
| AC-01.3 | T04, T06, T27, T36 | Piena | ✅ | |
| AC-02.1 | T03 | Piena | ✅ | |
| AC-02.2 | T02 | Parziale | ✅ | taglia solo il campo nome; non cosa vedono gli altri |
| AC-02.3 | — | — | ⏳ | nome che resta dopo il ricaricamento |
| AC-02.4 | T20 | Piena | ✅ | |
| AC-03.1 | T15, T16 | Piena | ✅ | testo nuovo da approvare (proposta v1.2) |
| AC-03.2 | T05 | Parziale | ✅ | conteggio e foto; non i nomi |
| AC-03.3 | T06 | Piena | ✅ | |
| AC-03.4 | — | — | ⏳ | chi è inattivo (90 s) viene tolto |
| AC-03.5 | T19 | Piena | ✅ | |
| AC-04.1 | T04, T24 | Piena | ✅ | |
| AC-04.2 | T15 | Piena | ✅ | |
| AC-04.3 | T18 | Piena | ✅ | con il timer veloce (stessa logica) |
| AC-04.4 | — | — | ⏳ | tutti escono durante l'attesa |
| AC-04.5 | T05 | Piena | ✅ | |
| AC-04.6 | T32 | Piena | ✅ | |
| AC-04.7 | T24 | Piena | ✅ | |
| AC-05.1 | T25, T29 | Piena | ✅ | |
| AC-05.2, AC-05.3 | T25 | Piena | ✅ | |
| AC-05.4 | T26 | Parziale | ✅ | nomi dei blocchi; non "giro x di y" |
| AC-05.5 | T21 | Piena | ✅ | |
| AC-06.1 | T26 | Parziale | ✅ | blocco ed esercizio; non la spiegazione |
| AC-06.2, AC-06.3 | T26 | Piena | ✅ | |
| AC-06.4 | T33 | Piena | ✅ | |
| AC-07.1 | T27 | Parziale | ✅ | c'è il coach 3D; non il movimento per esercizio |
| AC-07.2 | T39 | Parziale | ✅ | la voce dice "Cambia lato."; non controlla il movimento del coach |
| AC-07.3 | T28 | Parziale | ✅ | solo file 3D mancante; non il caso senza WebGL |
| AC-07.4 | T36 | Parziale | ✅ | in attesa si vede il coach "che saluta"; non il gesto |
| AC-08.1 | T02 | Piena | ✅ | |
| AC-08.2, AC-08.5 | T07 | Piena | ✅ | |
| AC-08.3 | T12 | Piena | ✅ | fotocamera finta |
| AC-08.4 | T11 | Piena | ✅ | |
| AC-08.6 | T08, T09 | Parziale | ✅ | non controlla che resti la foto di prima |
| AC-08.7 | T12, T13 | Piena | ✅ | |
| AC-08.8 | T10 | Piena | ✅ | |
| AC-09.1 | T32, T41 | Parziale | ✅ | chat visibile in sala; non "nascosta fuori sala" |
| AC-09.2 | T32 | Parziale | ✅ | gli altri vedono il messaggio; non nome e ora |
| AC-09.3, AC-09.4 | — | — | ⏳ | limite 200 caratteri; un messaggio al secondo |
| AC-09.5 | T32 | Piena | ✅ | il gruppo nuovo non vede la chat del corso partito |
| AC-09.6 | — | — | ⏳ | codice nei messaggi mostrato come testo |
| AC-10.1 | T15, T34 | Parziale | ✅ | link in attesa e nel corso; non "fuori sala = nascosto" |
| AC-10.2 | T15, T17 | Parziale | ✅ | formato del link; non che due persone abbiano lo stesso link |
| AC-10.3 | T32 | Piena | ✅ | |
| AC-10.4 | T15 | Piena | ✅ | |
| AC-11.1 | T01–T45 | Parziale | ✅ | servizi Claude finti |
| AC-11.2 | — | — | ⏳ | sito con Firebase: prova a mano |
| AC-11.3 | — | — | — | controllo sul codice, non serve una prova |
| AC-11.4 | T23 | Piena | ✅ | |
| AC-12.1 … AC-12.5 | — | — | ⏳ | regole del database: emulatore Firebase o prova a mano |
| AC-13.1 | T14 | Piena | ✅ | |
| AC-13.2 | T18 | Piena | ✅ | |
| AC-13.3 | T15, T16 | Parziale | ✅ | |
| AC-13.4 | — | — | ⏳ | regole del database |
| AC-14.1 | T22, T44 | Piena | ✅ | schermo finto; telefono vero a mano |
| AC-15.1 | T30 | Parziale | ✅ | lo vedono tutti; non la frase di spiegazione |
| AC-15.2 | T30, T37 | Piena | ✅ | |
| AC-15.3 | T30 | Piena | ✅ | |
| AC-15.4 | — | — | ⏳ | pulsante disattivato dopo il clic |
| AC-16.1 | T16, T31 | Piena | ✅ | |
| AC-16.2 | T32, T37 | Piena | ✅ | |
| AC-16.3 | T32, T37 | Piena | ✅ | |
| AC-16.4 | — | — | ⏳ | T21 non controlla che rooms/<sala>/live/<corso> venga cancellato |
| AC-16.5 | — | — | ⏳ | regole del database |
| AC-16.6 | T45 | Piena | ✅ | |
| AC-19.1 | T34, T41 | Piena | ✅ | |
| AC-19.2 | T34, T42 | Piena | ✅ | stessa macchina; reti diverse a mano |
| AC-19.3 | T34 | Parziale | ✅ | controlla il pulsante, non l'audio |
| AC-19.4 | T34 | Piena | ✅ | |
| AC-19.5 | T35 | Piena | ✅ | |
| AC-19.6 | T34 | Piena | ✅ | |
| AC-20.1, AC-20.2 | T36 | Piena | ✅ | |
| AC-20.3 | — | — | ⏳ | stile e colori: controllo a occhio |
| AC-21.1, AC-21.2 | T38 | Piena | ✅ | |
| AC-22.1 … AC-22.3, AC-22.5 | T39 | Piena | ✅ | voce finta; voce vera a mano |
| AC-22.4 | T40 | Piena | ✅ | |
| AC-23.1 | T41, T43 | Piena | ✅ | |
| AC-23.2 | T41 | Piena | ✅ | |
| AC-23.3 | T41, T42 | Piena | ✅ | |
| AC-23.4 | T43 | Piena | ✅ | |
| AC-23.5 | T41 | Parziale | ✅ | controlla solo 7 secondi |
| AC-23.6 | T44 | Piena | ✅ | |
| AC-17.x, AC-18.x | — | — | — | da fare |

## Riepilogo
- BR: 23 (21 realizzati, BR-17 e BR-18 da fare). AC in tutto: 101. Esclusi i "Da fare" (5 AC) e AC-11.3 → **95 AC da provare**.
- **Coperti da prove superate: 78** (59 piena, 19 parziale). **Falliti: 0.**
- **Scoperti: 17**: AC-02.3, 03.4, 04.4, 09.3, 09.4, 09.6, 11.2, 12.1–12.5, 13.4, 15.4, 16.4, 16.5, 20.3
  (8 si possono provare con il tester, 9 solo a mano o con l'emulatore Firebase).

## Osservazioni aperte (rischi/miglioramenti, non AC falliti)
- In videochiamata si vedono gli altri solo se si accende anche la propria telecamera.
- Dati vecchi che restano nel database (segnali `sig` della chiamata, ospiti finti).
- Regole del database permissive sulle cancellazioni (posti e messaggi cancellabili da chiunque abbia fatto l'accesso).
- Sala Personal trainer aperta a chiunque: la proprietaria valuterà l'accesso su invito.
- Quote gratuite Firebase (letture): vedi docs/architettura/roadmap.md, Fase 3.
