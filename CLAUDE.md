# Palestra Live – regole del progetto

## Con l'utente
- Parla SEMPRE in italiano, in modo semplice: l'utente è principiante e non programma.
- Guidala un passo alla volta; quando serve un'azione sua (GitHub, Firebase…), spiega dove toccare e chiedi uno screenshot se si blocca.
- Le prove (tester) si aggiungono e si eseguono SOLO quando lo chiede lei: consumano token.
  Dopo una modifica fai solo il controllo veloce della sintassi dello script.

## Il progetto
- Palestra virtuale: sale da 10 persone, conto alla rovescia di 5 minuti (parte subito a 10 persone),
  coach 3D (SVG di riserva), foto profilo (account, caricata o scattata), chat della sala, videochiamata WebRTC
  dentro la pagina (STUN + ponte TURN Metered, credito gratuito, ricarica automatica spenta; Jitsi di riserva),
  sale gemelle nella lobby, sala Personal trainer (5 persone, solo video).
- Un solo codice, due posti:
  1. Artefatto Claude (slug ecf4b420-027f-417b-a948-2aa2368bd3aa, https://claude.ai/artifact/WG6iqiGw5BshCdPDFiFCos):
     usa i servizi Claude (db, user, assets).
  2. Sito indipendente: stesso file con un adattatore Firebase (primo <script> di pagina/index.html, attivo solo
     se window.claude manca). Firebase progetto `palestra-live`, piano Spark gratuito: Firestore + Authentication Google;
     le foto, piccole, salvate in Firestore (collezione photos), senza Storage.
     Regole del database in `firebase/firestore.rules` (vanno incollate a mano nella console).
     Proprietaria (strumenti di prova): documento config/owner con il campo uid, creato a mano.
     Pubblicazione: GitHub Pages con `.github/workflows/sito.yml`, che pubblica la cartella pagina/.
- Ogni modifica si fa UNA volta nel codice in `pagina/` e si porta in tutti e due i posti.
  Prima di modificare l'artefatto, controlla che la copia in `pagina/index.html` sia allineata con l'ultima versione
  (mcp__claude-artifacts__read_file); dopo ogni modifica aggiorna la copia e salvala su GitHub.
- Nell'app Claude la fotocamera è bloccata: funziona aprendo la pagina dal browser.

## Tester
- `tester/run-tests.js` (Playwright, servizi Claude finti); agente "Elisa" in `.claude/agents/tester.md`.
- Project manager "Giovanna": `.claude/agents/project-manager.md`; documenti in `docs/` (requisiti BR/AC, business, tracciabilità). Solo su richiesta.
- Architetto "Donato": `.claude/agents/architetto.md` (strategie; documento architetturale, decisioni, workshop e roadmap in `docs/architettura/`). Solo su richiesta.
- Esegui con output su file, non con pipe: `cd tester && node run-tests.js ../pagina/index.html > risultato.txt 2>&1`.
