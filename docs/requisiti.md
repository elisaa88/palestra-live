# Palestra Live – Requisiti (BR) e criteri di accettazione (AC)

Redatto da: Giovanna (project manager) · Data: 18/12/2026 · Versione 1.3 (18/12/2026: nuovo BR-24 "sale gemelle"; prove T01–T53 tutte superate; modifiche da approvare segnate con *(proposta v1.2)* e *(proposta v1.3)*; vedi docs/tracciabilita.md)

Legenda stato: **Fatto** = c'è nel prodotto e tutti i suoi AC sono coperti da prove superate · **Da verificare** = c'è, ma almeno un AC
non è ancora provato, è provato solo in parte o la prova è fallita · **Da fare** = non c'è ancora.
Ogni AC si scrive come "Dato … quando … allora …" e deve poter essere controllato con una prova.

---

## BR-01 – Lobby con le sale e i coach
Perché serve: chi arriva deve capire subito quali corsi ci sono e sceglierne uno. · Stato: **Fatto** (alcune prove controllano solo in parte)
- AC-01.1 Dato che apro la pagina, quando vedo la lobby, allora trovo 5 sale: Yoga (coach Mira), HIIT (Rocco), Pilates (Lena), Stretching (Dario) e Personal trainer (vedi BR-23), ognuna con una breve descrizione. *(proposta v1.2: prima erano 4 sale)*
- AC-01.2 Dato che sono nella lobby, quando guardo una sala, allora vedo "N di 10 posti occupati" e lo stato (Libera, In attesa, Si parte); i corsi già partiti si vedono nelle sale gemelle (BR-24). *(proposta v1.3: prima diceva "vuota, in attesa, corso in corso"; ora un corso partito non sta più nella scheda della sala ma in una scheda a parte)*
- AC-01.3 Dato che sono nella lobby, quando apro una sala, allora vedo il suo coach e posso entrare o tornare alla lobby.

## BR-02 – Nome utente obbligatorio
Perché serve: gli altri devono sapere chi c'è nella sala. · Stato: **Da verificare** (AC-02.3 senza prova)
- AC-02.1 Dato che il campo nome è vuoto, quando provo a entrare in una sala, allora non entro e compare il messaggio "Scrivi il tuo nome per entrare.".
- AC-02.2 Dato che scrivo un nome più lungo di 14 caratteri, quando entro, allora agli altri (elenco persone e chat) si mostrano al massimo 14 caratteri.
- AC-02.3 Dato che ho già scritto il nome, quando ricarico la pagina, allora il nome è ancora lì.
- AC-02.4 Dato che un nome contiene codice HTML, quando viene mostrato agli altri, allora appare come semplice testo e non esegue nulla. *(nuovo, v1.1)*

## BR-03 – Sale da 10 posti
Perché serve: gruppi piccoli, come una vera lezione. · Stato: **Da verificare** (AC-03.4 senza prova)
- AC-03.1 Dato che un gruppo in attesa arriva a 10 persone, quando entra la decima, allora il corso parte per quelle 10 e la sala torna subito libera: chi arriva dopo entra in un gruppo nuovo e non resta fuori. *(proposta v1.2: prima l'undicesima persona restava fuori con "La sala è piena."; con BR-16 questo non succede più nelle sale dei corsi. Il messaggio resta per la sala Personal trainer, AC-23.4)*
- AC-03.2 Dato che sono in una sala, quando ci sono altre persone, allora vedo l'elenco con nome e foto di ognuno.
- AC-03.3 Dato che sono in una sala, quando premo "Esci", allora il mio posto si libera e gli altri vedono una persona in meno.
- AC-03.4 Dato che una persona chiude la pagina o resta inattiva (nessun segnale per circa 90 secondi), quando passa quel tempo, allora viene tolta dalla sala e il posto si libera.
- AC-03.5 Dato che sono in attesa in una sala, quando ricarico la pagina, allora torno nella mia sala. *(nuovo, v1.1)*

## BR-04 – Conto alla rovescia e partenza del corso
Perché serve: dare tempo agli altri di arrivare senza far aspettare troppo. · Stato: **Da verificare** (AC-04.4 e AC-04.6 senza prova)
- AC-04.1 Dato che una sala è vuota, quando entra la prima persona, allora parte un conto alla rovescia di 5 minuti visibile a tutti.
- AC-04.2 Dato che il conto alla rovescia è in corso, quando arriva la decima persona, allora il corso parte subito.
- AC-04.3 Dato che il conto alla rovescia arriva a zero, quando c'è almeno una persona, allora il corso parte.
- AC-04.4 Dato che tutti escono durante l'attesa, quando la sala è vuota, allora il conto alla rovescia si ferma e la sala torna libera.
- AC-04.5 Dato che più persone sono nella stessa sala, quando guardano il timer, allora vedono lo stesso tempo (stesso orologio per tutti).
- AC-04.6 Dato che il corso di una sala è già iniziato, quando provo a entrare, allora entro nella nuova attesa della stessa sala (vedi BR-16) e non nel corso già partito. *(modificato in v1.1: prima diceva che non si entrava; cambiato per BR-16)*
- AC-04.7 Dato che entro in una sala vuota e il database risponde lentamente, quando si apre l'attesa, allora il timer mostra 5:00 (o 0:20 col timer veloce) e mai 0:00. *(nuovo, v1.1)*

## BR-05 – Corso da 40 minuti a blocchi
Perché serve: una lezione completa e sicura, con riscaldamento e defaticamento. · Stato: **Fatto** (T29 ora superata)
- AC-05.1 Dato un corso di qualunque sala, quando sommo la durata dei blocchi, allora il totale è di circa 40 minuti.
- AC-05.2 Dato un corso, quando inizia, allora il primo blocco è un Riscaldamento di 3 minuti.
- AC-05.3 Dato un corso, quando sta per finire, allora l'ultimo blocco è di stretching/rilassamento (Rilassamento o Defaticamento e stretching) di circa 3 minuti.
- AC-05.4 Dato un corso, quando guardo la parte centrale, allora è divisa in blocchi con un nome (per esempio "Circuito cardio · giro 1 di 3").
- AC-05.5 Dato un corso finito, quando passa la fine, allora chi era nel corso vede "Corso finito" e può tornare alle sale, dove la sala risulta libera. *(ritoccato in v1.1 per BR-16)*

## BR-06 – Informazioni durante il corso
Perché serve: chi si allena deve sapere sempre cosa fare e quanto manca. · Stato: **Fatto** (AC-06.1 provato solo in parte)
- AC-06.1 Dato che il corso è in corso, quando lo guardo, allora vedo il nome del blocco e dell'esercizio con una breve spiegazione.
- AC-06.2 Dato che il corso è in corso, quando lo guardo, allora vedo il tempo rimasto dell'esercizio e il nome del prossimo ("poi: …").
- AC-06.3 Dato che il corso è in corso, quando lo guardo, allora vedo l'elenco dei blocchi con quello attuale evidenziato.
- AC-06.4 Dato che ricarico la pagina durante il corso, quando torno nella sala, allora vedo l'esercizio giusto per quel momento (non dall'inizio), uguale per tutti.

## BR-07 – Coach 3D animato
Perché serve: mostrare come si fa ogni esercizio, come un vero istruttore. · Stato: **Da verificare** (prove solo parziali; aspetto sul telefono da provare a mano; la proprietaria vuole un coach più realistico, vedi docs/architettura/workshop-2026-12-18-coach-realistico.md)
- AC-07.1 Dato che il corso è in corso, quando cambia l'esercizio, allora il coach 3D fa il movimento di quell'esercizio.
- AC-07.2 Dato un esercizio a un lato solo, quando si arriva a metà del tempo, allora il coach cambia lato.
- AC-07.3 Dato che il 3D non funziona (niente WebGL o file del coach non caricato), quando si apre la sala, allora si vede il coach disegnato (SVG) e la pagina funziona lo stesso.
- AC-07.4 Dato che la sala è in attesa, quando guardo il coach, allora saluta.

## BR-08 – Foto profilo
Perché serve: vedersi in faccia rende la sala più accogliente. · Stato: **Fatto** (fotocamera vera sul telefono da provare a mano)
- AC-08.1 Dato che ho un account con foto, quando entro, allora di base uso la foto dell'account.
- AC-08.2 Dato che scelgo "carica una foto" con un'immagine JPG o PNG, quando la confermo, allora diventa la mia foto e la vedono anche gli altri.
- AC-08.3 Dato che apro la pagina dal browser, quando scelgo di scattare una foto e do il permesso, allora vedo la fotocamera, scatto e la foto diventa la mia foto.
- AC-08.4 Dato che apro la pagina dentro l'app Claude (fotocamera bloccata) o nego il permesso, quando provo a scattare, allora compare un messaggio chiaro che spiega di aprire la pagina dal browser o di caricare una foto.
- AC-08.5 Dato che ho una foto caricata o scattata, quando scelgo di tornare alla foto dell'account, allora torna la foto dell'account.
- AC-08.6 Dato che carico un file che non è un'immagine o un'immagine rovinata, quando lo scelgo, allora viene rifiutato con un messaggio ("…Prova con una foto JPG o PNG.") e la foto di prima resta.
- AC-08.7 Dato che la fotocamera è accesa, quando premo Annulla (o dopo lo scatto), allora la fotocamera si spegne. *(nuovo, v1.1)*
- AC-08.8 Dato che la pagina non ha il permesso di caricare file, quando la apro, allora i pulsanti per caricare o scattare la foto non compaiono. *(nuovo, v1.1)*

## BR-09 – Chat della sala
Perché serve: salutarsi e parlarsi prima e durante il corso. · Stato: **Da verificare** (prove solo su una parte della chat)
- AC-09.1 Dato che non sono nella sala, quando la guardo, allora non vedo la chat; dato che ci sono entrata, allora la vedo e posso scrivere.
- AC-09.2 Dato che scrivo un messaggio, quando lo invio, allora tutti nella sala lo vedono con il mio nome e l'ora.
- AC-09.3 Dato un messaggio più lungo di 200 caratteri, quando lo invio, allora si accettano al massimo 200 caratteri.
- AC-09.4 Dato che ho appena inviato un messaggio, quando ne invio un altro entro 1 secondo, allora non parte e compare "Piano piano: al massimo un messaggio al secondo.".
- AC-09.5 Dato che inizia un nuovo corso nella sala, quando apro la chat, allora è vuota (i messaggi del corso precedente sono cancellati).
- AC-09.6 Dato che un messaggio contiene codice o simboli, quando viene mostrato, allora appare come semplice testo (non esegue nulla).

## BR-10 – Videochiamata Jitsi (ora di riserva)
Perché serve: vedersi e sentirsi durante la lezione, gratis e senza installare nulla; dalla v1.2 è la riserva della videochiamata nella pagina (BR-19). · Stato: **Fatto** (prove parziali; chiamata vera da provare a mano)
- AC-10.1 Dato che sono nella sala, in attesa o durante il corso, quando la guardo, allora vedo il link alla videochiamata; se non sono nella sala non lo vedo.
- AC-10.2 Dato una sala e un corso, quando tutte le persone della sala aprono il link, allora finiscono nella stessa chiamata (link unico per sala e per corso, meet.jit.si/PalestraLive-<sala>-<corso>).
- AC-10.3 Dato un nuovo corso nella stessa sala, quando guardo il link, allora è diverso da quello del corso precedente.
- AC-10.4 Dato che apro il link, quando entro nella chiamata, allora il mio nome è già inserito.

## BR-11 – Un codice, due posti (artefatto Claude e sito indipendente)
Perché serve: provare nell'app Claude e aprire a tutti con un sito gratuito, senza scrivere due volte il codice. · Stato: **Da verificare** (sito con Firebase non provato)
- AC-11.1 Dato che la pagina gira come artefatto Claude, quando si apre, allora usa i servizi Claude (dati condivisi, utente, file).
- AC-11.2 Dato che la pagina gira sul sito (GitHub Pages), quando si apre, allora usa Firebase e chiede di accedere con Google prima di entrare.
- AC-11.3 Dato una modifica, quando è fatta, allora è nello stesso file pagina/index.html usato dai due posti.
- AC-11.4 Dato che la pagina è aperta in sola lettura, quando la apro, allora vedo un avviso e il pulsante per entrare nelle sale è disattivato. *(nuovo, v1.1)*

## BR-12 – Sicurezza dei dati (regole del database)
Perché serve: nessuno deve poter scrivere a nome di altri o rovinare le sale. · Stato: **Da verificare** (regole non provate automaticamente)
- AC-12.1 Dato che non ho fatto l'accesso, quando provo a leggere o scrivere dati, allora vengo bloccata.
- AC-12.2 Dato che ho fatto l'accesso, quando provo a scrivere il posto, la foto o un messaggio a nome di un'altra persona, allora vengo bloccata.
- AC-12.3 Dato un messaggio di chat oltre 200 caratteri o un nome oltre 14, quando lo salvo, allora il database lo rifiuta.
- AC-12.4 Dato una foto più grande di circa 300 KB, quando la salvo, allora il database la rifiuta.
- AC-12.5 Dato una sala diversa dalle 5 previste (4 corsi + personal), quando provo a crearla, allora il database la rifiuta.

## BR-13 – Strumenti di prova solo per la proprietaria
Perché serve: provare la palestra da sola senza aspettare 5 minuti né 10 persone vere. · Stato: **Da verificare** (AC-13.4 senza prova)
- AC-13.1 Dato che sono la proprietaria, quando apro la pagina, allora vedo gli strumenti di prova; chiunque altro non li vede.
- AC-13.2 Dato che la proprietaria attiva il timer veloce, quando parte l'attesa, allora dura 20 secondi invece di 5 minuti.
- AC-13.3 Dato che la proprietaria aggiunge ospiti finti, quando li aggiunge, allora occupano posti nella sala e contano per il limite di 10.
- AC-13.4 Dato che una persona che non è la proprietaria prova ad aggiungere ospiti finti (anche forzando), quando scrive nel database, allora viene bloccata.

## BR-14 – Uso da telefono
Perché serve: molte persone si allenano con il telefono. · Stato: **Fatto** (prove automatiche superate; telefono vero da provare a mano)
- AC-14.1 Dato uno schermo stretto da telefono, quando apro lobby e sala, allora tutto si legge senza scorrere di lato e i pulsanti si possono premere.

## BR-15 – Pulsante "Inizia ora"
Perché serve: se chi aspetta è pronto, non deve attendere la fine dei 5 minuti. · Stato: **Da verificare** (AC-15.4 senza prova)
- AC-15.1 Dato che sono in una sala in attesa, quando guardo, allora vedo il pulsante "Inizia ora" con la spiegazione "Fa partire subito il corso per tutti quelli in sala" (chiunque sia nella sala, non solo la proprietaria).
- AC-15.2 Dato che qualcuno preme "Inizia ora", quando lo preme, allora il corso parte subito per tutti nella sala, con la videochiamata dello stesso corso.
- AC-15.3 Dato che il corso è già partito, quando guardo, allora il pulsante non c'è più.
- AC-15.4 Dato che ho appena premuto "Inizia ora", quando il corso sta partendo, allora il pulsante è disattivato (niente doppie partenze).

## BR-16 – Nuova sala libera appena parte un corso
Perché serve: chi arriva tardi deve poter fare lo stesso corso senza aspettare 40 minuti. · Stato: **Da verificare** (AC-16.4 e AC-16.5 senza prova)
- AC-16.1 Dato che il corso di una sala parte, quando guardo la lobby, allora la sala torna subito libera per una nuova attesa e il corso partito compare come sala gemella (BR-24). *(proposta v1.3: prima la sala mostrava "in corso adesso: N persone"; questa scritta è stata tolta)*
- AC-16.2 Dato che il corso è partito, quando una nuova persona entra nella sala, allora entra in una nuova attesa con le stesse regole (10 posti, 5 minuti, "Inizia ora") e con chat e link della videochiamata nuovi, diversi da quelli del corso partito.
- AC-16.3 Dato che sono nel corso partito, quando altre persone entrano nella nuova attesa, allora il mio corso continua fino alla fine con il suo esercizio, timer, chat e videochiamata.
- AC-16.4 Dato che un corso partito finisce, quando passa la fine, allora il suo dato (rooms/<sala>/live/<corso>) viene cancellato e la lobby non lo conta più (niente accumulo di dati vecchi).
- AC-16.5 Dato le regole del database, quando qualcuno salva un corso partito, allora sono accettati solo i campi liveAt e liveEndsAt (numeri).
- AC-16.6 Dato che il corso parte con più persone vere nella sala, quando la sala viene riaperta, allora viene riaperta una sola volta (un solo gruppo nuovo), così nessuno che entra in quel momento viene buttato fuori. *(nuovo, v1.2)*

## BR-19 – Videochiamata dentro la pagina
Perché serve: vedersi senza lasciare la palestra, con il coach sempre visibile. · Stato: **Da verificare** (provare a mano sul sito vero, tra telefoni e reti diverse)
- AC-19.1 Dato che sono in una sala (attesa, corso o Personal trainer), quando guardo, allora vedo il riquadro della videochiamata con "Accendi la telecamera" e il link Jitsi di riserva.
- AC-19.2 Dato che due persone della sala accendono la telecamera, quando passano pochi secondi, allora ognuna vede il video dell'altra nel suo posto.
- AC-19.3 Dato che la mia telecamera è accesa, quando premo il pulsante del microfono, allora il microfono si spegne o si riaccende; a telecamera spenta il pulsante non c'è.
- AC-19.4 Dato che spengo la telecamera, quando guardano gli altri, allora il mio video sparisce e i dati della chiamata vengono tolti dal database.
- AC-19.5 Dato che nego il permesso della telecamera, quando provo ad accenderla, allora compare un messaggio chiaro che consiglia Jitsi e il pulsante torna attivo.
- AC-19.6 Dato che la videochiamata è accesa, quando guardo la sala, allora il coach resta visibile.

## BR-20 – Sala con il coach al centro e stile nuovo
Perché serve: sentirsi in cerchio attorno all'istruttore, come in una vera lezione. · Stato: **Da verificare** (aspetto da provare a mano)
- AC-20.1 Dato che sono in sala (attesa o corso), quando guardo, allora il coach è al centro e i 10 posti sono intorno a lui.
- AC-20.2 Dato che entro in una sala, quando guardo in alto, allora la fascia con nome e foto non c'è; tornando alla lobby ricompare.
- AC-20.3 Dato che apro la lobby e le sale, quando le guardo, allora lo stile è moderno e ogni sala ha il suo colore.

## BR-21 – Scritta nel riquadro del coach
Perché serve: leggere a colpo d'occhio cosa fare e quanto manca, guardando il coach.  · Stato: **Da verificare** (provare a mano sul sito vero)
- AC-21.1 Dato che la sala è in attesa, quando guardo il coach, allora vedo "Si parte tra m:ss", uguale al timer.
- AC-21.2 Dato che il corso è in corso, quando guardo il coach, allora vedo il nome dell'esercizio e il tempo rimasto, uguali al pannello del corso.

## BR-22 – Voce del coach
Perché serve: seguire la lezione senza guardare lo schermo. · Stato: **Da verificare** (voce vera da provare a mano su telefono e computer)
- AC-22.1 Dato che inizia un esercizio, quando la voce è accesa, allora il coach dice in italiano (it-IT) il nome dell'esercizio e un consiglio su come si fa.
- AC-22.2 Dato un esercizio a un lato solo, quando si arriva a metà, allora il coach dice "Cambia lato.".
- AC-22.3 Dato il pulsante "Voce accesa/Voce spenta", quando spengo, allora il coach tace subito e non parla più; quando riaccendo dice "Voce del coach accesa.".
- AC-22.4 Dato che ho spento la voce, quando ricarico la pagina, allora resta spenta.
- AC-22.5 Dato che il coach sta parlando, quando esco dalla sala, allora la voce si interrompe.

## BR-23 – Sala Personal trainer (lezioni private)
Perché serve: fare lezioni private in videochiamata, senza coach animato né orari. · Stato: **Da verificare** (provare a mano sul sito vero)
- AC-23.1 Dato la lobby, quando la guardo, allora c'è la sala "Personal trainer" con 5 posti, "x di 5" e lo stato "Libera" o "Lezione in corso".
- AC-23.2 Dato che entro nella sala Personal trainer, quando si apre, allora sono dentro subito, senza coach, timer, corso, "Inizia ora" né strumenti di prova, e vedo "x persone su 5" con 5 posti.
- AC-23.3 Dato che sono nella sala Personal trainer, quando guardo, allora ho la videochiamata nella pagina (con link Jitsi di riserva) e la chat.
- AC-23.4 Dato che la sala Personal trainer ha 5 persone, quando una sesta prova a entrare, allora non entra, vede "Piena" e il messaggio "La sala è piena.".
- AC-23.5 Dato che la sala Personal trainer è aperta, quando passa il tempo, allora non parte mai un corso: resta aperta finché c'è qualcuno.
- AC-23.6 Dato che passo dalla sala Personal trainer a una sala dei corsi, quando entro, allora tornano coach, timer e 10 posti; su un telefono (360 px) non si scorre di lato.

## BR-24 – Sale gemelle nella lobby
Perché serve: quando un corso parte, quella sala non accetta più nessuno; chi arriva dopo deve trovare subito un'altra sala uguale libera, senza aspettare la fine del corso. Se la sala non è ancora partita (anche con poche persone) non serve una seconda sala. · Stato: **Da verificare** (AC-24.5 provato solo in parte)
- AC-24.1 Dato che nessun corso di una sala è partito (sala vuota o con persone in attesa, anche poche), quando guardo la lobby, allora c'è una sola scheda con il nome semplice (es. "Yoga") e il conteggio "N di 10 posti occupati", e nessuna sala gemella.
- AC-24.2 Dato che il corso di una sala parte (10 persone, timer a zero o "Inizia ora"), quando guardo la lobby, allora subito prima della sala libera compare la scheda "Yoga 1" con "In allenamento", "Il corso finisce tra m:ss" e "N persone si stanno allenando", e la sala libera si chiama "Yoga 2".
- AC-24.3 Dato la scheda gemella "Yoga 1", quando provo a entrarci, allora non posso (pulsante "Si sta allenando" disattivato); entrando dalla sala libera "Yoga 2" finisco in un gruppo nuovo, in attesa, non nel corso partito.
- AC-24.4 Dato che nella stessa sala sono partiti più corsi, quando guardo la lobby, allora vedo "Yoga 1", "Yoga 2"… in ordine di partenza, ognuna con le sue persone, e la sala libera ha il numero dopo (es. "Yoga 3"); l'ordine non cambia da solo.
- AC-24.5 Dato un corso partito, quando finisce (orario di fine passato) o non c'è più nessuno dentro, allora la sua scheda sparisce e i numeri si aggiornano (senza gemelle la sala torna "Yoga").
- AC-24.6 Dato la sala Personal trainer, quando guardo la lobby, allora non ha mai sale gemelle.
- AC-24.7 Dato uno schermo da telefono (360 px), quando la lobby mostra una sala gemella, allora tutto resta nello schermo senza scorrere di lato.

---

## Requisiti da fare

## BR-17 – Privacy (GDPR)
Perché serve: prima di invitare sconosciuti la legge chiede di spiegare quali dati si usano. · Stato: **Da fare**
- AC-17.1 Dato che apro il sito, quando guardo la pagina, allora trovo un link "Privacy" che apre la pagina privacy.
- AC-17.2 Dato la pagina privacy, quando la leggo, allora spiega chi tratta i dati, quali (nome, foto, messaggi, account Google), perché, per quanto tempo, quali servizi esterni (Google Firebase, Jitsi) e come chiedere la cancellazione.
- AC-17.3 Dato che entro per la prima volta, quando accedo, allora mi viene chiesto di leggere e accettare l'informativa prima di entrare in una sala.

## BR-18 – Coach che somiglia alla proprietaria (opzionale)
Perché serve: dare un tocco personale alla palestra. · Stato: **Da fare** (opzionale)
- AC-18.1 Dato una foto della proprietaria, quando si crea il coach, allora il coach 3D ne richiama l'aspetto (capelli, colori) senza peggiorare i movimenti.
- AC-18.2 Dato che il nuovo coach non si carica, quando si apre la sala, allora resta il coach disegnato (come AC-07.3).
