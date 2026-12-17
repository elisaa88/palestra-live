# Palestra Live

Palestra virtuale con sale da 10 persone, conto alla rovescia di 5 minuti, coach animato,
foto profilo e videochiamata di gruppo (Jitsi Meet).

La pagina vera è un artefatto Claude: https://claude.ai/artifact/WG6iqiGw5BshCdPDFiFCos

## Cosa c'è in questa cartella

- `pagina/index.html` – una copia di sicurezza della pagina.
- `tester/run-tests.js` – il tester automatico: apre la pagina in più browser, come se fossero
  persone diverse, e controlla 24 casi di prova (sale, timer, foto, fotocamera, videochiamata, telefono…).
- `.claude/agents/tester.md` – le istruzioni dell'agente "tester" di Claude.

## Come si usa

1. Apri una nuova sessione di Claude Code e scegli questo archivio (`palestra-live`).
2. Scrivi a Claude: **"Fai girare il tester"**.
3. Claude scarica l'ultima versione della pagina, esegue le prove e ti spiega i risultati.

Per eseguire le prove a mano: `cd tester && node run-tests.js ../pagina/index.html`
(serve Node.js con Playwright).

Le prove usano servizi Claude finti: non provano il vero server, l'app sul telefono
né la vera chiamata Jitsi. Per quello servono le prove a mano.
