# Workshop 18/12/2026 – Coach realistico

Redatto da: l'architetto · Preparato il 17/12/2026 · Requisiti: BR-07 (coach 3D), BR-14 (telefono), BR-18 (coach personale)
Esito: *da compilare dopo la decisione → poi diventa ADR-11 in [decisioni.md](decisioni.md)*

## 1. Obiettivo
La proprietaria vuole un coach "il più vicino possibile a una persona, con definizione muscolare ben visibile",
ed esercizi chiari come nelle app di fitness migliori. Oggi il coach (`coach.json`) ha solo 2 animazioni
(`SambaDance`, `TPose`): **le pose dei 45 esercizi sono costruite dal codice**, non registrate da una persona.
Per questo sembrano poco definite. La soluzione è il **motion capture** (movimenti registrati da atleti veri con sensori).

## 2. Domande da decidere
1. Da dove prendiamo **i movimenti**? (Mixamo, pacchetto a pagamento, raccolte libere)
2. Da dove prendiamo **il corpo** (muscoli visibili)? (personaggio Mixamo, modello a pagamento, modello proprio)
3. Un solo coach per tutte le sale o un coach per sala (Mira, Rocco, Lena, Dario)? Ogni personaggio in più = più MB.
4. Fino a quanti MB accettiamo sul telefono? (proposta: massimo ~3 MB per coach)

## 3. Opzioni a confronto

| | A. Mixamo (Adobe) | B. Modello / pacchetto a pagamento | C. Raccolte motion capture libere |
|---|---|---|---|
| Cos'è | Sito gratuito di Adobe: personaggi già con scheletro + migliaia di animazioni da motion capture; fa anche lo scheletro automatico a un modello caricato | Personaggio atletico realistico e/o pacchetto di animazioni fitness (Fab, CGTrader, Superhive…); es. "100 Workout Animations No Equipment", pacchetto "Calisthenics" da 134 esercizi, compatibili con lo scheletro Mixamo | Animazioni CC0 o quasi libere: Quaternius Universal Animation Library (CC0, 120+ animazioni generiche), raccolta di RancidMilk dai dati CMU, pacchetti fitness gratuiti mensili di Anderson Rohr |
| Movimenti fitness | Buoni per HIIT/cardio/forza (jumping jack, squat, burpee, piegamenti…); **pochi o nessuno di yoga e pilates** (da verificare cercando) | I più completi per fitness; esistono pacchetti yoga | Pochi esercizi fitness; da verificare caso per caso |
| Muscoli visibili | **Limitati**: i personaggi Mixamo sono realistici ma "da videogioco", muscoli solo disegnati nella texture | **Sì**, se si sceglie un modello "athletic / muscular, rigged, PBR" | Personaggi semplici (stile low-poly) |
| Costo | 0 € (account Adobe gratuito) | Indicativo da ~20 a ~150 € per elemento (**non verificato**: dipende dal prodotto) | 0 € |
| Difficoltà | Bassa: si sceglie, si scarica, noi convertiamo | Media: controllare formato, scheletro e licenza prima di pagare | Media-alta: adattare allo scheletro, qualità variabile |
| Licenza | Uso commerciale dentro il prodotto senza obbligo di citare; **vietato ridistribuire i file grezzi** e usarli per addestrare IA | Dipende dal negozio: cercare "uso in app/giochi in tempo reale" | CC0 = libero; altre "libere tranne rivendita" |
| Rischi | Repo pubblico: i file scaricati non vanno messi tali e quali su GitHub; Adobe può cambiare le condizioni | Soldi spesi su un modello che non si adatta | Tempo perso, risultato non uniforme |

## 4. Raccomandazione
**Partire domani con A (Mixamo), in modo "ibrido" e a passi:**
1. **Prova pilota gratuita**: un personaggio Mixamo atletico + le animazioni di **10 esercizi HIIT/riscaldamento**
   (elenco sotto). Noi le uniamo in un unico file `.glb` compresso e le colleghiamo agli esercizi; gli esercizi senza
   animazione tengono la posa attuale. Così in 1–2 giorni si vede la differenza senza spendere.
2. Se il corpo Mixamo non basta per i muscoli: **comprare un solo modello atletico realistico** (opzione B, corpo),
   farlo "rigare" (dargli lo scheletro) gratis da Mixamo e riusare **le stesse animazioni**.
3. Per yoga e pilates, se Mixamo non ha i movimenti: valutare **un pacchetto fitness/yoga a pagamento compatibile Mixamo**
   oppure tenere per quelle pose il sistema attuale.

Perché: costo zero per partire, rischio minimo, e le animazioni Mixamo restano valide anche cambiando il corpo.

## 5. Cosa scaricare da Mixamo (domani, dal computer)

### 5.1 Preparazione
1. Vai su **mixamo.com** → accedi con un **Adobe ID** gratuito (non serve abbonamento Creative Cloud).
2. Scheda **Characters**: scegli **un** personaggio dal fisico atletico (provane 2–3 nell'anteprima). Da qui in poi
   **non cambiarlo**: tutte le animazioni devono essere scaricate con lo stesso personaggio selezionato (stesso scheletro).
3. Prepara una cartella **privata** sul computer, es. `Documenti/coach-mixamo/` (**non** dentro la cartella del progetto GitHub,
   che è pubblico).

### 5.2 Il personaggio (1 file)
Pulsante **Download** con il personaggio selezionato e nessuna animazione (oppure animazione "T-Pose"):
- Format: **FBX Binary (.fbx)**
- Pose: **T-pose**
- Skin: **With Skin**
- Nome file: `personaggio.fbx`

### 5.3 Le animazioni (1 file ciascuna)
Per ogni animazione: scheda **Animations** → cerca il nome → clic → regola le opzioni nel pannello a destra → **Download**:
- Format: **FBX Binary (.fbx)**
- Skin: **Without Skin** (lo scheletro basta, il corpo l'abbiamo già: file più piccoli)
- Frames per Second: **30**
- Keyframe Reduction: **none**
- Nel pannello a destra (non nella finestra di download): **In Place** spuntato per i movimenti che "camminano"
  o saltano in avanti (il coach deve restare fermo sul tappetino); "Overdrive" (velocità) a 50 = normale;
  "Mirror" solo se serve il lato opposto.
- Nome file: la parola dell'esercizio nel codice (colonna 1), es. `squat.fbx`.

**Prova pilota – 10 animazioni** (i nomi Mixamo sono termini di ricerca: **non ho potuto verificare** l'elenco
ufficiale; se non trovi il nome esatto scegli il più simile e annotalo):

| Esercizio nel codice | Nome in app | Cerca su Mixamo | In Place |
|---|---|---|---|
| `marcia` | Marcia sul posto | "marching" / "walking in place" | sì |
| `corsa` | Corsa leggera sul posto | "jogging" | sì |
| `jack` | Jumping jack | "jumping jacks" | sì |
| `squat` | Squat | "air squat" / "squat" | – |
| `affondi` | Affondi alternati | "lunge" | sì |
| `piegamenti` | Piegamenti | "push up" | – |
| `burpee` | Burpee | "burpee" | sì |
| `plank` | Plank | "plank" | – |
| `crunch` / `deadbug` | Crunch | "bicycle crunch" / "situps" | – |
| `recupero`, `respiro` | Recupero | "breathing idle" / "idle" | – |
| saluto in attesa | – | "waving" | – |

Dopo: cerca anche "stretching", "yoga", "pilates", "mountain climber", "arm circles", "bridge": annota cosa esiste.

### 5.4 Come ce li passi
Comprimi la cartella in un file `.zip` e caricalo nella sessione di Claude Code (o dove ti diremo). **Non** metterlo su GitHub.
Nel sito pubblicheremo solo il file finale convertito e compresso, legato all'app.

## 6. Come verificare la licenza (5 minuti)
1. Apri la **FAQ ufficiale Mixamo**: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html — cerca "royalty free",
   "commercial", "redistribute". Salva la pagina in PDF con la data di oggi.
2. Apri le **Condizioni aggiuntive Mixamo** (PDF Adobe del 23/06/2021):
   https://wwwimages2.adobe.com/content/dam/cc/en/legal/servicetou/Mixamo-Addl-Terms-en_US-20210623.pdf — controlla la
   clausola su IA/apprendimento automatico (vietato usare Mixamo per addestrare IA) e salva il PDF.
3. Verifica che non ci sia una versione più recente nelle Condizioni generali Adobe (aggiornate il 3/10/2025: le condizioni
   specifiche di un prodotto prevalgono su quelle generali).
4. Domande a cui la risposta deve essere "sì": uso in un'app/sito anche commerciale? senza citare Adobe? Domanda a cui deve
   essere "no": mettiamo a disposizione i file `.fbx` scaricabili così come sono?
5. Per un modello a pagamento: la licenza deve permettere l'uso "in app/giochi in tempo reale" e non essere "solo editoriale".
6. Da controllare anche: il modello attuale (`SambaDance`) sembra un personaggio Mixamo preso dagli esempi three.js → sostituirlo
   risolve il dubbio.

Cosa ho verificato e cosa no: le pagine Adobe e Firebase **non erano apribili** da questa sessione (rete bloccata);
le informazioni vengono da ricerche web (risultati e risposte nel forum ufficiale Adobe). Le condizioni vanno confermate
aprendo i link sopra dal computer.

## 7. Domande per la proprietaria
1. Un coach unico o uno diverso per ogni sala (più MB, più lavoro)?
2. Coach uomo, donna o tutti e due?
3. Va bene partire con un personaggio Mixamo e cambiare il corpo dopo, se i muscoli non bastano?
4. Budget massimo per un eventuale modello o pacchetto a pagamento? (es. 0 / 50 / 150 €)
5. Per yoga e pilates: meglio aspettare animazioni vere o tenere le pose attuali nel frattempo?
6. Peso massimo accettato sul telefono (proposta ~3 MB per coach)?

## 8. Fonti (consultate il 17/12/2026 tramite ricerca web)
- Forum Adobe, FAQ licenze Mixamo: https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775
- Condizioni aggiuntive Mixamo 2021: https://wwwimages2.adobe.com/content/dam/cc/en/legal/servicetou/Mixamo-Addl-Terms-en_US-20210623.pdf
- Forum Adobe, Mixamo e IA: https://community.adobe.com/questions-696/commercial-use-of-mixamo-characters-in-ai-generated-videos-grok-imagine-1656292
- Opzioni di download (FBX Binary, Without Skin, 30 fps, Keyframe Reduction none): https://docs.readyplayer.me/ready-player-me/integration-guides/unity/animations/loading-mixamo-animations
- "In Place" e "without skin": https://www.cs.umd.edu/class/spring2019/cmsc425/handouts/CMSC425Mixamo.pdf
- Raccolte libere: https://rancidmilk.itch.io/free-character-animations · https://80.lv/articles/get-these-free-mocap-fitness-workout-animations
- Pacchetti fitness compatibili Mixamo: https://forums.unrealengine.com/t/rbstudio-100-workout-animations-no-equipment/2693772 · https://www.fab.com/listings/0ea7586c-8832-4b78-b718-bf0f8ac58ce8
