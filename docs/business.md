# Palestra Live – Documento di business

Redatto da: Giovanna (project manager) · Data: 18/12/2026 · Versione 1.2 (18/12/2026: sale gemelle)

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
- **Lezioni private**: sala Personal trainer fino a 5 persone, solo videochiamata e chat, sempre aperta.
- **Coach che parla**: dice in italiano l'esercizio e come si fa; la voce si può spegnere.
- **Lezione pronta**: 4 corsi (Yoga, HIIT, Pilates, Stretching) già strutturati, con riscaldamento e defaticamento.
- **Senza attese lunghe**: massimo 5 minuti, subito se la sala si riempie o se qualcuno preme "Inizia ora"; chi arriva tardi trova la sala già libera e nella lobby vede subito quali corsi si stanno allenando ("Yoga 1 · In allenamento") e quale sala è libera ("Yoga 2"): nessuno deve aspettare la fine di un corso.

## Funzioni principali (dettaglio in docs/requisiti.md)
Lobby con 4 sale dei corsi + sala Personal trainer (5 posti) · stile moderno con un colore per sala · nome obbligatorio ·
sale da 10 posti con conto alla rovescia di 5 minuti e "Inizia ora" · sala di nuovo libera appena parte un corso, con le "sale gemelle" (Yoga 1, Yoga 2…) ·
corso da 40 minuti a blocchi · coach 3D al centro con i posti intorno, nome dell'esercizio e tempo scritti nel suo riquadro ·
voce del coach (italiano, accesa/spenta) · foto profilo (account, caricata o scattata) · chat della sala ·
videochiamata dentro la pagina (telecamera e microfono on/off), Jitsi come riserva · strumenti di prova per la proprietaria.

## Servizi usati e costi
| Servizio | A cosa serve | Costo |
|---|---|---|
| Artefatto Claude | Versione nell'app Claude (dati, utente, file) | incluso nell'abbonamento Claude |
| Firebase, piano Spark | Accesso con Google e database (Firestore), foto piccole comprese | gratuito entro i limiti (circa 50.000 letture e 20.000 scritture al giorno, 1 GB di dati) |
| GitHub Pages | Pubblicazione del sito | gratuito |
| Videochiamata nella pagina (WebRTC del browser) | Video tra le persone della sala, collegate direttamente | gratuito (i segnali passano dal database: contano nelle quote Firebase) |
| Sintesi vocale del browser | Voce del coach | gratuito |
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
| Sala Personal trainer aperta a chiunque | estranei in una lezione privata | valutare accesso su invito |
| Dati vecchi nel database (segnali della chiamata, ospiti finti) e cancellazioni permesse a tutti | spreco di quote, dati rovinabili | pulizia automatica; regole più strette |
| Regole del database non incollate o vecchie | dati non protetti | ricontrollarle in console dopo ogni modifica |

## Privacy (GDPR)
La palestra tratta dati personali: nome, foto, account Google (nome e immagine), messaggi della chat, presenza nelle sale.
Prima di invitare persone sconosciute serve (BR-17):
- una pagina privacy chiara (chi è il titolare, quali dati, perché, per quanto tempo, servizi esterni Google Firebase e Jitsi);
- un modo per chiedere la cancellazione dei propri dati;
- l'accettazione dell'informativa al primo accesso.
Già oggi: i messaggi della chat si cancellano a ogni nuovo corso; la fotocamera si usa solo con il permesso della persona;
ognuno può scrivere solo a nome suo (regole del database).

## Prossimi passi
1. Far girare le prove (tester Elisa) e validarle sui requisiti (Giovanna) → docs/tracciabilita.md.
2. Pagina privacy (BR-17) prima di aprire il sito a sconosciuti.
3. Pulsante "Inizia ora" per tutti (BR-15).
4. Nuova sala libera appena parte un corso (BR-16).
5. Prove a mano sul telefono e sul sito vero (fotocamera, videochiamata, BR-14).
6. Facoltativo: coach che somiglia alla proprietaria (BR-18).
