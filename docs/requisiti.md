# Palestra Live – Requisiti (BR) e criteri di accettazione (AC)

Redatto da: Giovanna (project manager) · Data: 18/12/2026 · Versione 1.4 (18/12/2026 sera: approvate dall'utente le 7 modifiche proposte in v1.2/v1.3; nuovi BR-25…BR-29 e BR-17 realizzato; nomi a 24 caratteri, uscita dopo 5 minuti, microfono spento all'inizio; prove T01–T74 tutte superate; vedi docs/tracciabilita.md)

Storico: v1.3 sale gemelle (BR-24) · v1.2 sala Personal trainer, videochiamata nella pagina · v1.1 prime correzioni.

Legenda stato: **Fatto** = c'è nel prodotto e tutti i suoi AC sono coperti da prove superate · **Da verificare** = c'è, ma almeno un AC
non è ancora provato, è provato solo in parte o la prova è fallita · **Da fare** = non c'è ancora.
Ogni AC si scrive come "Dato … quando … allora …" e deve poter essere controllato con una prova.

---

## BR-01 – Lobby con le sale e i coach
Perché serve: chi arriva deve capire subito quali corsi ci sono e sceglierne uno. · Stato: **Fatto** (alcune prove controllano solo in parte)
- AC-01.1 Dato che apro la pagina, quando vedo la lobby, allora trovo 5 sale: Yoga (coach Mira), HIIT (Rocco), Pilates (Lena), Stretching (Dario) e Personal trainer (vedi BR-23), ognuna con una breve descrizione. *(approvato v1.4: prima erano 4 sale)*
- AC-01.2 Dato che sono nella lobby, quando guardo una sala, allora vedo "N di 10 posti occupati" e lo stato (Libera, In attesa, Si parte); i corsi già partiti si vedono nelle sale gemelle (BR-24). *(approvato v1.4: prima diceva "vuota, in attesa, corso in corso")*
- AC-01.3 Dato che sono nella lobby, quando apro una sala, allora vedo il suo coach e posso entrare o tornare alla lobby.

## BR-02 – Nome utente obbligatorio
Perché serve: gli altri devono sapere chi c'è nella sala. · Stato: **Da verificare** (AC-02.3 senza prova; AC-02.2 provato in parte)
- AC-02.1 Dato che il campo nome è vuoto, quando provo a entrare in una sala, allora non entro e compare il messaggio "Scrivi il tuo nome per entrare.".
- AC-02.2 Dato che scrivo un nome più lungo di 24 caratteri, quando entro, allora il nome viene tagliato a 24 caratteri e agli altri (posti e chat) si mostrano al massimo 24 caratteri. *(modificato v1.4: prima 14 caratteri)*
- AC-02.3 Dato che ho già scritto il nome, quando ricarico la pagina, allora il nome è ancora lì.
- AC-02.4 Dato che un nome contiene codice HTML, quando viene mostrato agli altri, allora appare come semplice testo e non esegue nulla. *(nuovo, v1.1)*

## BR-03 – Sale da 10 posti
Perché serve: gruppi piccoli, come una vera lezione. · Stato: **Da verificare** (AC-03.4 provato solo in parte)
- AC-03.1 Dato che un gruppo in attesa arriva a 10 persone, quando entra la decima, allora il corso parte per quelle 10 e la sala torna subito libera: chi arriva dopo entra in un gruppo nuovo e non resta fuori. *(approvato v1.4: "La sala è piena." vale solo per la sala Personal trainer, AC-23.4)*
- AC-03.2 Dato che sono in una sala, quando ci sono altre persone, allora vedo l'elenco con nome e foto di ognuno.
- AC-03.3 Dato che sono in una sala, quando premo "Esci", allora il mio posto si libera e gli altri vedono una persona in meno.
- AC-03.4 Dato che una persona chiude la pagina o non manda segnali per 5 minuti, quando passa quel tempo, allora non conta più nella sala e il posto si libera (un orario "visto" nel futuro non tiene il posto). *(modificato v1.4: prima 90 secondi; la pagina manda un segnale ogni minuto in attesa e ogni 2 minuti nel corso, BR-28)*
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

## BR-10 – Videochiamata Jitsi (riserva)
Perché serve: vedersi e sentirsi gratis anche quando la videochiamata nella pagina (BR-19) non funziona. *(approvato v1.4: Jitsi è la riserva della videochiamata nella pagina)* · Stato: **Fatto** (prove parziali; chiamata vera da provare a mano)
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
- AC-12.3 Dato un messaggio di chat oltre 200 caratteri o un nome oltre 24, quando lo salvo, allora il database lo rifiuta. *(modificato v1.4: prima 14)*
- AC-12.4 Dato una foto più grande di circa 300 KB, quando la salvo, allora il database la rifiuta.
- AC-12.5 Dato una sala diversa dalle 5 previste (4 corsi + personal), quando provo a crearla, allora il database la rifiuta. *(approvato v1.4)*
- Altre regole (cancellazioni, orari, sala Personal trainer): vedi AC-28.8 e AC-29.6.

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
Perché serve: chi arriva tardi deve poter fare lo stesso corso senza aspettare 40 minuti. · Stato: **Da verificare** (AC-16.4 in parte, AC-16.5 senza prova)
- AC-16.1 Dato che il corso di una sala parte, quando guardo la lobby, allora la sala torna subito libera per una nuova attesa e il corso partito compare come sala gemella (BR-24). *(approvato v1.4: tolta la scritta "in corso adesso: N persone")*
- AC-16.2 Dato che il corso è partito, quando una nuova persona entra nella sala, allora entra in una nuova attesa con le stesse regole (10 posti, 5 minuti, "Inizia ora") e con chat e link della videochiamata nuovi, diversi da quelli del corso partito.
- AC-16.3 Dato che sono nel corso partito, quando altre persone entrano nella nuova attesa, allora il mio corso continua fino alla fine con il suo esercizio, timer, chat e videochiamata.
- AC-16.4 Dato che un corso partito è finito, quando passa la fine, allora la lobby non lo conta più e il suo dato (rooms/<sala>/live/<corso>) viene cancellato dalla prossima persona che entra in quella sala (niente accumulo di dati vecchi). *(precisato v1.4: la cancellazione la fa la pulizia di BR-28)*
- AC-16.5 Dato le regole del database, quando qualcuno salva un corso partito, allora sono accettati solo i campi liveAt e liveEndsAt (numeri).
- AC-16.6 Dato che il corso parte con più persone vere nella sala, quando la sala viene riaperta, allora viene riaperta una sola volta (un solo gruppo nuovo), così nessuno che entra in quel momento viene buttato fuori. Vale anche con il database lento (al massimo 2 scritture, un solo gruppo nuovo). *(approvato v1.4)*

## BR-19 – Videochiamata dentro la pagina
Perché serve: vedersi senza lasciare la palestra, con il coach sempre visibile. · Stato: **Da verificare** (provare a mano sul sito vero, tra telefoni e reti diverse)
- AC-19.1 Dato che sono in una sala (attesa, corso o Personal trainer), quando guardo, allora vedo il riquadro della videochiamata con "Accendi la telecamera" e il link Jitsi di riserva.
- AC-19.2 Dato che due persone della sala accendono la telecamera, quando passano pochi secondi, allora ognuna vede il video dell'altra nel suo posto.
- AC-19.3 Dato che la mia telecamera è accesa, quando premo il pulsante del microfono, allora il microfono si spegne o si riaccende; a telecamera spenta il pulsante non c'è.
- AC-19.7 Dato che accendo la telecamera, quando parte il video, allora il microfono è spento ("Accendi il microfono"), così la voce della coach non fa eco; lo accendo io con "Micro". *(nuovo v1.4)*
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
- AC-22.3 Dato il pulsante della voce ("Voce accesa/Voce spenta", scritta breve "Silenzia/Riattiva", BR-26), quando spengo, allora il coach tace subito e non parla più; quando riaccendo dice "Voce del coach accesa.".
- AC-22.4 Dato che ho spento la voce, quando ricarico la pagina, allora resta spenta.
- AC-22.5 Dato che il coach sta parlando, quando esco dalla sala, allora la voce si interrompe.

## BR-23 – Sala Personal trainer (lezioni private)
Perché serve: fare lezioni private in videochiamata, senza coach animato né orari. · Stato: **Da verificare** (provare a mano sul sito vero)
- AC-23.1 Dato la lobby, quando la guardo, allora c'è la sala "Personal trainer" con 5 posti, "x di 5" e lo stato "Libera" o "Lezione in corso".
- AC-23.2 Dato che posso entrare nella sala Personal trainer (invito o proprietaria, BR-29), quando si apre, allora sono dentro subito, senza coach, timer, corso, "Inizia ora" né strumenti di prova, e vedo "x persone su 5" con 5 posti.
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

## BR-17 – Privacy (GDPR), età e avviso medico
Perché serve: la legge chiede di spiegare quali dati si usano; chi si allena deve sapere che lo fa sotto la sua responsabilità. · Stato: **Da verificare** (AC-17.8 aperto: nome ed email del titolare; AC-17.2 provato in parte)
- AC-17.1 Dato che sono nella lobby, quando premo "Privacy e avviso medico" in fondo alla pagina, allora si apre la finestra "Privacy"; "Chiudi" o il tasto Esc la chiudono.
- AC-17.2 Dato la finestra "Privacy", quando la leggo, allora spiega: titolare e contatto, quali dati (accesso, nome, foto, presenza, chat, video e audio non registrati), perché (base giuridica), per quanto tempo, a chi arrivano (Google Firebase e Fonts, GitHub, Metered, Anthropic, Jitsi), i diritti e il Garante, l'età minima di 18 anni e l'avviso medico.
- AC-17.3 Dato che entro per la prima volta, quando premo "Entra" su una sala, allora compare "Prima di entrare" con 3 spunte (ho almeno 18 anni; ho letto l'avviso medico; ho letto la privacy) e "Accetto ed entro" resta spento finché non ci sono tutte e 3; con "Annulla" non entro e non prendo posto.
- AC-17.4 Dato le 3 spunte, quando premo "Accetto ed entro", allora entro nella sala scelta, il consenso viene ricordato (pl-consent=v1) e dopo il ricaricamento non viene più chiesto.
- AC-17.5 Dato la finestra "Prima di entrare", quando premo la parola "privacy", allora la privacy si apre sopra il consenso (senza spuntare la casella) e Esc chiude solo la privacy.
- AC-17.6 Dato che premo "Cancella i miei dati" e confermo, quando finisce, allora spariscono i miei posti, i miei messaggi e i miei segnali video in tutte le sale, la foto caricata, people/passes/accounts e i dati nel browser (nome, voce, invito, consenso); i dati degli altri restano; esco dall'account.
- AC-17.7 Dato che premo "Cancella i miei dati", quando annullo la conferma, allora non viene cancellato niente e il pulsante torna attivo.
- AC-17.8 Dato l'informativa, quando la leggo, allora il titolare ha un nome reale e un'email di contatto. *(aperto: oggi c'è "Administrator di Palestra Live" e l'email manca; va bene per amici e conoscenti, serve prima di aprire il sito a sconosciuti)*

## BR-25 – Barra dei comandi in basso e chat a pannello
Perché serve: sul telefono i comandi devono stare sempre sotto il pollice, come in un'app di videochiamata, senza che la chat copra la sala. · Stato: **Da verificare** (contatore dei non letti senza prova)
- AC-25.1 Dato che sono in una sala (attesa o corso), quando guardo, allora in basso c'è la barra dei comandi; nella lobby e con "Corso finito" non c'è.
- AC-25.2 Dato la barra, quando la guardo, allora ha Video, Micro (solo a telecamera accesa), Inizia (solo in attesa), Chat (solo su schermi stretti) ed Esci, ognuno con una scritta breve.
- AC-25.3 Dato uno schermo più stretto di 1000 px, quando entro, allora la chat è chiusa; "Chat" la apre come pannello sopra la barra e "Chiudi la chat" (o la X) la chiude. Su schermi da 1000 px in su la chat è sempre aperta nella colonna a destra e il pulsante "Chat" non c'è.
- AC-25.4 Dato che la chat è chiusa, quando gli altri scrivono, allora sul pulsante "Chat" compare il numero di messaggi non letti (al massimo "9+"); i miei messaggi non contano; aprendo la chat il numero sparisce.

## BR-26 – Coach che accompagna tutto l'esercizio
Perché serve: come un vero istruttore, la coach guida, corregge e motiva per tutta la durata, non solo all'inizio. · Stato: **Da verificare** (frasi durante l'esercizio senza prova; voce vera da provare a mano)
- AC-26.1 Dato un esercizio in corso con la voce accesa, quando finisce la presentazione, allora la coach dice una frase adatta al tipo di esercizio (respiro, cardio, forza, yoga, stretching, scioglimento, recupero) ogni 5–9 secondi, con consigli tecnici per gli esercizi più difficili (es. squat, plank); non parla sopra "Cambia lato." né negli ultimi 4 secondi.
- AC-26.2 Dato un esercizio cardio o di forza di almeno 25 secondi, quando mancano 10 e 3 secondi, allora la coach dice "Ultimi dieci secondi, dai tutto!" e "Tre, due, uno… grande!".
- AC-26.3 Dato che entro (o ricarico) a esercizio già iniziato da più di 4 secondi, quando guardo, allora la coach non ripete la presentazione e aspetta l'esercizio dopo.
- AC-26.4 Dato il riquadro della coach, quando guardo, allora il pulsante della voce sta dentro il riquadro con la scritta breve "Silenzia" (voce accesa) o "Riattiva" (voce spenta); sul telefono (360 px) è alto almeno 40 px.

## BR-27 – Ponte video (TURN Metered)
Perché serve: su alcune reti (aziendali, alcuni operatori mobili) il collegamento diretto è bloccato e le persone non si vedono. · Stato: **Da verificare** (solo prova a mano tra reti diverse)
- AC-27.1 Dato la videochiamata nella pagina, quando si collega, allora prova prima il collegamento diretto (STUN) e, se la rete lo blocca, passa dal ponte TURN di Metered (porta 80 e 443 sicura).
- AC-27.2 Dato due persone su reti che bloccano il collegamento diretto (es. telefono in 4G e Wi-Fi aziendale), quando accendono la telecamera, allora si vedono lo stesso.

## BR-28 – Affidabilità, meno letture e pulizia dei dati (correzioni di Donato)
Perché serve: restare nel piano gratuito di Firebase, non lasciare dati personali vecchi e non far bloccare la pagina per dati strani o rete instabile. · Stato: **Da verificare** (AC-28.1, AC-28.2, AC-28.3 senza prova; AC-28.8 solo con emulatore o a mano)
- AC-28.1 Dato che sono nella lobby, quando la pagina è aperta, allora non ascolta chat e segnali video di nessuna sala; dentro una sala ascolta solo quelli della sua sala.
- AC-28.2 Dato che sono in una sala, quando passa il tempo, allora la pagina manda il segnale "ci sono" ogni minuto in attesa e ogni 2 minuti nel corso, e subito quando torno sulla pagina.
- AC-28.3 Dato che entro in una sala, quando la pagina si collega, allora cancella: i miei messaggi dei corsi finiti (e quelli più vecchi di 2 ore; la proprietaria tutti quelli dei corsi finiti), i dati dei corsi finiti, i posti senza segnali da più di 10 minuti (non gli ospiti di prova) e i miei segnali video dei corsi vecchi.
- AC-28.4 Dato dati strani nel database (nome numerico, orari nel futuro, orari di fine mancanti, "bot" su un posto normale, corso chiamato "constructor"), quando apro la lobby o la sala, allora niente "NaN", niente errori, il timer scende e nessuna sala resta bloccata.
- AC-28.5 Dato che il primo della fila è un "fantasma" (pagina chiusa), quando il timer finisce, allora dopo circa 10 secondi fa partire il corso la persona successiva.
- AC-28.6 Dato che un ascolto del database si interrompe, quando succede, allora compare "riprovo…", l'ascolto riparte da solo e l'avviso sparisce (resta però l'avviso "solo in lettura" se c'era).
- AC-28.7 Dato errori ripetuti nella pagina, quando arrivano a 5, allora compare una sola volta "Qualcosa non va" e si può continuare a usare la pagina.
- AC-28.8 Dato le regole del database, quando qualcuno prova a disturbare, allora: un posto si cancella solo da sé, dalla proprietaria o se abbandonato da più di 10 minuti; un messaggio solo da chi l'ha scritto, dalla proprietaria o se ha più di 2 ore; un corso solo se è finito; una sala mai; gli orari devono essere vicini ad adesso (±10 minuti) e un corso dura al massimo 45 minuti; i segnali video li toccano solo le due persone collegate.

## BR-29 – Sala Personal trainer solo su invito
Perché serve: le lezioni private devono restare private: entrano solo i clienti invitati e la proprietaria. · Stato: **Da verificare** (regole del database da provare con emulatore o a mano)
- AC-29.1 Dato che non ho un invito e non sono la proprietaria, quando guardo la sala Personal trainer nella lobby, allora il pulsante dice "Solo su invito" ed è spento, con "Entra con il link del tuo personal trainer"; non posso entrare.
- AC-29.2 Dato un link d'invito valido (…/#invito=<codice>), quando lo apro, allora il codice viene ricordato, l'indirizzo si pulisce, viene salvato il mio pass (passes/<uid>) e posso entrare; un codice non valido non viene salvato.
- AC-29.3 Dato che sono la proprietaria, quando guardo la sala Personal trainer, allora entro sempre, senza bisogno di invito.
- AC-29.4 Dato gli strumenti della proprietaria, quando li apro, allora vedo il link d'invito (https://elisaa88.github.io/palestra-live/#invito=<codice>) con "Copia il link"; nessun'altra persona lo vede.
- AC-29.5 Dato il link d'invito, quando la proprietaria preme "Crea un link nuovo" e conferma, allora nasce un codice nuovo, il vecchio viene cancellato e chi ha il vecchio link non entra più; con "Annulla" non cambia nulla.
- AC-29.6 Dato le regole del database, quando chi non ha un invito valido prova a scrivere nella sala Personal trainer (posto, chat, stato della sala), allora viene bloccato; gli inviti li vede e crea solo la proprietaria.

---

## Requisiti da fare

## BR-18 – Coach che somiglia alla proprietaria (opzionale)
Perché serve: dare un tocco personale alla palestra. · Stato: **Da fare** (opzionale)
- AC-18.1 Dato una foto della proprietaria, quando si crea il coach, allora il coach 3D ne richiama l'aspetto (capelli, colori) senza peggiorare i movimenti.
- AC-18.2 Dato che il nuovo coach non si carica, quando si apre la sala, allora resta il coach disegnato (come AC-07.3).
