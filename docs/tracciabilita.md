# Palestra Live – Tracciabilità AC → prove

Redatto da: Giovanna (project manager) · Data: 18/12/2026 · Versione 1.4
Prove: tester/run-tests.js (T01–T74). Ultima esecuzione completa di Elisa: 73/74 (T67 fallita per la privacy coperta dal consenso);
poi T67 e T72 corrette e ripassate → **oggi 74 superate su 74**, nessuna fallita.
Novità v1.4: T54–T64 (dati strani, database lento, ascolti che cadono, errori), T65–T69 (consenso, privacy, cancella i miei dati),
T70–T72 (Personal trainer su invito), T73–T74 (barra in basso, pulsante Silenzia). T02 ora controlla i nomi a 24 caratteri, T34 il microfono spento all'inizio.
Le prove usano servizi Claude finti: non provano Firebase e le sue regole, il telefono vero, la voce vera né la videochiamata tra reti diverse.

Legenda stato: **coperto e superato** (piena = la prova controlla ciò che l'AC chiede; parziale = ne controlla una parte) ·
**scoperto** = nessuna prova, ma il tester può scriverla · **solo verifica manuale** = serve il sito vero, l'emulatore Firebase o un controllo a occhio/sul codice ·
**da fare / aperto** = non ancora realizzato.

| AC | Prove | Stato | Note |
|---|---|---|---|
| AC-01.1 | T01, T41 | ✅ coperto e superato (parziale) | conta 5 sale e il nome "Personal trainer"; non coach e descrizioni |
| AC-01.2 | T04, T16, T21, T31, T32, T46, T55 | ✅ coperto e superato (piena) |  |
| AC-01.3 | T04, T06, T27, T36 | ✅ coperto e superato (piena) |  |
| AC-02.1 | T03 | ✅ coperto e superato (piena) |  |
| AC-02.2 | T02 | ✅ coperto e superato (parziale) | taglia il campo nome a 24; non controlla cosa vedono gli altri |
| AC-02.3 | — | ⬜ scoperto | nome che resta dopo il ricaricamento |
| AC-02.4 | T20 | ✅ coperto e superato (piena) |  |
| AC-03.1 | T15, T16 | ✅ coperto e superato (piena) |  |
| AC-03.2 | T05 | ✅ coperto e superato (parziale) | conteggio e foto; non i nomi |
| AC-03.3 | T06 | ✅ coperto e superato (piena) |  |
| AC-03.4 | T56, T57 | ✅ coperto e superato (parziale) | posto senza segnali da 400 s e orario nel futuro non contano; non prova una pagina chiusa davvero |
| AC-03.5 | T19 | ✅ coperto e superato (piena) |  |
| AC-04.1 | T04, T24 | ✅ coperto e superato (piena) |  |
| AC-04.2 | T15 | ✅ coperto e superato (piena) |  |
| AC-04.3 | T18, T52 | ✅ coperto e superato (piena) | con il timer veloce (stessa logica) |
| AC-04.4 | — | ⬜ scoperto | tutti escono durante l'attesa |
| AC-04.5 | T05 | ✅ coperto e superato (piena) |  |
| AC-04.6 | T32 | ✅ coperto e superato (piena) |  |
| AC-04.7 | T24 | ✅ coperto e superato (piena) |  |
| AC-05.1 | T25, T29 | ✅ coperto e superato (piena) |  |
| AC-05.2 | T25 | ✅ coperto e superato (piena) |  |
| AC-05.3 | T25 | ✅ coperto e superato (piena) |  |
| AC-05.4 | T26 | ✅ coperto e superato (parziale) | nomi dei blocchi; non "giro x di y" |
| AC-05.5 | T21 | ✅ coperto e superato (piena) |  |
| AC-06.1 | T26 | ✅ coperto e superato (parziale) | blocco ed esercizio; non la spiegazione |
| AC-06.2 | T26 | ✅ coperto e superato (piena) |  |
| AC-06.3 | T26 | ✅ coperto e superato (piena) |  |
| AC-06.4 | T33 | ✅ coperto e superato (piena) |  |
| AC-07.1 | T27 | ✅ coperto e superato (parziale) | c'è il coach 3D; non il movimento per esercizio |
| AC-07.2 | T39 | ✅ coperto e superato (parziale) | la voce dice "Cambia lato."; non il movimento |
| AC-07.3 | T28 | ✅ coperto e superato (parziale) | solo file 3D mancante; non il caso senza WebGL |
| AC-07.4 | T36 | ✅ coperto e superato (parziale) | non controlla il gesto del saluto |
| AC-08.1 | T02 | ✅ coperto e superato (piena) |  |
| AC-08.2 | T07 | ✅ coperto e superato (piena) |  |
| AC-08.3 | T12 | ✅ coperto e superato (piena) | fotocamera finta; vera a mano |
| AC-08.4 | T11 | ✅ coperto e superato (piena) |  |
| AC-08.5 | T07 | ✅ coperto e superato (piena) |  |
| AC-08.6 | T08, T09 | ✅ coperto e superato (parziale) | non controlla che resti la foto di prima |
| AC-08.7 | T12, T13 | ✅ coperto e superato (piena) |  |
| AC-08.8 | T10 | ✅ coperto e superato (piena) |  |
| AC-09.1 | T32, T41 | ✅ coperto e superato (parziale) | chat visibile in sala; non "nascosta fuori sala" |
| AC-09.2 | T32 | ✅ coperto e superato (parziale) | gli altri vedono il messaggio; non nome e ora |
| AC-09.3 | — | ⬜ scoperto | limite di 200 caratteri |
| AC-09.4 | — | ⬜ scoperto | un messaggio al secondo |
| AC-09.5 | T32 | ✅ coperto e superato (piena) |  |
| AC-09.6 | — | ⬜ scoperto | codice nei messaggi mostrato come testo |
| AC-10.1 | T15, T34 | ✅ coperto e superato (parziale) | non "fuori sala = nascosto" |
| AC-10.2 | T15, T17 | ✅ coperto e superato (parziale) | formato del link; non che due persone abbiano lo stesso link |
| AC-10.3 | T32 | ✅ coperto e superato (piena) |  |
| AC-10.4 | T15 | ✅ coperto e superato (piena) |  |
| AC-11.1 | T01–T74 | ✅ coperto e superato (parziale) | servizi Claude finti |
| AC-11.2 | — | 🖐 solo verifica manuale | sito con Firebase: prova a mano |
| AC-11.3 | — | 🖐 solo verifica manuale | controllo sul codice |
| AC-11.4 | T23, T63 | ✅ coperto e superato (piena) |  |
| AC-12.1 | — | 🖐 solo verifica manuale | regole: emulatore Firebase o prova a mano |
| AC-12.2 | — | 🖐 solo verifica manuale | regole |
| AC-12.3 | — | 🖐 solo verifica manuale | regole (nome 24, chat 200) |
| AC-12.4 | — | 🖐 solo verifica manuale | regole |
| AC-12.5 | — | 🖐 solo verifica manuale | regole |
| AC-13.1 | T14 | ✅ coperto e superato (piena) |  |
| AC-13.2 | T18 | ✅ coperto e superato (piena) |  |
| AC-13.3 | T15, T16 | ✅ coperto e superato (parziale) |  |
| AC-13.4 | — | 🖐 solo verifica manuale | regole |
| AC-14.1 | T22, T44, T53 | ✅ coperto e superato (piena) | schermo finto; telefono vero a mano |
| AC-15.1 | T30 | ✅ coperto e superato (parziale) | lo vedono tutti; non la frase di spiegazione |
| AC-15.2 | T30, T37 | ✅ coperto e superato (piena) |  |
| AC-15.3 | T30 | ✅ coperto e superato (piena) |  |
| AC-15.4 | — | ⬜ scoperto | pulsante spento subito dopo il clic |
| AC-16.1 | T16, T31, T47 | ✅ coperto e superato (piena) |  |
| AC-16.2 | T32, T37 | ✅ coperto e superato (piena) |  |
| AC-16.3 | T32, T37 | ✅ coperto e superato (piena) |  |
| AC-16.4 | T50 | ✅ coperto e superato (parziale) | la lobby non lo conta più; non controlla la cancellazione del dato |
| AC-16.5 | — | 🖐 solo verifica manuale | regole |
| AC-16.6 | T45, T59, T60 | ✅ coperto e superato (piena) | anche con database lento |
| AC-17.1 | T67 | ✅ coperto e superato (piena) |  |
| AC-17.2 | T67 | ✅ coperto e superato (parziale) | controlla solo "18 anni", "Avviso medico", "non vengono registrati" |
| AC-17.3 | T65 | ✅ coperto e superato (piena) |  |
| AC-17.4 | T66 | ✅ coperto e superato (piena) |  |
| AC-17.5 | T67 | ✅ coperto e superato (piena) | corretta e ripassata |
| AC-17.6 | T68 | ✅ coperto e superato (piena) | l'uscita da Google sul sito vero: a mano |
| AC-17.7 | T69 | ✅ coperto e superato (piena) |  |
| AC-17.8 | — | — da fare / aperto | aperto: nome reale ed email del titolare |
| AC-18.1 | — | — da fare / aperto | da fare (opzionale) |
| AC-18.2 | — | — da fare / aperto | da fare (opzionale) |
| AC-19.1 | T34, T41 | ✅ coperto e superato (piena) |  |
| AC-19.2 | T34, T42 | ✅ coperto e superato (piena) | stessa macchina; reti diverse a mano |
| AC-19.3 | T34 | ✅ coperto e superato (parziale) | controlla il pulsante, non l'audio |
| AC-19.4 | T34 | ✅ coperto e superato (piena) |  |
| AC-19.5 | T35 | ✅ coperto e superato (piena) |  |
| AC-19.6 | T34 | ✅ coperto e superato (piena) |  |
| AC-19.7 | T34 | ✅ coperto e superato (piena) |  |
| AC-20.1 | T36 | ✅ coperto e superato (piena) |  |
| AC-20.2 | T36 | ✅ coperto e superato (piena) |  |
| AC-20.3 | — | 🖐 solo verifica manuale | stile e colori: a occhio |
| AC-21.1 | T38 | ✅ coperto e superato (piena) |  |
| AC-21.2 | T38 | ✅ coperto e superato (piena) |  |
| AC-22.1 | T39 | ✅ coperto e superato (piena) | voce finta; voce vera a mano |
| AC-22.2 | T39 | ✅ coperto e superato (piena) |  |
| AC-22.3 | T39 | ✅ coperto e superato (piena) |  |
| AC-22.4 | T40 | ✅ coperto e superato (piena) |  |
| AC-22.5 | T39 | ✅ coperto e superato (piena) |  |
| AC-23.1 | T41, T43 | ✅ coperto e superato (piena) |  |
| AC-23.2 | T41, T70 | ✅ coperto e superato (piena) |  |
| AC-23.3 | T41, T42 | ✅ coperto e superato (piena) |  |
| AC-23.4 | T43 | ✅ coperto e superato (piena) |  |
| AC-23.5 | T41 | ✅ coperto e superato (parziale) | controlla solo 7 secondi |
| AC-23.6 | T44 | ✅ coperto e superato (piena) |  |
| AC-24.1 | T46, T31 | ✅ coperto e superato (piena) |  |
| AC-24.2 | T47, T52, T16 | ✅ coperto e superato (piena) |  |
| AC-24.3 | T47 | ✅ coperto e superato (piena) |  |
| AC-24.4 | T48, T37 | ✅ coperto e superato (piena) |  |
| AC-24.5 | T49, T50 | ✅ coperto e superato (parziale) | provato con un solo corso; non con 2 corsi |
| AC-24.6 | T51 | ✅ coperto e superato (piena) |  |
| AC-24.7 | T53 | ✅ coperto e superato (piena) |  |
| AC-25.1 | T73 | ✅ coperto e superato (piena) |  |
| AC-25.2 | T30, T34, T73 | ✅ coperto e superato (parziale) | Micro e Inizia; non le scritte brevi né "Chat" solo su schermi stretti |
| AC-25.3 | T32, T41 | ✅ coperto e superato (parziale) | il pannello si apre a 900 px; non chiusura né colonna fissa da 1000 px |
| AC-25.4 | — | ⬜ scoperto | numero dei messaggi non letti |
| AC-26.1 | — | ⬜ scoperto | frasi della coach durante l'esercizio |
| AC-26.2 | — | ⬜ scoperto | "Ultimi dieci secondi" e "Tre, due, uno" |
| AC-26.3 | — | ⬜ scoperto | entrando a esercizio iniziato non ripete la presentazione |
| AC-26.4 | T74, T39 | ✅ coperto e superato (parziale) | dentro il riquadro e alto 40 px; non la scritta "Riattiva" |
| AC-27.1 | — | 🖐 solo verifica manuale | ponte TURN: controllo sul codice e prova tra reti diverse |
| AC-27.2 | — | 🖐 solo verifica manuale | telefono in 4G + Wi-Fi diverso |
| AC-28.1 | — | ⬜ scoperto | ascolti solo della propria sala |
| AC-28.2 | — | ⬜ scoperto | ritmo dei segnali "ci sono" (1 e 2 minuti) |
| AC-28.3 | — | ⬜ scoperto | pulizia dei dati vecchi all'ingresso |
| AC-28.4 | T54, T55, T56, T57, T58 | ✅ coperto e superato (piena) |  |
| AC-28.5 | T61 | ✅ coperto e superato (piena) |  |
| AC-28.6 | T62, T63 | ✅ coperto e superato (piena) |  |
| AC-28.7 | T64 | ✅ coperto e superato (piena) |  |
| AC-28.8 | — | 🖐 solo verifica manuale | regole: emulatore Firebase o prova a mano |
| AC-29.1 | T70 | ✅ coperto e superato (piena) |  |
| AC-29.2 | T70, T71 | ✅ coperto e superato (piena) |  |
| AC-29.3 | T70 | ✅ coperto e superato (piena) |  |
| AC-29.4 | T72 | ✅ coperto e superato (piena) | corretta e ripassata |
| AC-29.5 | T72 | ✅ coperto e superato (parziale) | codice nuovo e vecchio cancellato; non prova che il vecchio link non faccia più entrare |
| AC-29.6 | — | 🖐 solo verifica manuale | regole |

## Riepilogo
- **BR: 29** (BR-01…BR-29; BR-18 da fare, facoltativo). **AC: 138**.
- **Coperti da prove superate: 108** (81 piena, 27 parziale). **Falliti: 0.**
- **Scoperti (il tester può scrivere la prova): 13** – AC-02.3, 04.4, 09.3, 09.4, 09.6, 15.4, 25.4, 26.1, 26.2, 26.3, 28.1, 28.2, 28.3.
- **Solo verifica manuale / emulatore: 14** – AC-11.2, 11.3, 12.1–12.5, 13.4, 16.5, 20.3, 27.1, 27.2, 28.8, 29.6.
- **Da fare / aperto: 3** – AC-17.8 (nome ed email del titolare), AC-18.1, AC-18.2.

## Prove da aggiungere (una riga ciascuna, per Elisa)
1. Regole del database con l'emulatore Firebase: chi non ha accesso, chi scrive a nome di altri, nome > 24, chat > 200, sala sconosciuta, cancellazioni (posto, messaggio, corso, sala), Personal trainer senza invito (AC-12.x, 13.4, 16.5, 28.8, 29.6).
2. Chat chiusa su schermo stretto: Marco scrive 2 messaggi → su "Chat" compare "2"; i miei non contano; aprendo sparisce; oltre 9 → "9+" (AC-25.4).
3. Coach durante l'esercizio con voce finta: dopo la presentazione dice altre frasi ogni 5–9 s; a 10 e 3 s dalla fine di un esercizio cardio dice "Ultimi dieci secondi…" e "Tre, due, uno…"; entrando a esercizio iniziato non ripete la presentazione (AC-26.1–26.3).
4. Pulizia ed ascolti: nella lobby nessun ascolto di chat/segnali; entrando in Yoga si cancellano il corso finito, il posto abbandonato da 11 minuti e i miei messaggi vecchi, mentre restano quelli degli altri del corso in corso (AC-28.1, 28.3, 16.4).
5. Chat: messaggio di 250 caratteri → ne arrivano 200; due messaggi in meno di 1 s → "Piano piano…"; messaggio con <b> o <script> mostrato come testo (AC-09.3, 09.4, 09.6).
6. Vecchio link d'invito: dopo "Crea un link nuovo" chi apre il vecchio link vede "Solo su invito" e non entra (AC-29.5).
Altre minori: nome dopo il ricaricamento (02.3), tutti escono durante l'attesa (04.4), "Inizia ora" spento dopo il clic (15.4), segnale ogni 1/2 minuti (28.2).

## Osservazioni aperte (rischi, non AC falliti)
- Informativa: titolare "Administrator di Palestra Live" ed email mancante (AC-17.8). Va bene per amici e conoscenti; prima di aprire a sconosciuti servono nome reale ed email.
- Ponte TURN: nome utente e password di Metered sono scritti nella pagina pubblica; chiunque può consumare il credito (Donato, problema 3).
- In videochiamata si vedono gli altri solo se si accende anche la propria telecamera.
- Il contatore della chat può fermarsi dopo 80 messaggi (Donato, problema 8).
- Ospiti finti (solo strumenti di prova): se la proprietaria esce a corso partito, la scheda gemella resta fino alla fine del corso.
- Quote gratuite Firebase (letture): migliorate con BR-28; da ricontrollare nella console dopo i primi corsi veri.
