# Palestra Live – Requisiti (BR) e criteri di accettazione (AC)

Redatto da: Giovanna (project manager) · Data: 17/12/2026 · Versione 1.0

Legenda stato: **Fatto** = c'è nel prodotto ed è da confermare con le prove · **Da verificare** = c'è ma va provato a mano
(per esempio sul telefono o sul sito vero) · **Da fare** = non c'è ancora.
Ogni AC si scrive come "Dato … quando … allora …" e deve poter essere controllato con una prova.

---

## BR-01 – Lobby con le sale e i coach
Perché serve: chi arriva deve capire subito quali corsi ci sono e sceglierne uno. · Stato: **Fatto**
- AC-01.1 Dato che apro la pagina, quando vedo la lobby, allora trovo 4 sale: Yoga (coach Mira), HIIT (Rocco), Pilates (Lena), Stretching (Dario), ognuna con una breve descrizione.
- AC-01.2 Dato che sono nella lobby, quando guardo una sala, allora vedo quante persone ci sono su 10 e in che fase è (vuota, in attesa, corso in corso).
- AC-01.3 Dato che sono nella lobby, quando apro una sala, allora vedo il suo coach e posso entrare o tornare alla lobby.

## BR-02 – Nome utente obbligatorio
Perché serve: gli altri devono sapere chi c'è nella sala. · Stato: **Fatto**
- AC-02.1 Dato che il campo nome è vuoto, quando provo a entrare in una sala, allora non entro e compare il messaggio "Scrivi il tuo nome per entrare.".
- AC-02.2 Dato che scrivo un nome più lungo di 14 caratteri, quando entro, allora agli altri (elenco persone e chat) si mostrano al massimo 14 caratteri.
- AC-02.3 Dato che ho già scritto il nome, quando ricarico la pagina, allora il nome è ancora lì.

## BR-03 – Sale da 10 posti
Perché serve: gruppi piccoli, come una vera lezione. · Stato: **Fatto**
- AC-03.1 Dato che una sala ha 10 persone, quando un'undicesima prova a entrare, allora non entra e compare "La sala è piena." (nella lobby la sala risulta "Piena").
- AC-03.2 Dato che sono in una sala, quando ci sono altre persone, allora vedo l'elenco con nome e foto di ognuno.
- AC-03.3 Dato che sono in una sala, quando premo "Esci", allora il mio posto si libera e gli altri vedono una persona in meno.
- AC-03.4 Dato che una persona chiude la pagina o resta inattiva (nessun segnale per circa 90 secondi), quando passa quel tempo, allora viene tolta dalla sala e il posto si libera.

## BR-04 – Conto alla rovescia e partenza del corso
Perché serve: dare tempo agli altri di arrivare senza far aspettare troppo. · Stato: **Fatto**
- AC-04.1 Dato che una sala è vuota, quando entra la prima persona, allora parte un conto alla rovescia di 5 minuti visibile a tutti.
- AC-04.2 Dato che il conto alla rovescia è in corso, quando arriva la decima persona, allora il corso parte subito.
- AC-04.3 Dato che il conto alla rovescia arriva a zero, quando c'è almeno una persona, allora il corso parte.
- AC-04.4 Dato che tutti escono durante l'attesa, quando la sala è vuota, allora il conto alla rovescia si ferma e la sala torna libera.
- AC-04.5 Dato che più persone sono nella stessa sala, quando guardano il timer, allora vedono lo stesso tempo (stesso orologio per tutti).
- AC-04.6 Dato che il corso di una sala è già iniziato, quando provo a entrare, allora non entro e compare "Il corso è già iniziato. Entra quando finisce.".

## BR-05 – Corso da 40 minuti a blocchi
Perché serve: una lezione completa e sicura, con riscaldamento e defaticamento. · Stato: **Fatto**
- AC-05.1 Dato un corso di qualunque sala, quando sommo la durata dei blocchi, allora il totale è di circa 40 minuti.
- AC-05.2 Dato un corso, quando inizia, allora il primo blocco è un Riscaldamento di 3 minuti.
- AC-05.3 Dato un corso, quando sta per finire, allora l'ultimo blocco è di stretching/rilassamento (Rilassamento o Defaticamento e stretching) di circa 3 minuti.
- AC-05.4 Dato un corso, quando guardo la parte centrale, allora è divisa in blocchi con un nome (per esempio "Circuito cardio · giro 1 di 3").
- AC-05.5 Dato un corso finito, quando passa la fine, allora la sala mostra che il corso è terminato e poi torna libera per un nuovo corso.

## BR-06 – Informazioni durante il corso
Perché serve: chi si allena deve sapere sempre cosa fare e quanto manca. · Stato: **Fatto**
- AC-06.1 Dato che il corso è in corso, quando lo guardo, allora vedo il nome del blocco e dell'esercizio con una breve spiegazione.
- AC-06.2 Dato che il corso è in corso, quando lo guardo, allora vedo il tempo rimasto dell'esercizio e il nome del prossimo ("poi: …").
- AC-06.3 Dato che il corso è in corso, quando lo guardo, allora vedo l'elenco dei blocchi con quello attuale evidenziato.
- AC-06.4 Dato che ricarico la pagina durante il corso, quando torno nella sala, allora vedo l'esercizio giusto per quel momento (non dall'inizio), uguale per tutti.

## BR-07 – Coach 3D animato
Perché serve: mostrare come si fa ogni esercizio, come un vero istruttore. · Stato: **Fatto** (aspetto sul telefono: **Da verificare**)
- AC-07.1 Dato che il corso è in corso, quando cambia l'esercizio, allora il coach 3D fa il movimento di quell'esercizio.
- AC-07.2 Dato un esercizio a un lato solo, quando si arriva a metà del tempo, allora il coach cambia lato.
- AC-07.3 Dato che il 3D non funziona (niente WebGL o file del coach non caricato), quando si apre la sala, allora si vede il coach disegnato (SVG) e la pagina funziona lo stesso.
- AC-07.4 Dato che la sala è in attesa, quando guardo il coach, allora saluta.

## BR-08 – Foto profilo
Perché serve: vedersi in faccia rende la sala più accogliente. · Stato: **Fatto** (fotocamera sul telefono: **Da verificare**)
- AC-08.1 Dato che ho un account con foto, quando entro, allora di base uso la foto dell'account.
- AC-08.2 Dato che scelgo "carica una foto" con un'immagine JPG o PNG, quando la confermo, allora diventa la mia foto e la vedono anche gli altri.
- AC-08.3 Dato che apro la pagina dal browser, quando scelgo di scattare una foto e do il permesso, allora vedo la fotocamera, scatto e la foto diventa la mia foto.
- AC-08.4 Dato che apro la pagina dentro l'app Claude (fotocamera bloccata) o nego il permesso, quando provo a scattare, allora compare un messaggio chiaro che spiega di aprire la pagina dal browser o di caricare una foto.
- AC-08.5 Dato che ho una foto caricata o scattata, quando scelgo di tornare alla foto dell'account, allora torna la foto dell'account.
- AC-08.6 Dato che carico un file che non è un'immagine o un'immagine rovinata, quando lo scelgo, allora viene rifiutato con un messaggio ("…Prova con una foto JPG o PNG.") e la foto di prima resta.

## BR-09 – Chat della sala
Perché serve: salutarsi e parlarsi prima e durante il corso. · Stato: **Fatto**
- AC-09.1 Dato che non sono nella sala, quando la guardo, allora non vedo la chat; dato che ci sono entrata, allora la vedo e posso scrivere.
- AC-09.2 Dato che scrivo un messaggio, quando lo invio, allora tutti nella sala lo vedono con il mio nome e l'ora.
- AC-09.3 Dato un messaggio più lungo di 200 caratteri, quando lo invio, allora si accettano al massimo 200 caratteri.
- AC-09.4 Dato che ho appena inviato un messaggio, quando ne invio un altro entro 1 secondo, allora non parte e compare "Piano piano: al massimo un messaggio al secondo.".
- AC-09.5 Dato che inizia un nuovo corso nella sala, quando apro la chat, allora è vuota (i messaggi del corso precedente sono cancellati).
- AC-09.6 Dato che un messaggio contiene codice o simboli, quando viene mostrato, allora appare come semplice testo (non esegue nulla).

## BR-10 – Videochiamata Jitsi
Perché serve: vedersi e sentirsi durante la lezione, gratis e senza installare nulla. · Stato: **Fatto** (chiamata vera: **Da verificare** a mano)
- AC-10.1 Dato che sono nella sala, in attesa o durante il corso, quando la guardo, allora vedo il link alla videochiamata; se non sono nella sala non lo vedo.
- AC-10.2 Dato una sala e un corso, quando tutte le persone della sala aprono il link, allora finiscono nella stessa chiamata (link unico per sala e per corso, meet.jit.si/PalestraLive-<sala>-<corso>).
- AC-10.3 Dato un nuovo corso nella stessa sala, quando guardo il link, allora è diverso da quello del corso precedente.
- AC-10.4 Dato che apro il link, quando entro nella chiamata, allora il mio nome è già inserito.

## BR-11 – Un codice, due posti (artefatto Claude e sito indipendente)
Perché serve: provare nell'app Claude e aprire a tutti con un sito gratuito, senza scrivere due volte il codice. · Stato: **Fatto** (sito vero: **Da verificare**)
- AC-11.1 Dato che la pagina gira come artefatto Claude, quando si apre, allora usa i servizi Claude (dati condivisi, utente, file).
- AC-11.2 Dato che la pagina gira sul sito (GitHub Pages), quando si apre, allora usa Firebase e chiede di accedere con Google prima di entrare.
- AC-11.3 Dato una modifica, quando è fatta, allora è nello stesso file pagina/index.html usato dai due posti.

## BR-12 – Sicurezza dei dati (regole del database)
Perché serve: nessuno deve poter scrivere a nome di altri o rovinare le sale. · Stato: **Fatto** (regole incollate in console: **Da verificare**)
- AC-12.1 Dato che non ho fatto l'accesso, quando provo a leggere o scrivere dati, allora vengo bloccata.
- AC-12.2 Dato che ho fatto l'accesso, quando provo a scrivere il posto, la foto o un messaggio a nome di un'altra persona, allora vengo bloccata.
- AC-12.3 Dato un messaggio di chat oltre 200 caratteri o un nome oltre 14, quando lo salvo, allora il database lo rifiuta.
- AC-12.4 Dato una foto più grande di circa 300 KB, quando la salvo, allora il database la rifiuta.
- AC-12.5 Dato una sala diversa dalle 4 previste, quando provo a crearla, allora il database la rifiuta.

## BR-13 – Strumenti di prova solo per la proprietaria
Perché serve: provare la palestra da sola senza aspettare 5 minuti né 10 persone vere. · Stato: **Fatto**
- AC-13.1 Dato che sono la proprietaria, quando apro la pagina, allora vedo gli strumenti di prova; chiunque altro non li vede.
- AC-13.2 Dato che la proprietaria attiva il timer veloce, quando parte l'attesa, allora dura 20 secondi invece di 5 minuti.
- AC-13.3 Dato che la proprietaria aggiunge ospiti finti, quando li aggiunge, allora occupano posti nella sala e contano per il limite di 10.
- AC-13.4 Dato che una persona che non è la proprietaria prova ad aggiungere ospiti finti (anche forzando), quando scrive nel database, allora viene bloccata.

## BR-14 – Uso da telefono
Perché serve: molte persone si allenano con il telefono. · Stato: **Da verificare**
- AC-14.1 Dato uno schermo stretto da telefono, quando apro lobby e sala, allora tutto si legge senza scorrere di lato e i pulsanti si possono premere.

---

## Requisiti da fare

## BR-15 – Pulsante "Inizia ora"
Perché serve: se chi aspetta è pronto, non deve attendere la fine dei 5 minuti. · Stato: **Da fare**
- AC-15.1 Dato che sono in una sala in attesa, quando guardo, allora vedo il pulsante "Inizia ora" (chiunque sia nella sala, non solo la proprietaria).
- AC-15.2 Dato che qualcuno preme "Inizia ora", quando lo preme, allora il corso parte subito per tutti nella sala.
- AC-15.3 Dato che non sono nella sala o il corso è già partito, quando guardo, allora il pulsante non c'è.

## BR-16 – Nuova sala libera appena parte un corso
Perché serve: chi arriva tardi deve poter fare lo stesso corso senza aspettare 40 minuti. · Stato: **Da fare**
- AC-16.1 Dato che il corso di una sala parte, quando guardo la lobby, allora compare subito una sala uguale (stesso tipo e coach) libera e in attesa.
- AC-16.2 Dato la nuova sala, quando ci entro, allora ha le stesse regole (10 posti, 5 minuti, chat e link videochiamata suoi).
- AC-16.3 Dato che una sala copia resta vuota e non serve, quando finisce il corso dell'originale, allora non si accumulano sale vuote inutili.

## BR-17 – Privacy (GDPR)
Perché serve: prima di invitare sconosciuti la legge chiede di spiegare quali dati si usano. · Stato: **Da fare**
- AC-17.1 Dato che apro il sito, quando guardo la pagina, allora trovo un link "Privacy" che apre la pagina privacy.
- AC-17.2 Dato la pagina privacy, quando la leggo, allora spiega chi tratta i dati, quali (nome, foto, messaggi, account Google), perché, per quanto tempo, quali servizi esterni (Google Firebase, Jitsi) e come chiedere la cancellazione.
- AC-17.3 Dato che entro per la prima volta, quando accedo, allora mi viene chiesto di leggere e accettare l'informativa prima di entrare in una sala.

## BR-18 – Coach che somiglia alla proprietaria (opzionale)
Perché serve: dare un tocco personale alla palestra. · Stato: **Da fare** (opzionale)
- AC-18.1 Dato una foto della proprietaria, quando si crea il coach, allora il coach 3D ne richiama l'aspetto (capelli, colori) senza peggiorare i movimenti.
- AC-18.2 Dato che il nuovo coach non si carica, quando si apre la sala, allora resta il coach disegnato (come AC-07.3).
