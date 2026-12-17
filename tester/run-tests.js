// Tester automatico per Palestra Live.
// Apre la pagina in più browser (una "persona" per browser) con finti servizi Claude
// (database condiviso, utente, caricamento foto) e controlla i casi di prova.
// Uso: node run-tests.js [percorso/index.html]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const HTML = fs.readFileSync(process.argv[2] || path.join(__dirname, "index.html"), "utf8");
const ORIGIN = "http://localhost:5599"; // localhost = contesto sicuro, serve per la fotocamera
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

// ---------- database condiviso finto ----------
const store = {}; // path -> data
let pages = [];
let broadcastDelay = 0; // ms: ritarda l'arrivo dei dati dal database (solo in alcune prove)
function broadcast() {
  const snap = JSON.stringify(store);
  if (broadcastDelay) { setTimeout(() => sendSnap(snap), broadcastDelay); return; }
  sendSnap(snap);
}
function sendSnap(snap) {
  for (const p of pages) if (!p.isClosed()) p.evaluate((s) => window.__onStore && window.__onStore(JSON.parse(s)), snap).catch(() => {});
}

const MOCK = ({ uid, name, owner, canWrite, assets, avatar }) => {
  let st = {};
  const docL = [], colL = [];
  const fire = () => {
    docL.forEach(([p, fn]) => fn({ exists: p in st, data: () => (st[p] ? JSON.parse(JSON.stringify(st[p])) : undefined) }));
    colL.forEach(([c, fn]) => {
      const docs = Object.keys(st).filter((k) => k.startsWith(c + "/") && !k.slice(c.length + 1).includes("/"))
        .map((k) => ({ id: k.slice(c.length + 1), data: () => JSON.parse(JSON.stringify(st[k])) }));
      fn({ docs });
    });
  };
  window.__onStore = (s) => { st = s; setTimeout(fire, 0); };
  const w = (op, p, d) => window.__write(op, p, d === undefined ? null : JSON.stringify(d)).then((r) => { if (r) throw new Error(r); });
  const db = {
    doc: (p) => ({
      set: (d) => w("set", p, d), update: (d) => w("update", p, d), delete: () => w("delete", p),
      onSnapshot: (fn) => { docL.push([p, fn]); setTimeout(fire, 0); return () => {}; },
    }),
    collection: (c) => ({ onSnapshot: (fn) => { colL.push([c, fn]); setTimeout(fire, 0); return () => {}; } }),
  };
  const svg = (n) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#888"/><text x="12" y="27">${n[0]}</text></svg>`);
  const me = { id: uid, name, avatarUrl: avatar || svg(name || "?"), color: "#888", email: null, isOwner: owner, canEdit: owner };
  const user = {
    id: async () => uid, isOwner: async () => owner, canEdit: async () => owner,
    can: async (c) => (c === "data.write" ? canWrite : false), me: async () => me,
    profiles: async (ids) => { const o = {}; [].concat(ids).forEach((i) => (o[i] = { id: i, name: "P-" + i, avatarUrl: "/_blob/acct" + i.replace(/\W/g, "").padEnd(10, "x"), color: "#888", isMe: i === uid })); return o; },
  };
  let n = 0;
  const assetsApi = assets ? {
    upload: async (b) => { window.__uploads = (window.__uploads || 0) + 1; const id = ("up" + uid + "x" + (++n)).replace(/\W/g, "").padEnd(32, "0").slice(0, 32); return { id, url: "/_blob/" + id, sizeBytes: b.size, contentType: b.type }; },
    delete: async (id) => { (window.__deleted = window.__deleted || []).push(id); return { deleted: true }; },
    list: async () => ({ assets: [], usage: {} }),
  } : null;
  window.claude = { use: async (k) => ({ db, user, assets: assetsApi }[k] ?? null) };
};

async function newPerson(browser, opts) {
  const ctxOpts = { viewport: opts.viewport || { width: 900, height: 900 } };
  if (opts.camera) ctxOpts.permissions = ["camera"];
  const ctx = await browser.newContext(ctxOpts);
  if (opts.clock) await ctx.clock.install();
  await ctx.route("**/*", (r) => {
    const u = r.request().url();
    if (u.startsWith(ORIGIN + "/_blob/")) return r.fulfill({ body: PNG, contentType: "image/png" });
    if (u.startsWith(ORIGIN)) return r.fulfill({ body: HTML, contentType: "text/html" });
    return r.abort();
  });
  await ctx.exposeBinding("__write", (_s, op, p, d) => {
    const data = d == null ? null : JSON.parse(d);
    if (op === "set") store[p] = data;
    else if (op === "update") { if (!(p in store)) return "not-found"; Object.assign(store[p], data); }
    else if (op === "delete") delete store[p];
    broadcast();
    return null;
  });
  const cfg = { uid: opts.uid, name: opts.name || "", owner: !!opts.owner, canWrite: opts.canWrite ?? true, assets: opts.assets ?? true, avatar: opts.avatar };
  await ctx.addInitScript(MOCK, cfg);
  if (opts.denyCamera) await ctx.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("blocked", "NotAllowedError")); });
  const page = await ctx.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) page.errors.push(m.text()); });
  pages.push(page);
  await page.goto(ORIGIN + "/");
  await page.evaluate((s) => window.__onStore(JSON.parse(s)), JSON.stringify(store));
  await page.waitForTimeout(400);
  return page;
}

function reset() { for (const k of Object.keys(store)) delete store[k]; }
const results = [];
async function test(id, title, fn) {
  if (process.env.ONLY && !process.env.ONLY.split(",").includes(id)) return;
  console.log("... " + id);
  const t0 = Date.now();
  try { await fn(); results.push({ id, title, ok: true }); console.log(`PASS ${id} ${title}`); }
  catch (e) { results.push({ id, title, ok: false, err: String(e.message || e).split("\n")[0] }); console.log(`FAIL ${id} ${title}\n     -> ${String(e.message || e).split("\n")[0]}`); }
  finally { broadcastDelay = 0; for (const p of pages) await p.context().close().catch(() => {}); pages = []; reset(); }
}
function expect(cond, msg) { if (!cond) throw new Error(msg); }
const txt = (p, s) => p.locator(s).first().innerText();
const vis = (p, s) => p.locator(s).first().isVisible();
async function enter(p, roomIdx = 0) { await p.locator("#grid .card .btn").nth(roomIdx).click(); await p.waitForTimeout(500); }

(async () => {
  const browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });

  await test("T01", "La lobby si apre con 4 sale e nessun errore", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    expect((await p.locator("#grid .card").count()) === 4, "non ci sono 4 sale");
    expect(await p.locator("#notice").isHidden(), "c'è un avviso: " + (await txt(p, "#notice")));
    expect(p.errors.length === 0, "errori: " + p.errors.join(" | "));
  });

  await test("T02", "Nome e foto presi dall'account", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa Rossi Bianchi Verdi" });
    const v = await p.inputValue("#name");
    expect(v === "Elisa Rossi Bi", "nome atteso troncato a 14, trovato '" + v + "'");
    expect(await vis(p, "#myPhoto"), "la foto in alto non si vede");
    expect((await p.getAttribute("#myPhoto", "src")).startsWith("data:image/svg"), "la foto non è quella dell'account");
  });

  await test("T03", "Senza nome non si entra", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "" });
    await enter(p);
    expect(await p.locator("#room").isHidden(), "è entrata senza nome");
    expect((await txt(p, "#toast")).includes("nome"), "nessun messaggio sul nome");
  });

  await test("T04", "Entrare: timer 5:00 e il mio posto con la mia foto", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    await enter(p);
    expect(await vis(p, "#room"), "la sala non si apre");
    const c = await txt(p, "#wClock");
    expect(/^4:5\d|^5:00/.test(c), "timer inatteso: " + c);
    expect(await p.locator(".seat.me .tile img").count() === 1, "nel mio posto non c'è la foto");
    expect((await txt(p, "#wCount")).startsWith("1 di 10"), "conteggio errato");
  });

  await test("T05", "Due persone nella stessa sala si vedono, con la foto", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco" });
    await enter(a); await enter(b);
    await a.waitForTimeout(6000); // le foto degli altri si aggiornano ogni 5 s
    expect((await txt(a, "#wCount")).startsWith("2 di 10"), "A non vede B");
    expect((await txt(b, "#wCount")).startsWith("2 di 10"), "B non vede A");
    const srcs = await a.locator(".seat.on .tile img").evaluateAll((l) => l.map((i) => i.getAttribute("src")));
    expect(srcs.length === 2, "A vede " + srcs.length + " foto invece di 2");
    expect(srcs.some((s) => s.includes("acctu_b") || s.includes("acctub")), "A non vede la foto dell'account di B");
    const t1 = await txt(a, "#wClock"), t2 = await txt(b, "#wClock");
    expect(Math.abs(parseInt(t1.split(":")[1]) - parseInt(t2.split(":")[1])) <= 1, `timer diversi ${t1} vs ${t2}`);
  });

  await test("T06", "Uscire libera il posto per gli altri", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco" });
    await enter(a); await enter(b);
    await b.click("#leave2"); await a.waitForTimeout(500);
    expect(await vis(b, "#lobby"), "B non torna alla lobby");
    expect((await txt(a, "#wCount")).startsWith("1 di 10"), "A vede ancora B: " + (await txt(a, "#wCount")));
  });

  await test("T07", "Caricare una foto: cambia ovunque; ripristino foto account", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco" });
    await enter(a); await enter(b);
    expect(await vis(a, "#changePhoto"), "manca 'Carica una tua foto'");
    await a.setInputFiles("#photoFile", { name: "me.png", mimeType: "image/png", buffer: PNG });
    await a.waitForTimeout(1200);
    const src = await a.getAttribute("#myPhoto", "src");
    expect(src.startsWith("/_blob/"), "la foto in alto non è cambiata: " + src);
    expect((await txt(a, "#changePhoto")) === "Cambia foto", "il link non dice 'Cambia foto'");
    expect(await vis(a, "#resetPhoto"), "manca 'Usa la foto dell'account'");
    await b.waitForTimeout(500);
    const bs = await b.locator(".seat.on .tile img").evaluateAll((l) => l.map((i) => i.getAttribute("src")));
    expect(bs.includes(src), "B non vede la nuova foto di A");
    await a.click("#resetPhoto"); await a.waitForTimeout(600);
    expect((await a.getAttribute("#myPhoto", "src")).startsWith("data:"), "il ripristino non torna alla foto account");
    expect((await a.evaluate(() => window.__deleted || [])).length === 1, "la foto vecchia non è stata cancellata");
  });

  await test("T08", "Un file che non è un'immagine viene rifiutato con un messaggio", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    await a.setInputFiles("#photoFile", { name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
    await a.waitForTimeout(400);
    expect((await txt(a, "#toast")).includes("immagine"), "nessun messaggio chiaro");
    expect((await a.evaluate(() => window.__uploads || 0)) === 0, "ha caricato comunque il file");
  });

  await test("T09", "Immagine rovinata: messaggio chiaro, nessun caricamento", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    await a.setInputFiles("#photoFile", { name: "rotta.jpg", mimeType: "image/jpeg", buffer: Buffer.from("non sono una foto") });
    await a.waitForTimeout(800);
    expect((await txt(a, "#toast")).includes("leggere"), "messaggio: " + (await txt(a, "#toast")));
    expect((await a.evaluate(() => window.__uploads || 0)) === 0, "ha caricato un file rotto");
  });

  await test("T10", "Senza permesso di caricare: niente pulsanti foto", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", assets: false });
    expect(!(await vis(a, "#changePhoto")) && !(await vis(a, "#snapPhoto")), "i pulsanti foto si vedono lo stesso");
  });

  await test("T11", "Fotocamera bloccata (app Claude): messaggio + 'Scegli una foto'", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", denyCamera: true });
    await a.click("#snapPhoto"); await a.waitForTimeout(500);
    expect((await txt(a, "#camMsg")).includes("browser"), "messaggio: " + (await txt(a, "#camMsg")));
    expect(await vis(a, "#camPick"), "manca 'Scegli una foto'");
    await a.click("#camClose");
    expect(await a.locator("#cam").isHidden(), "la finestra non si chiude");
  });

  await test("T12", "Fotocamera permessa (browser): scatto e caricamento", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", camera: true });
    await a.click("#snapPhoto"); await a.waitForTimeout(2000);
    expect(await vis(a, "#camShoot"), "il pulsante Scatta non compare: " + (await txt(a, "#camMsg")));
    await a.click("#camShoot"); await a.waitForTimeout(1200);
    expect(await a.locator("#cam").isHidden(), "la finestra non si chiude dopo lo scatto");
    expect((await a.getAttribute("#myPhoto", "src")).startsWith("/_blob/"), "lo scatto non è diventato la foto");
    expect(await a.evaluate(() => !document.querySelector("#camVideo").srcObject), "la fotocamera resta accesa");
  });

  await test("T13", "Annulla mentre la fotocamera è accesa la spegne", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", camera: true });
    await a.click("#snapPhoto"); await a.waitForTimeout(1500);
    await a.click("#camClose"); await a.waitForTimeout(300);
    expect(await a.evaluate(() => !document.querySelector("#camVideo").srcObject), "la fotocamera resta accesa");
  });

  await test("T14", "Strumenti di prova solo per la proprietaria", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
    const g = await newPerson(browser, { uid: "u_g", name: "Ospite" });
    expect(await vis(o, "#ownerTools"), "la proprietaria non vede gli strumenti");
    expect(!(await vis(g, "#ownerTools")), "un ospite vede gli strumenti di prova");
  });

  await test("T15", "Sala piena (10): il corso parte subito e compare la videochiamata", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
    await enter(o, 1);
    await o.click("#fillBots"); await o.waitForTimeout(3500);
    expect(await vis(o, "#stageLive"), "il corso non è partito");
    expect(await vis(o, "#callLink"), "manca 'Entra in videochiamata'");
    const href = await o.getAttribute("#callLink", "href");
    expect(/^https:\/\/meet\.jit\.si\/PalestraLive-hiit-[a-z0-9]+#userInfo\.displayName=%22Elisa%22/.test(href), "link strano: " + href);
    expect((await o.getAttribute("#callLink", "target")) === "_blank", "non si apre in un'altra scheda");
  });

  await test("T16", "Con la sala piena un'altra persona non può entrare", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
    const g = await newPerson(browser, { uid: "u_g", name: "Luca" });
    await enter(o, 0); await o.click("#fillBots"); await g.waitForTimeout(3000);
    const b = g.locator("#grid .card .btn").nth(0);
    expect(await b.isDisabled(), "il pulsante Entra è ancora attivo: " + (await b.innerText()));
  });

  await test("T17", "Videochiamata: ogni sala e ogni corso hanno un link diverso", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
    const g = await newPerson(browser, { uid: "u_g", name: "Luca", owner: true });
    await enter(o, 0); await o.click("#fillBots");
    await enter(g, 2); await g.click("#fillBots"); await g.waitForTimeout(3500);
    const h1 = await o.getAttribute("#callLink", "href"), h2 = await g.getAttribute("#callLink", "href");
    expect(h1 && h2 && h1 !== h2, "i link coincidono o mancano");
    expect(h1.includes("-yoga-") && h2.includes("-pilates-"), "nome sala sbagliato nei link");
  });

  await test("T18", "Il timer veloce (20 s) fa partire il corso da solo", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
    await o.check("#quick"); await enter(o, 3);
    const c = await txt(o, "#wClock");
    expect(/^0:(19|20)$/.test(c), "il timer veloce non è 20 s: " + c);
    await o.waitForTimeout(21500);
    expect(await vis(o, "#stageLive"), "dopo 20 s il corso non è partito");
  });

  await test("T19", "Ricaricare la pagina mentre aspetto: torno nella mia sala", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    await enter(a, 0);
    await a.reload(); await a.evaluate((s) => window.__onStore(JSON.parse(s)), JSON.stringify(store)); await a.waitForTimeout(800);
    expect(await vis(a, "#room"), "dopo il ricaricamento sono nella lobby");
    expect((await txt(a, "#rTitle")).toUpperCase() === "YOGA", "sala sbagliata");
  });

  await test("T20", "Un nome 'cattivo' con codice HTML viene mostrato come testo", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const b = await newPerson(browser, { uid: "u_b", name: "x" });
    await b.fill("#name", "<img src=x onerror=window.__pwned=1>");
    await enter(a); await enter(b); await a.waitForTimeout(500);
    expect(!(await a.evaluate(() => window.__pwned)), "il codice nel nome è stato eseguito!");
  });

  await test("T21", "Il corso finisce: messaggio 'Corso finito' e torno alle sale", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true, clock: true });
    await enter(o, 3); await o.click("#fillBots");
    await o.clock.runFor(4000);
    expect(await vis(o, "#stageLive"), "il corso non è partito");
    await o.clock.runFor(4 * 60 * 1000);
    expect(await vis(o, "#stageDone"), "dopo la fine non compare 'Corso finito'");
    await o.click("#back");
    expect(await vis(o, "#lobby"), "'Torna alle sale' non funziona");
    await o.clock.runFor(2000);
    expect((await txt(o, "#grid .card:nth-child(4) .pill")).toLowerCase() === "libera", "la sala non torna libera: " + (await txt(o, "#grid .card:nth-child(4) .pill")));
  });

  await test("T22", "Telefono: niente scorrimento in orizzontale (lobby e sala)", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", viewport: { width: 360, height: 740 } });
    const over = () => a.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect((await over()) <= 0, "la lobby esce dallo schermo di " + (await over()) + "px");
    await a.screenshot({ path: path.join(__dirname, "shot-phone-lobby.png") });
    await enter(a);
    expect((await over()) <= 0, "la sala esce dallo schermo di " + (await over()) + "px");
    await a.screenshot({ path: path.join(__dirname, "shot-phone-room.png") });
  });

  await test("T23", "Sola lettura: si vede l'avviso e non si entra", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", canWrite: false });
    expect((await txt(a, "#notice")).includes("lettura"), "manca l'avviso");
    expect(await a.locator("#grid .card .btn").nth(0).isDisabled(), "il pulsante Entra è attivo");
  });

  await test("T24", "Entrando in una sala vuota il timer non mostra 0:00 anche se il database è lento", async () => {
    for (const quick of [false, true]) {
      const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
      if (quick) await o.check("#quick");
      broadcastDelay = 1000;
      await o.locator("#grid .card .btn").nth(0).click();
      await o.waitForSelector("#room:not([hidden])", { timeout: 800 });
      const atteso = quick ? /^0:(19|20)$/ : /^(4:5\d|5:00)$/;
      for (let i = 0; i < 6; i++) { // controllo più volte prima che arrivino i dati (~1 s)
        const c = await txt(o, "#wClock");
        const w = parseFloat(await o.evaluate(() => document.querySelector("#wBar").style.width)) || 0;
        expect(c !== "0:00", (quick ? "[veloce] " : "") + "il timer mostra 0:00 appena entrata");
        expect(atteso.test(c), (quick ? "[veloce] " : "") + "timer inatteso subito dopo l'ingresso: " + c);
        expect(w < 10, (quick ? "[veloce] " : "") + "la barra salta al " + w + "% appena entrata");
        await o.waitForTimeout(100);
      }
      broadcastDelay = 0;
      await o.waitForTimeout(1200);
      const c2 = await txt(o, "#wClock");
      expect(atteso.test(c2), "dopo l'arrivo dei dati timer inatteso: " + c2);
      await o.context().close(); pages = []; reset();
    }
  });

  await browser.close();
  const ok = results.filter((r) => r.ok).length;
  console.log(`\n${ok}/${results.length} prove superate`);
  fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(results, null, 2));
})();
