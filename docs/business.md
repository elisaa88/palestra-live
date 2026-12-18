# Palestra Live – Documento di business

Redatto da: Giovanna (project manager) · Data: 18/12/2026 · Versione 1.3 (18/12/2026 sera: privacy, Personal trainer su invito, coach che motiva, ponte video)

## Visione
Una palestra virtuale dove allenarsi in compagnia, da casa, in piccoli gruppi guidati da un coach animato.
Si entra in una sala, si aspetta qualche minuto che arrivino gli altri e si fa insieme una lezione completa di 40 minuti.

## A chi si rivolge
- Persone che vogliono allenarsi a casa ma si annoiano o si demotivano da sole.
- Amici, colleghi o piccoli gruppi che vogliono un appuntamento fisso insieme.
- Principianti: esercizi spiegati a parole e mostrati dal coach, ritmo guidato dal timer.

## Proposta di valore
- **Gratis e senza installare nulla**: basta un browser (o l'app Claude) e un account.
- **In compagnia**: sale da 10 persone, chat e videochiamata dentro la pagina, con il coach al centro e i posti intorno.
- **Lezioni private**: sala Personal trainer fino a 5 persone, solo videochiamata e chat, sempre aperta, **solo su invito** (link che la proprietaria manda ai clienti).
- **Coach che parla e motiva**: dice in italiano l'esercizio e come si fa, poi incoraggia e corregge per tutto l'esercizio; "Silenzia" nel suo riquadro.
- **Lezione pronta**: 4 corsi (Yoga, HIIT, Pilates, Stretching) già strutturati, con riscaldamento e defaticamento.
- **Senza attese lunghe**: massimo 5 minuti, subito se la sala si riempie o se qualcuno preme "Inizia ora"; chi arriva tardi trova la sala già libera e nella lobby vede subito quali corsi si stanno allenando ("Yoga 1 · In allenamento") e quale sala è libera ("Yoga 2"): nessuno deve aspettare la fine di un corso.

## Funzioni principali (dettaglio in docs/requisiti.md)
Lobby con 4 sale dei corsi + sala Personal trainer (5 posti) · stile moderno con un colore per sala · nome obbligatorio ·
sale da 10 posti con conto alla rovescia di 5 minuti e "Inizia ora" · sala di nuovo libera appena parte un corso, con le "sale gemelle" (Yoga 1, Yoga 2…) ·
corso da 40 minuti a blocchi · coach 3D al centro con i posti intorno, nome dell'esercizio e tempo scritti nel suo riquadro ·
voce del coach che motiva per tutto l'esercizio (Silenzia/Riattiva) · foto profilo (account, caricata o scattata) · chat della sala (a pannello sul telefono, con i non letti) ·
barra dei comandi in basso · videochiamata dentro la pagina (microfono spento all'inizio, ponte TURN per le reti difficili), Jitsi come riserva ·
consenso "Prima di entrare" (18 anni, avviso medico, privacy), informativa e "Cancella i miei dati" · sala Personal trainer su invito · strumenti di prova per la proprietaria.

## Servizi usati e costi
| Servizio | A cosa serve | Costo |
|---|---|---|
| Artefatto Claude | Versione nell'app Claude (dati, utente, file) | incluso nell'abbonamento Claude |
| Firebase, piano Spark | Accesso con Google e database (Firestore), foto piccole comprese | gratuito entro i limiti (circa 50.000 letture e 20.000 scritture al giorno, 1 GB di dati) |
| GitHub Pages | Pubblicazione del sito | gratuito |
| Videochiamata nella pagina (WebRTC del browser) | Video tra le persone della sala, collegate direttamente | gratuito (i segnali passano dal database: contano nelle quote Firebase) |
| Sintesi vocale del browser | Voce del coach | gratuito |
| Ponte TURN Metered | Video quando la rete blocca il collegamento diretto | credito omaggio di 30 $ (ricarica spenta): finito il credito il ponte smette di funzionare |
| Jitsi Meet (meet.jit.si) | Videochiamata di riserva | gratuito |

Costo attuale: **0 €**. Se le persone crescono molto, i limiti gratuiti di Firebase sono il primo punto da tenere d'occhio
(si può passare al piano Blaze, a consumo, solo se serve).

## Rischi
| Rischio | Effetto | Cosa fare |
|---|---|---|
| Superare i limiti gratuiti di Firebase | il sito smette di salvare dati fino al giorno dopo | controllare l'uso nella console; ridurre letture |
| Jitsi pubblico cambia regole (es. accesso obbligatorio, limiti di tempo) | videochiamata più scomoda | valutare alternative gratuite |
| Sale vuote, poche persone | il corso parte con 1 sola persona | inviti a orari fissi; BR-16 e BR-15 aiutano |
| Persone sconosciute nella chat o in chiamata | messaggi sgradevoli | regole di comportamento; in futuro segnalazione/blocco |
| Infortuni durante gli esercizi | danno alla persona | avviso "allenati secondo le tue condizioni, consulta un medico" |
| Coach 3D pesante su telefoni vecchi | pagina lenta | ripiego automatico sul coach disegnato |
| Videochiamata nella pagina: si vedono gli altri solo accendendo la propria telecamera; su alcune reti può non collegarsi | meno persone in video | spiegarlo nella sala; Jitsi come riserva |
| Credenziali del ponte TURN visibili nella pagina | altri consumano il credito Metered | credenziali a scadenza o Cloudflare TURN (proposte di Donato) |
| Dati vecchi nel database | spreco di quote | fatto: pulizia automatica e regole più strette (BR-28); da provare con l'emulatore |
| Regole del database non incollate o vecchie | dati non protetti | ricontrollarle in console dopo ogni modifica |

## Privacy (GDPR)
La palestra tratta dati personali: nome, foto, account, messaggi della chat, presenza nelle sale; video e audio non vengono registrati.
Fatto (BR-17): informativa "Privacy e avviso medico" nella lobby; consenso "Prima di entrare" (18 anni, avviso medico, privacy);
"Cancella i miei dati"; chat cancellata a fine corso e comunque dopo 2 ore; posti abbandonati tolti dopo pochi minuti.
**Ancora da fare prima di aprire a sconosciuti:** scrivere nell'informativa il nome reale del titolare e un'email di contatto
(oggi "Administrator di Palestra Live", email mancante). Per l'uso con amici e conoscenti va bene così.

## Prossimi passi
1. Prove mancanti (Elisa): regole del database con l'emulatore, contatore dei non letti, frasi della coach, pulizia dei dati.
2. Prove a mano sul sito vero e su telefoni veri: videochiamata tra reti diverse (ponte TURN), voce, fotocamera.
3. Prima di aprire a sconosciuti: nome ed email del titolare nell'informativa; credenziali TURN più sicure.
4. Facoltativo: coach che somiglia alla proprietaria (BR-18).
