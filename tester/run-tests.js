// Tester automatico per Palestra Live.
// Apre la pagina in più browser (una "persona" per browser) con finti servizi Claude
// (database condiviso, utente, caricamento foto) e controlla i casi di prova.
// Uso: node run-tests.js [percorso/index.html]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const HTML_PATH = process.argv[2] || path.join(__dirname, "index.html");
const HTML = fs.readFileSync(HTML_PATH, "utf8");
// file del coach 3D accanto alla pagina (coach3d.js + coach.json)
const readSide = (f) => { try { return fs.readFileSync(path.join(path.dirname(HTML_PATH), f)); } catch (e) { return null; } };
const COACH_JS = readSide("coach3d.js"), COACH_JSON = readSide("coach.json");
// dati dei corsi letti dal codice della pagina (COURSES non è raggiungibile dall'esterno)
function pageCourses() {
  const a = HTML.indexOf("  var X = {"), b = HTML.indexOf("  function stepAt(");
  if (a < 0 || b < 0) throw new Error("non trovo la definizione dei corsi nella pagina");
  return new Function(HTML.slice(a, b) + ";return { COURSES: COURSES, blocksOf: blocksOf, courseMs: courseMs };")();
}
const ORIGIN = "http://localhost:5599"; // localhost = contesto sicuro, serve per la fotocamera
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

// ---------- database condiviso finto ----------
const store = {}; // path -> data
let pages = [];
let roomSets = []; // registro delle scritture "set" sui documenti rooms/<sala> (per T45)
let testGen = 0; // numero della prova in corso (vedi broadcast)
let broadcastDelay = 0; // ms: ritarda l'arrivo dei dati dal database (solo in alcune prove)
function broadcast() {
  const snap = JSON.stringify(store);
  // con il database lento, un aggiornamento in ritardo di una prova non deve arrivare alla prova dopo
  if (broadcastDelay) { const g = testGen; setTimeout(() => { if (g === testGen) sendSnap(snap); }, broadcastDelay); return; }
  sendSnap(snap);
}
function sendSnap(snap) {
  for (const p of pages) if (!p.isClosed()) p.evaluate((s) => window.__onStore && window.__onStore(JSON.parse(s)), snap).catch(() => {});
}

const MOCK = ({ uid, name, owner, canWrite, assets, avatar, initial }) => {
  // initial (opzione seedStore, T72): il database finto parte già pieno, come quello vero che non manda mai una prima risposta vuota
  let st = initial ? JSON.parse(initial) : {};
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
  // ascolti: [percorso, callback dati, callback errore]; la funzione restituita li toglie davvero
  const sub = (arr, p, fn, err) => { const e = [p, fn, err]; arr.push(e); setTimeout(fire, 0); return () => { const i = arr.indexOf(e); if (i >= 0) arr.splice(i, 1); }; };
  // per le prove (T61+): fa "cadere" gli ascolti il cui percorso è esattamente p, chiamando la loro callback di errore
  window.__failListen = (p) => { let n = 0; [...docL, ...colL].filter((e) => e[0] === p).forEach((e) => { n++; if (typeof e[2] === "function") e[2](new Error("permission-denied (finto)")); }); return n; };
  const db = {
    doc: (p) => ({
      set: (d) => w("set", p, d), update: (d) => w("update", p, d), delete: () => w("delete", p),
      onSnapshot: (fn, err) => sub(docL, p, fn, err),
    }),
    collection: (c) => ({ onSnapshot: (fn, err) => sub(colL, c, fn, err) }),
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
  if (opts.camera) ctxOpts.permissions = ["camera", "microphone"];
  const ctx = await browser.newContext(ctxOpts);
  if (opts.clock) await ctx.clock.install();
  await ctx.route("**/*", (r) => {
    const u = r.request().url();
    if (u.startsWith(ORIGIN + "/_blob/")) return r.fulfill({ body: PNG, contentType: "image/png" });
    const pth = u.startsWith(ORIGIN) ? new URL(u).pathname : "";
    if (pth === "/coach3d.js") return opts.no3d || !COACH_JS ? r.fulfill({ status: 404, body: "not found", contentType: "text/plain" }) : r.fulfill({ body: COACH_JS, contentType: "text/javascript" });
    if (pth === "/coach.json") return opts.no3d || !COACH_JSON ? r.fulfill({ status: 404, body: "not found", contentType: "text/plain" }) : r.fulfill({ body: COACH_JSON, contentType: "application/json" });
    if (u.startsWith(ORIGIN)) return r.fulfill({ body: HTML, contentType: "text/html" });
    return r.abort();
  });
  await ctx.exposeBinding("__write", (_s, op, p, d) => {
    const data = d == null ? null : JSON.parse(d);
    if (op === "set") { store[p] = data; if (/^rooms\/[^/]+$/.test(p)) roomSets.push({ p, data }); }
    else if (op === "update") { if (!(p in store)) return "not-found"; Object.assign(store[p], data); }
    else if (op === "delete") delete store[p];
    broadcast();
    return null;
  });
  const cfg = { uid: opts.uid, name: opts.name || "", owner: !!opts.owner, canWrite: opts.canWrite ?? true, assets: opts.assets ?? true, avatar: opts.avatar, initial: opts.seedStore ? JSON.stringify(store) : null };
  await ctx.addInitScript(MOCK, cfg);
  // consenso (età, avviso medico, privacy) già dato e invito alla sala Personal trainer, salvo prove che li vogliono controllare
  await ctx.addInitScript((o) => {
    try {
      if (!o.noConsent && !localStorage.getItem("pl-consent")) localStorage.setItem("pl-consent", "v1");
      if (!o.noInvite && !localStorage.getItem("pl-invite")) localStorage.setItem("pl-invite", "provainvito1234");
    } catch (e) {}
  }, { noConsent: !!opts.noConsent, noInvite: !!opts.noInvite });
  // voce del coach finta: registra i testi detti (window.__said) e le interruzioni (window.__cancels)
  if (opts.fakeVoice) await ctx.addInitScript(() => {
    window.__said = []; window.__cancels = 0;
    const fake = { speaking: false, pending: false, paused: false, speak: (u) => window.__said.push({ t: u.text, lang: u.lang }), cancel: () => { window.__cancels++; },
      pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {}, onvoiceschanged: null };
    Object.defineProperty(window, "speechSynthesis", { value: fake, configurable: true });
  });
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
  finally { broadcastDelay = 0; testGen++; for (const p of pages) await p.context().close().catch(() => {}); pages = []; reset(); }
}
function expect(cond, msg) { if (!cond) throw new Error(msg); }
const txt = (p, s) => p.locator(s).first().innerText();
const vis = (p, s) => p.locator(s).first().isVisible();
// schermi stretti (sotto 1000 px): la chat è un pannello che si apre con il pulsante "Chat" della barra in basso
async function openChat(p) { if (!(await vis(p, "#chatBox")) && await vis(p, "#chatToggle")) { await p.click("#chatToggle"); await p.waitForTimeout(200); } }
// le schede "gemelle" (.card.twin, corsi che si stanno allenando) non contano: roomIdx è la sala principale (0 = Yoga … 4 = Personal)
async function enter(p, roomIdx = 0) { await p.locator("#grid .card:not(.twin) .btn").nth(roomIdx).click(); await p.waitForTimeout(500); }
// testo dentro la scheda principale di una sala nella lobby (senza le gemelle): mtxt(p, 0, ".pill")
const mtxt = (p, i, sub) => p.locator("#grid > .card:not(.twin)").nth(i).locator(sub).first().innerText();
// tutte le schede della lobby, in ordine: [{twin, title, pill, status, count, btn, dis}]
const lobbyCards = (p) => p.evaluate(() => [...document.querySelectorAll("#grid > .card")].map((c) => ({
  twin: c.classList.contains("twin"), title: c.querySelector("h2").textContent, pill: (c.querySelector(".pill") || {}).textContent,
  status: (c.querySelector(".status") || {}).textContent, count: (c.querySelector(".count") || {}).textContent,
  btn: c.querySelector(".btn").textContent, dis: c.querySelector(".btn").disabled })));
const showCards = (l) => l.map((c) => (c.twin ? "[gemella] " : "") + c.title + " / " + c.pill + " / " + c.count + " / " + c.btn + (c.dis ? " (spento)" : "")).join(" | ");
// il corso partito si salva in rooms/<sala>/live/<ciclo>: restituisce {cycle, liveAt, liveEndsAt} (il primo trovato)
function liveDoc(room) { const k = Object.keys(store).find((x) => x.startsWith("rooms/" + room + "/live/")); return k ? Object.assign({ cycle: k.split("/").pop() }, store[k]) : null; }
const overX = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
async function whoOver(p) {
  return p.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && e.offsetParent !== null && ![...e.children].some((c) => c.getBoundingClientRect().right > innerWidth + 1))
    .slice(0, 6).map((e) => (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + e.className) + "(" + Math.round(e.getBoundingClientRect().right) + ")").join(", "));
}
// quanti <video> nei posti stanno davvero mostrando immagini
const liveVideos = (p) => p.evaluate(() => [...document.querySelectorAll("#seats .tile video")].filter((v) => v.videoWidth > 0).length);

(async () => {
  const browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

  await test("T01", "La lobby si apre con 5 sale (4 corsi + Personal trainer) e nessun errore", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    expect((await p.locator("#grid .card").count()) === 5, "le sale sono " + (await p.locator("#grid .card").count()) + " invece di 5");
    expect(await p.locator("#notice").isHidden(), "c'è un avviso: " + (await txt(p, "#notice")));
    expect(p.errors.length === 0, "errori: " + p.errors.join(" | "));
  });

  await test("T02", "Nome e foto presi dall'account", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa Rossi Bianchi Verdi" });
    const v = await p.inputValue("#name");
    expect(v === "Elisa Rossi Bianchi Verd", "nome atteso troncato a 24, trovato '" + v + "'");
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
    // la fascia con nome e foto è nascosta dentro la sala: la foto si cambia dalla lobby
    expect(await vis(a, "#changePhoto"), "manca 'Carica una tua foto'");
    await a.setInputFiles("#photoFile", { name: "me.png", mimeType: "image/png", buffer: PNG });
    await a.waitForFunction(() => document.querySelector("#myPhoto").getAttribute("src").startsWith("/_blob/") && document.querySelector("#changePhoto").textContent === "Cambia foto", null, { timeout: 8000 }).catch(() => {});
    const src = await a.getAttribute("#myPhoto", "src");
    expect(src.startsWith("/_blob/"), "la foto in alto non è cambiata: " + src);
    const lbl = await a.textContent("#changePhoto");
    expect(lbl === "Cambia foto", "il link non dice 'Cambia foto' ma '" + lbl + "'");
    expect(await vis(a, "#resetPhoto"), "manca 'Usa la foto dell'account'");
    await enter(a); await enter(b);
    await b.waitForTimeout(500);
    const bs = await b.locator(".seat.on .tile img").evaluateAll((l) => l.map((i) => i.getAttribute("src")));
    expect(bs.includes(src), "B non vede la nuova foto di A");
    await a.click("#leave2"); await a.waitForTimeout(400);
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

  await test("T16", "Sala piena: il corso parte e per gli altri la sala torna subito libera", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
    const g = await newPerson(browser, { uid: "u_g", name: "Luca" });
    await enter(o, 0); await o.click("#fillBots"); await g.waitForTimeout(3500);
    expect(await vis(o, "#stageLive"), "il corso non è partito");
    const b = g.locator("#grid .card:not(.twin) .btn").nth(0);
    expect(!(await b.isDisabled()) && (await b.innerText()) === "Entra", "il pulsante non è 'Entra' attivo: " + (await b.innerText()));
    const pill = await mtxt(g, 0, ".pill");
    expect(pill.toLowerCase() === "libera", "la sala non è 'Libera' ma '" + pill + "'");
    // con le sale gemelle (T46+) le 10 persone si vedono nella scheda "Yoga 1", non più "in corso adesso"
    const cnt = await mtxt(g, 0, ".count");
    expect(cnt === "0 di 10 posti occupati", "conteggio: " + cnt);
    const tw = await g.locator("#grid .card.twin .count").allInnerTexts();
    expect(tw.length === 1 && tw[0] === "10 persone si stanno allenando", "scheda gemella: " + JSON.stringify(tw));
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
    // corso da 40 minuti: salto avanti senza far girare ogni fotogramma dell'animazione
    await o.clock.fastForward(40 * 60 * 1000); await o.clock.runFor(3000);
    expect(await vis(o, "#stageDone"), "dopo la fine non compare 'Corso finito'");
    await o.click("#back");
    expect(await vis(o, "#lobby"), "'Torna alle sale' non funziona");
    await o.clock.runFor(2000);
    expect((await mtxt(o, 3, ".pill")).toLowerCase() === "libera", "la sala non torna libera: " + (await mtxt(o, 3, ".pill")));
  });

  await test("T22", "Telefono: niente scorrimento in orizzontale (lobby, sala d'attesa e corso)", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", owner: true, viewport: { width: 360, height: 740 } });
    const over = () => a.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect((await over()) <= 0, "la lobby esce dallo schermo di " + (await over()) + "px");
    await a.screenshot({ path: path.join(__dirname, "shot-phone-lobby.png") });
    await enter(a);
    if ((await over()) > 0) {
      const who = await a.evaluate(() => [...document.querySelectorAll("#room *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && e.offsetParent !== null && ![...e.children].some((c) => c.getBoundingClientRect().right > innerWidth + 1))
        .slice(0, 6).map((e) => (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + e.className) + "(" + Math.round(e.getBoundingClientRect().right) + ")").join(", "));
      const kids = await a.evaluate(() => [...document.querySelector("#room").children].filter((e) => !e.hidden).map((e) => { const o = e.style.width; e.style.width = "min-content"; const w = Math.round(e.getBoundingClientRect().width); e.style.width = o; return (e.id || e.className || e.tagName) + " min " + w; }).join(", ") + " | body " + document.body.getBoundingClientRect().width + " " + getComputedStyle(document.body).display + " pad " + getComputedStyle(document.body).padding);
      throw new Error("la sala esce dallo schermo di " + (await over()) + "px: " + who + " | " + kids);
    }
    await a.screenshot({ path: path.join(__dirname, "shot-phone-room.png") });
    await a.click("#fillBots"); await a.waitForTimeout(3500);
    expect(await vis(a, "#stageLive"), "il corso non è partito");
    expect((await overX(a)) <= 0, "durante il corso la pagina esce dallo schermo di " + (await overX(a)) + "px: " + (await whoOver(a)));
    await a.screenshot({ path: path.join(__dirname, "shot-phone-live.png") });
    await a.click("#leave2"); await a.waitForTimeout(400);
    expect((await overX(a)) <= 0, "tornando alla lobby la pagina esce dallo schermo di " + (await overX(a)) + "px");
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
      // dopo ~2-3 s il timer veloce può essere già sceso a 0:17-0:18: va bene
      expect((quick ? /^0:(1[5-9]|20)$/ : atteso).test(c2), "dopo l'arrivo dei dati timer inatteso: " + c2);
      await o.context().close(); pages = []; reset();
    }
  });

  await test("T25", "Corsi da 40 minuti: ogni sala dura 2400 s, riscaldamento 3 min, ultimo blocco 3 min", async () => {
    const C = pageCourses();
    const ids = Object.keys(C.COURSES);
    expect(ids.length === 4, "le sale nei corsi sono " + ids.length);
    for (const id of ids) {
      const steps = C.COURSES[id];
      const tot = steps.reduce((a, x) => a + x.s, 0);
      expect(tot === 2400, id + ": durata " + tot + " s invece di 2400");
      const warm = steps.filter((x) => x.b.split(" · ")[0] === "Riscaldamento");
      expect(steps[0].b === "Riscaldamento", id + ": il primo blocco è '" + steps[0].b + "'");
      expect(warm.reduce((a, x) => a + x.s, 0) === 180, id + ": il riscaldamento non dura 180 s");
      const bl = C.blocksOf(id);
      expect(bl[bl.length - 1].s === 180, id + ": l'ultimo blocco (" + bl[bl.length - 1].name + ") dura " + bl[bl.length - 1].s + " s");
    }
    // e dal database: quando il corso parte, fine - inizio = 40 minuti
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true });
    await enter(o, 1); await o.click("#fillBots"); await o.waitForTimeout(3500);
    const d = liveDoc("hiit");
    expect(d && d.liveAt, "il corso non è partito (manca rooms/hiit/live/<ciclo>): " + JSON.stringify(store["rooms/hiit"]));
    expect(d.liveEndsAt - d.liveAt === 2400000, "durata nel database: " + (d.liveEndsAt - d.liveAt) + " ms");
  });

  await test("T26", "Durante il corso: blocco, esercizio, tempo rimasto, 'poi:' e elenco dei blocchi", async () => {
    const C = pageCourses();
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true, clock: true });
    await enter(o, 0); await o.click("#fillBots"); await o.clock.runFor(4000);
    expect(await vis(o, "#stageLive"), "il corso non è partito");
    const st = C.COURSES.yoga, bl = C.blocksOf("yoga");
    expect((await o.textContent("#lBlock")) === "Riscaldamento", "blocco: " + (await o.textContent("#lBlock")));
    expect((await o.textContent("#lStep")) === st[0].n, "esercizio: " + (await o.textContent("#lStep")));
    const left = await o.textContent("#lLeft");
    expect(left.includes("rimasti") && left.includes(" · poi: " + st[1].n), "tempo rimasto: " + left);
    const lis = await o.locator("#lSteps li").evaluateAll((l) => l.map((x) => ({ t: x.textContent, c: x.className })));
    expect(lis.length === bl.length, "l'elenco ha " + lis.length + " righe invece di " + bl.length + " blocchi");
    lis.forEach((x, i) => expect(x.t.includes(bl[i].name) && x.t.includes("min"), "riga " + (i + 1) + ": " + x.t));
    expect(lis[0].c === "now" && lis.slice(1).every((x) => x.c === ""), "classi: " + lis.map((x) => x.c).join(","));
    // dopo il riscaldamento (3 min) si passa al secondo blocco
    // salto a piccoli passi, così il "battito" di presenza (ogni 30 s) continua a partire come nella realtà
    const LA = liveDoc("yoga").liveAt;
    const target = LA + 182000;
    while ((await o.evaluate(() => Date.now())) < target - 1500) { await o.clock.fastForward(15000); await o.clock.runFor(500); }
    await o.clock.runFor(1500);
    expect((await o.textContent("#lBlock")).startsWith(bl[1].name), "dopo 3 min blocco: " + (await o.textContent("#lBlock")) + " / " + (await o.textContent("#lLeft")) + " / trascorsi " + ((await o.evaluate(() => Date.now())) - LA) + " ms / live " + (await vis(o, "#stageLive")) + " / err " + o.errors.join("|"));
    const c2 = await o.locator("#lSteps li").evaluateAll((l) => l.map((x) => x.className));
    expect(c2[0] === "done" && c2[1] === "now", "classi dopo 3 min: " + c2.join(","));
    expect(o.errors.length === 0, "errori: " + o.errors.join(" | "));
  });

  await test("T27", "Coach 3D: in sala d'attesa compare il coach 3D (canvas) al posto del disegno", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const reqs = [];
    a.on("request", (r) => reqs.push(new URL(r.url()).pathname));
    await enter(a);
    await a.waitForSelector("#coachBox.has3d #c3d canvas", { timeout: 20000 }).catch(() => {});
    const ok = await a.evaluate(() => { const b = document.querySelector("#coachWait").parentNode; return { has3d: b.classList.contains("has3d"), canvas: !!b.querySelector("#c3d canvas") }; });
    expect(ok.canvas, "nessun canvas 3D nel box del coach dopo 20 s");
    expect(ok.has3d, "il box del coach non ha la classe has3d");
    expect(reqs.includes("/coach3d.js") && reqs.includes("/coach.json"), "file richiesti: " + reqs.join(","));
    const size = await a.locator("#c3d canvas").first().boundingBox();
    expect(size && size.width > 50 && size.height > 50, "il canvas è troppo piccolo: " + JSON.stringify(size));
    await a.screenshot({ path: path.join(__dirname, "shot-coach3d.png") });
    expect(a.errors.length === 0, "errori: " + a.errors.join(" | "));
  });

  await test("T28", "Coach 3D non disponibile (404): resta il coach disegnato, senza errori", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    await enter(a); await a.waitForTimeout(3000);
    expect((await a.locator("#c3d").count()) === 0, "#c3d è rimasto nella pagina");
    expect(!(await a.evaluate(() => document.querySelector("#coachWait").parentNode.classList.contains("has3d"))), "il box ha ancora has3d");
    expect(await vis(a, "#coachWait"), "il coach disegnato non si vede");
    const n = await a.evaluate(() => document.querySelector("#coachWait").childElementCount);
    expect(n > 0, "il coach disegnato è vuoto");
    expect(a.errors.length === 0, "errori: " + a.errors.join(" | "));
  });

  await test("T29", "Elenco dei blocchi: la somma dei minuti mostrati fa 40 in ogni sala", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const bad = [];
    for (let i = 0; i < 4; i++) {
      await enter(a, i);
      const mins = await a.locator("#lSteps li").evaluateAll((l) => l.map((x) => { const t = x.lastChild.textContent; return (parseInt(t) || 0) + (t.includes("½") ? 0.5 : 0); }));
      const sum = mins.reduce((x, y) => x + y, 0);
      if (sum !== 40) bad.push((await txt(a, "#rTitle")) + ": " + mins.join("+") + "=" + sum);
      await a.click("#leave2"); await a.waitForTimeout(500);
    }
    expect(bad.length === 0, "somma diversa da 40 -> " + bad.join("; "));
  });

  await test("T30", "Inizia ora: lo vede chiunque sia in attesa; premuto, il corso parte per tutti", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco" });
    expect(!(await vis(a, "#startNow")), "'Inizia ora' si vede già nella lobby");
    await enter(a); await enter(b); await b.waitForTimeout(500);
    expect(await vis(a, "#startNow") && await vis(b, "#startNow"), "'Inizia ora' non si vede a tutti e due (non proprietari)");
    const cycle = store["rooms/yoga"].cycle;
    await b.click("#startNow"); await a.waitForTimeout(2500);
    expect(await vis(a, "#stageLive"), "per A il corso non è partito");
    expect(await vis(b, "#stageLive"), "per B il corso non è partito");
    expect(!(await vis(a, "#startNow")) && !(await vis(b, "#startNow")), "'Inizia ora' si vede ancora durante il corso");
    const lv = store["rooms/yoga/live/" + cycle];
    expect(lv && lv.liveEndsAt - lv.liveAt === 2400000, "manca rooms/yoga/live/<ciclo> giusto: " + JSON.stringify(lv));
    const r = store["rooms/yoga"];
    expect(r.phase === "idle" && r.cycle && r.cycle !== cycle && r.endsAt === null, "la sala non è tornata libera con un ciclo nuovo: " + JSON.stringify(r));
    expect(store["rooms/yoga/members/u_a"].cycle === cycle && store["rooms/yoga/members/u_b"].cycle === cycle, "i posti di A e B non hanno più il ciclo del loro corso");
    expect((await txt(a, "#lCount")).includes("2 persone"), "conteggio nel corso: " + (await txt(a, "#lCount")));
    expect(a.errors.length + b.errors.length === 0, "errori: " + a.errors.concat(b.errors).join(" | "));
  });

  await test("T31", "Durante un corso la lobby mostra la sala 'Libera' e la scheda gemella con N persone", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco" });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara" });
    await enter(a, 1); await enter(b, 1);
    await a.click("#startNow"); await c.waitForTimeout(2500);
    const pill = await mtxt(c, 1, ".pill");
    expect(pill.toLowerCase() === "libera", "la sala non è 'Libera' ma '" + pill + "'");
    const cnt = await mtxt(c, 1, ".count");
    expect(cnt === "0 di 10 posti occupati", "conteggio: " + cnt);
    const tw = await c.locator("#grid .card.twin .count").allInnerTexts();
    expect(tw.length === 1 && tw[0] === "2 persone si stanno allenando", "scheda gemella: " + JSON.stringify(tw));
    const btn = c.locator("#grid .card:not(.twin) .btn").nth(1);
    expect(!(await btn.isDisabled()), "il pulsante Entra è disattivato: " + (await btn.innerText()));
    // le altre sale non dicono 'in corso adesso'
    expect(!(await mtxt(c, 0, ".count")).includes("in corso"), "una sala senza corso dice 'in corso adesso'");
  });

  await test("T32", "Chi entra dopo inizia un gruppo nuovo: il primo continua, chat e link diversi", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco" });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara" });
    const d = await newPerson(browser, { uid: "u_d", name: "Paolo" });
    await enter(a); await enter(b);
    await openChat(a); await openChat(b);
    await a.fill("#chatInput", "ciao dal primo gruppo"); await a.press("#chatInput", "Enter");
    await b.waitForFunction(() => document.querySelector("#chatList").textContent.includes("ciao dal primo gruppo"), null, { timeout: 5000 }).catch(() => {});
    expect((await txt(b, "#chatList")).includes("ciao dal primo gruppo"), "B non vede il messaggio di A");
    await a.click("#startNow"); await a.waitForTimeout(2000);
    expect(await vis(a, "#stageLive"), "il corso del primo gruppo non è partito");
    await enter(c); await c.waitForTimeout(1500);
    expect(await vis(c, "#stageWait") && !(await vis(c, "#stageLive")), "C non è in sala d'attesa");
    expect(/^4:5\d|^5:00/.test(await txt(c, "#wClock")), "timer di C: " + (await txt(c, "#wClock")));
    expect((await txt(c, "#wCount")).startsWith("1 di 10"), "C vede: " + (await txt(c, "#wCount")));
    expect(!(await txt(c, "#chatList")).includes("ciao dal primo gruppo"), "C vede la chat del primo gruppo");
    expect((await c.getAttribute("#callLink", "href")) !== (await a.getAttribute("#callLink", "href")), "il link Jitsi di C è uguale a quello del primo gruppo");
    expect(store["rooms/yoga/members/u_c"].cycle !== store["rooms/yoga/members/u_a"].cycle, "C ha lo stesso ciclo di A");
    await openChat(c);
    await c.fill("#chatInput", "ciao dal secondo gruppo"); await c.press("#chatInput", "Enter");
    await c.waitForFunction(() => document.querySelector("#chatList").textContent.includes("secondo gruppo"), null, { timeout: 5000 }).catch(() => {});
    expect((await txt(c, "#chatList")).includes("secondo gruppo"), "C non vede il proprio messaggio");
    await a.waitForTimeout(800);
    expect(!(await txt(a, "#chatList")).includes("secondo gruppo"), "A vede la chat del secondo gruppo");
    expect((await txt(a, "#chatList")).includes("ciao dal primo gruppo"), "la chat del primo gruppo è sparita quando è entrata C");
    expect(await vis(a, "#stageLive") && await vis(b, "#stageLive"), "il primo gruppo non è più nel corso");
    expect((await txt(a, "#lCount")).includes("2 persone"), "A ora conta: " + (await txt(a, "#lCount")));
    const cnt = await mtxt(d, 0, ".count");
    expect(cnt === "1 di 10 posti occupati", "lobby di D: " + cnt);
    const tw = await d.locator("#grid .card.twin .count").allInnerTexts();
    expect(tw.length === 1 && tw[0] === "2 persone si stanno allenando", "lobby di D, scheda gemella: " + JSON.stringify(tw));
    expect((await mtxt(d, 0, ".pill")).toLowerCase() === "in attesa", "la sala per D non è 'In attesa'");
    // dopo qualche secondo nessuno viene buttato fuori
    await a.waitForTimeout(7000);
    expect(await vis(a, "#stageLive") && await vis(c, "#stageWait"), "dopo 7 s qualcuno è uscito dalla sala");
    const all = [a, b, c, d].flatMap((p) => p.errors);
    expect(all.length === 0, "errori: " + all.join(" | "));
  });

  await test("T33", "Ricaricare la pagina durante il corso (sala già riaperta): torno nel mio corso", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    await enter(a, 0); await a.click("#startNow"); await a.waitForTimeout(2000);
    expect(await vis(a, "#stageLive"), "il corso non è partito");
    await a.reload(); await a.evaluate((s) => window.__onStore(JSON.parse(s)), JSON.stringify(store)); await a.waitForTimeout(1500);
    expect(await vis(a, "#room") && await vis(a, "#stageLive"), "dopo il ricaricamento non sono nel corso");
    await a.waitForTimeout(7000);
    expect(await vis(a, "#stageLive"), "dopo 7 s sono stata buttata fuori dal corso");
  });

  await test("T34", "Videochiamata nella pagina: due persone accendono la telecamera e si vedono", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", camera: true, no3d: true });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco", camera: true, no3d: true });
    await enter(a); await enter(b);
    expect(await vis(a, "#callBox") && await vis(a, "#vidOn") && await vis(a, "#callLink"), "manca il riquadro videochiamata con pulsante e link Jitsi");
    expect((await txt(a, "#vidOn")) === "Accendi la telecamera", "pulsante: " + (await txt(a, "#vidOn")));
    expect(!(await vis(a, "#micBtn")), "il pulsante microfono si vede a telecamera spenta");
    await a.click("#vidOn"); await b.click("#vidOn");
    let ok = false;
    for (let i = 0; i < 30 && !ok; i++) { await a.waitForTimeout(500); ok = (await liveVideos(a)) === 2 && (await liveVideos(b)) === 2; }
    expect(ok, `dopo 15 s video con immagine: A ${await liveVideos(a)}, B ${await liveVideos(b)} (servono 2 e 2) | msg A: ${await txt(a, "#vidMsg")}`);
    expect(store["rooms/yoga/members/u_a"].cam === true && store["rooms/yoga/members/u_b"].cam === true, "cam non è true nel database");
    const cyc = store["rooms/yoga/members/u_a"].cycle;
    expect(store["rooms/yoga/sig/" + cyc + "-u_a-u_b"], "manca il segnale rooms/yoga/sig/<ciclo>-u_a-u_b");
    expect((await txt(a, "#vidOn")) === "Spegni la telecamera", "pulsante: " + (await txt(a, "#vidOn")));
    // microfono
    // il microfono parte spento (niente eco della voce della coach)
    expect(await vis(a, "#micBtn") && (await txt(a, "#micBtn")) === "Accendi il microfono", "il microfono non parte spento: " + (await txt(a, "#micBtn")));
    await a.click("#micBtn");
    expect((await txt(a, "#micBtn")) === "Spegni il microfono", "il microfono non si accende: " + (await txt(a, "#micBtn")));
    await a.click("#micBtn");
    expect((await txt(a, "#micBtn")) === "Accendi il microfono", "il microfono non si spegne: " + (await txt(a, "#micBtn")));
    // il coach resta visibile accanto ai video
    expect(await vis(a, "#coachBox"), "il coach non si vede con la videochiamata accesa");
    // spegnere
    await a.click("#vidOn"); await a.waitForTimeout(3000);
    expect((await a.locator("#seats .tile video").count()) === 0, "A spenta ha ancora " + (await a.locator("#seats .tile video").count()) + " video");
    expect(store["rooms/yoga/members/u_a"].cam === false, "cam di A non torna false: " + store["rooms/yoga/members/u_a"].cam);
    expect((await b.locator("#seats .tile video").count()) === 1, "B ha ancora " + (await b.locator("#seats .tile video").count()) + " video invece del solo suo");
    expect((await txt(a, "#vidOn")) === "Accendi la telecamera" && !(await vis(a, "#micBtn")), "pulsanti di A dopo lo spegnimento sbagliati");
    expect(!Object.keys(store).some((k) => k.startsWith("rooms/yoga/sig/")), "i segnali restano nel database dopo lo spegnimento");
    const all = a.errors.concat(b.errors);
    expect(all.length === 0, "errori: " + all.join(" | "));
  });

  await test("T35", "Videochiamata senza permesso della telecamera: messaggio chiaro, nessun errore", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", denyCamera: true, no3d: true });
    await enter(a);
    const before = await txt(a, "#vidMsg");
    await a.click("#vidOn"); await a.waitForTimeout(1000);
    const m = await txt(a, "#vidMsg");
    expect(m !== before && /telecamera/i.test(m) && m.includes("Jitsi"), "messaggio: " + m);
    expect((await txt(a, "#vidOn")) === "Accendi la telecamera" && !(await a.locator("#vidOn").isDisabled()), "il pulsante non torna 'Accendi la telecamera' attivo");
    expect(!store["rooms/yoga/members/u_a"].cam, "nel database risulta cam accesa");
    expect((await a.locator("#seats .tile video").count()) === 0, "compare un video");
    expect(a.errors.length === 0, "errori: " + a.errors.join(" | "));
  });

  await test("T36", "Disposizione: coach al centro dei posti, fascia in alto solo nella lobby", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true, no3d: true });
    expect(await vis(o, ".top"), "nella lobby non si vede la fascia con nome e foto");
    expect(!(await vis(o, "#seats")), "i posti si vedono nella lobby");
    await enter(o, 0);
    expect(!(await vis(o, ".top")), "dentro la sala si vede ancora la fascia con nome e foto");
    expect(await vis(o, "#seats"), "i posti non si vedono in sala d'attesa");
    const lay = await o.evaluate(() => ({ arena: document.querySelector("#seats").classList.contains("arena"), seats: document.querySelectorAll("#seats .seat").length, coachIn: !!document.querySelector("#seats > #coachBox") }));
    expect(lay.arena && lay.seats === 10 && lay.coachIn, "struttura: " + JSON.stringify(lay));
    expect(await vis(o, "#coachWait") && !(await vis(o, "#coachLive")), "in attesa deve vedersi solo il coach che saluta");
    const box = async (s) => o.locator(s).first().boundingBox();
    const ar = await box("#seats"), co = await box("#coachBox");
    const cx = (r) => r.x + r.width / 2, cy = (r) => r.y + r.height / 2;
    expect(Math.abs(cx(ar) - cx(co)) < 20 && Math.abs(cy(ar) - cy(co)) < ar.height * 0.2, "il coach non è al centro: arena " + JSON.stringify(ar) + " coach " + JSON.stringify(co));
    // posti attorno: almeno uno sopra, uno sotto, uno a sinistra, uno a destra del coach
    const sb = await o.locator("#seats .seat").evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
    const around = { up: sb.some((p) => p.y < co.y), down: sb.some((p) => p.y > co.y + co.height), left: sb.some((p) => p.x < co.x), right: sb.some((p) => p.x > co.x + co.width) };
    expect(Object.values(around).every(Boolean), "i posti non sono tutti attorno al coach: " + JSON.stringify(around));
    await o.click("#fillBots"); await o.waitForTimeout(3500);
    expect(await vis(o, "#stageLive"), "il corso non è partito");
    expect(await vis(o, "#seats"), "i posti spariscono durante il corso");
    expect(await vis(o, "#coachLive") && !(await vis(o, "#coachWait")), "durante il corso deve vedersi solo il coach che fa l'esercizio");
    expect(!(await vis(o, ".top")), "durante il corso si vede la fascia in alto");
    await o.click("#leave2"); await o.waitForTimeout(400);
    expect(await vis(o, ".top") && await vis(o, "#lobby"), "tornando alla lobby la fascia in alto non ricompare");
    expect(!(await vis(o, "#seats")), "i posti restano visibili nella lobby");
  });

  await test("T37", "Inizia ora con il corso del gruppo vecchio in corso: chi aspetta nel gruppo nuovo può partire", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara" });
    await enter(a, 2); await a.click("#startNow"); await a.waitForTimeout(2000);
    await enter(c, 2); await c.waitForTimeout(800);
    expect(await vis(c, "#startNow"), "C non vede 'Inizia ora'");
    await c.click("#startNow"); await c.waitForTimeout(2500);
    expect(await vis(c, "#stageLive"), "il corso di C non è partito");
    expect(await vis(a, "#stageLive"), "il corso di A si è interrotto");
    const lives = Object.keys(store).filter((k) => k.startsWith("rooms/pilates/live/"));
    expect(lives.length === 2, "corsi salvati: " + lives.length + " invece di 2");
    // con le sale gemelle: due schede "Pilates 1" e "Pilates 2" da 1 persona ciascuna (prima: "in corso adesso: 2 persone")
    const tw = await a.locator("#grid .card.twin .count").evaluateAll((l) => l.map((x) => x.textContent));
    expect(tw.length === 2 && tw.every((x) => x === "1 persona si sta allenando"), "lobby (schede gemelle): " + JSON.stringify(tw));
  });

  await test("T38", "Scritta nel riquadro del coach: in attesa 'Si parte tra m:ss', nel corso esercizio e tempo rimasto", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    await enter(a); await a.waitForTimeout(1200);
    const inCoach = await a.evaluate(() => !!document.querySelector("#coachBox .coach-cap #capName") && !!document.querySelector("#coachBox .coach-cap #capTime"));
    expect(inCoach, "#capName/#capTime non sono dentro #coachBox .coach-cap");
    const w = await a.textContent("#capName"), wt = await a.textContent("#capTime");
    expect(/^Si parte tra (4:5\d|5:00)$/.test(w) && wt === "", "in attesa: '" + w + "' / '" + wt + "'");
    expect(w.endsWith(await txt(a, "#wClock")), "la scritta non segue il timer: " + w + " vs " + (await txt(a, "#wClock")));
    await a.click("#startNow"); await a.waitForTimeout(2500);
    expect(await vis(a, "#stageLive"), "il corso non è partito");
    const n = await a.textContent("#capName"), t = await a.textContent("#capTime");
    expect(n && n === (await a.textContent("#lStep")), "nome esercizio '" + n + "' diverso da #lStep '" + (await a.textContent("#lStep")) + "'");
    expect(/^\d+:\d\d$/.test(t) && (await a.textContent("#lLeft")).startsWith(t), "tempo rimasto '" + t + "' / " + (await a.textContent("#lLeft")));
    expect(await vis(a, "#capName") && await vis(a, "#capTime"), "la scritta non si vede");
    expect(a.errors.length === 0, "errori: " + a.errors.join(" | "));
  });

  await test("T39", "Voce del coach: parla a ogni esercizio, 'Cambia lato.' a metà, si spegne e tace, uscendo si zittisce", async () => {
    const C = pageCourses(), st = C.COURSES.yoga;
    expect(st[1].f && !st[0].f, "prova da rivedere: in yoga il 2° esercizio non è più 'a un lato'");
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", clock: true, fakeVoice: true, no3d: true });
    const said = () => o.evaluate(() => window.__said.slice());
    expect((await txt(o, "#voiceBtn")) === "Voce accesa" && (await o.getAttribute("#voiceBtn", "aria-pressed")) === "true", "all'inizio la voce non è accesa");
    await enter(o, 0); await o.click("#startNow"); await o.clock.runFor(3000);
    expect(await vis(o, "#stageLive"), "il corso non è partito");
    let s = await said();
    expect(s.length >= 1 && s[s.length - 1].t === st[0].n + ". " + st[0].c, "primo esercizio, detto: " + JSON.stringify(s.map((x) => x.t)));
    expect(s.every((x) => x.lang === "it-IT"), "lingua: " + s.map((x) => x.lang).join(","));
    const LA = liveDoc("yoga").liveAt;
    const goTo = async (ms) => { while ((await o.evaluate(() => Date.now())) < LA + ms - 1500) { await o.clock.fastForward(10000); await o.clock.runFor(500); } await o.clock.runFor(2000); };
    await goTo(st[0].s * 1000 + 500);
    s = await said();
    expect(s.some((x) => x.t.startsWith(st[1].n + ". " + st[1].c)), "secondo esercizio non detto: " + JSON.stringify(s.map((x) => x.t)));
    await goTo(st[0].s * 1000 + st[1].s * 500 + 1000);
    s = await said();
    expect(s[s.length - 1].t === "Cambia lato.", "a metà dell'esercizio a un lato ha detto: " + JSON.stringify(s.slice(-2).map((x) => x.t)));
    // spengo
    const c0 = await o.evaluate(() => window.__cancels);
    await o.click("#voiceBtn");
    expect((await txt(o, "#voiceBtn")) === "Voce spenta" && (await o.getAttribute("#voiceBtn", "aria-pressed")) === "false", "il pulsante non dice 'Voce spenta'");
    expect((await o.evaluate(() => localStorage.getItem("pl-voice"))) === "off", "la scelta non è salvata");
    expect((await o.evaluate(() => window.__cancels)) > c0, "spegnendo non interrompe la voce");
    const n0 = (await said()).length;
    await goTo(st[0].s * 1000 + st[1].s * 1000 + 1000);
    expect((await o.textContent("#lStep")) === st[2].n, "non sono al 3° esercizio: " + (await o.textContent("#lStep")));
    expect((await said()).length === n0, "con la voce spenta ha parlato: " + JSON.stringify((await said()).slice(n0).map((x) => x.t)));
    // riaccendo
    await o.click("#voiceBtn");
    s = await said();
    expect((await txt(o, "#voiceBtn")) === "Voce accesa" && s[s.length - 1].t === "Voce del coach accesa.", "riaccendendo: " + JSON.stringify(s.slice(-1)));
    // uscendo zittisce
    const c1 = await o.evaluate(() => window.__cancels);
    await o.click("#leave2"); await o.clock.runFor(500);
    expect((await o.evaluate(() => window.__cancels)) > c1, "uscendo dalla sala la voce non viene interrotta");
    expect(o.errors.length === 0, "errori: " + o.errors.join(" | "));
  });

  await test("T40", "Voce spenta resta spenta dopo il ricaricamento e il coach non parla", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", fakeVoice: true, no3d: true });
    await enter(a); await a.click("#voiceBtn");
    expect((await txt(a, "#voiceBtn")) === "Voce spenta", "non si spegne");
    await a.click("#leave2"); await a.waitForTimeout(400);
    await a.reload(); await a.evaluate((s) => window.__onStore(JSON.parse(s)), JSON.stringify(store)); await a.waitForTimeout(800);
    expect((await a.textContent("#voiceBtn")) === "Voce spenta" && (await a.getAttribute("#voiceBtn", "aria-pressed")) === "false", "dopo il ricaricamento la voce è di nuovo accesa");
    await enter(a); await a.click("#startNow"); await a.waitForTimeout(2500);
    expect(await vis(a, "#stageLive"), "il corso non è partito");
    const s = await a.evaluate(() => window.__said);
    expect(s.length === 0, "con la voce spenta ha detto: " + JSON.stringify(s.map((x) => x.t)));
  });

  await test("T41", "Sala Personal trainer: si entra subito, 5 posti, niente coach/timer/corso, videochiamata e chat", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true, no3d: true });
    const g = await newPerson(browser, { uid: "u_g", name: "Luca" });
    const card = "#grid .card:nth-child(5)";
    expect((await txt(o, card + " h2")).toLowerCase() === "personal trainer", "la 5ª sala non è 'Personal trainer': " + (await txt(o, card + " h2")));
    expect((await o.locator(card + " .spot").count()) === 5, "pallini: " + (await o.locator(card + " .spot").count()));
    expect((await txt(o, card + " .pill")).toLowerCase() === "libera", "pill: " + (await txt(o, card + " .pill")));
    await enter(o, 4); await o.waitForTimeout(800);
    expect(await vis(o, "#room") && (await txt(o, "#rTitle")).toLowerCase() === "personal trainer", "non sono entrata nella sala Personal trainer");
    expect(store["rooms/personal"] && store["rooms/personal"].phase === "open", "rooms/personal: " + JSON.stringify(store["rooms/personal"]));
    expect(await vis(o, "#ptBox") && (await txt(o, "#ptCount")).startsWith("1 persona su 5"), "#ptBox/#ptCount: " + (await txt(o, "#ptCount")));
    const seatsVis = await o.locator("#seats .seat").evaluateAll((l) => l.filter((e) => e.offsetParent !== null).length);
    expect(await vis(o, "#seats") && seatsVis === 5, "posti visibili: " + seatsVis + " invece di 5");
    for (const s of ["#coachBox", "#stageWait", "#stageLive", "#startBox", "#botTools", "#wClock"]) expect(!(await vis(o, s)), s + " si vede nella sala Personal trainer");
    expect(await vis(o, "#callBox") && await vis(o, "#vidOn") && await vis(o, "#callLink"), "manca la videochiamata");
    expect(/^https:\/\/meet\.jit\.si\/PalestraLive-personal-[a-z0-9]+#/.test(await o.getAttribute("#callLink", "href")), "link Jitsi: " + (await o.getAttribute("#callLink", "href")));
    await openChat(o);
    expect(await vis(o, "#chatBox"), "manca la chat");
    await g.waitForTimeout(500);
    expect((await txt(g, card + " .pill")) === "Lezione in corso", "per gli altri la scheda dice: " + (await txt(g, card + " .pill")));
    expect((await txt(g, card + " .count")).startsWith("1 di 5"), "conteggio: " + (await txt(g, card + " .count")));
    await enter(g, 4); await o.waitForTimeout(800);
    expect((await txt(o, "#ptCount")).startsWith("2 persone su 5"), "con 2 persone: " + (await txt(o, "#ptCount")));
    expect((await o.locator("#seats .seat.on").count()) === 2, "posti occupati visti: " + (await o.locator("#seats .seat.on").count()));
    await o.waitForTimeout(7000); // nessuno parte, nessuno viene buttato fuori
    expect(await vis(o, "#ptBox") && await vis(g, "#ptBox") && !(await vis(o, "#stageLive")), "dopo 7 s qualcosa è cambiato");
    expect(!Object.keys(store).some((k) => k.startsWith("rooms/personal/live/")), "è partito un corso nella sala Personal trainer");
    expect(o.errors.length + g.errors.length === 0, "errori: " + o.errors.concat(g.errors).join(" | "));
  });

  await test("T42", "Sala Personal trainer: videochiamata tra due persone", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", camera: true, no3d: true });
    const b = await newPerson(browser, { uid: "u_b", name: "Trainer", camera: true, no3d: true });
    await enter(a, 4); await enter(b, 4);
    await a.click("#vidOn"); await b.click("#vidOn");
    let ok = false;
    for (let i = 0; i < 30 && !ok; i++) { await a.waitForTimeout(500); ok = (await liveVideos(a)) === 2 && (await liveVideos(b)) === 2; }
    expect(ok, `dopo 15 s video con immagine: A ${await liveVideos(a)}, B ${await liveVideos(b)} | msg: ${await txt(a, "#vidMsg")}`);
    expect(a.errors.length + b.errors.length === 0, "errori: " + a.errors.concat(b.errors).join(" | "));
  });

  await test("T43", "Sala Personal trainer piena (5): la sesta persona non entra", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const f = await newPerson(browser, { uid: "u_f", name: "Sesta" });
    await enter(a, 4);
    const cyc = store["rooms/personal"].cycle;
    // altre 4 persone vere (dati scritti direttamente nel database finto)
    for (let i = 1; i <= 4; i++) store["rooms/personal/members/u_x" + i] = { name: "Persona " + i, joinedAt: Date.now() + i, seen: Date.now(), cycle: cyc, photo: null };
    broadcast(); await f.waitForTimeout(1500);
    const btn = f.locator("#grid .card .btn").nth(4);
    expect(await btn.isDisabled() && (await btn.innerText()) === "Piena", "la sesta persona vede: '" + (await btn.innerText()) + "' disabled=" + (await btn.isDisabled()));
    expect((await txt(f, "#grid .card:nth-child(5) .count")).startsWith("5 di 5"), "conteggio: " + (await txt(f, "#grid .card:nth-child(5) .count")));
    // anche se il pulsante fosse ancora attivo (dati in arrivo), entrare viene rifiutato
    await f.evaluate(() => { const b = document.querySelectorAll("#grid .card .btn")[4]; b.disabled = false; b.click(); });
    await f.waitForTimeout(800);
    expect(await vis(f, "#lobby") && !(await vis(f, "#room")), "la sesta persona è entrata");
    expect((await txt(f, "#toast")).includes("La sala è piena"), "messaggio: " + (await txt(f, "#toast")));
    expect(!store["rooms/personal/members/u_f"], "la sesta persona ha un posto nel database");
    expect((await txt(a, "#ptCount")).startsWith("5 persone su 5"), "A vede: " + (await txt(a, "#ptCount")));
  });

  await test("T44", "Da Personal trainer a una sala normale: coach e 10 posti tornano; niente scorrimento a 360 px", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true, viewport: { width: 360, height: 740 } });
    expect((await overX(a)) <= 0, "la lobby con 5 sale esce dallo schermo di " + (await overX(a)) + "px: " + (await whoOver(a)));
    await enter(a, 4);
    expect((await overX(a)) <= 0, "la sala Personal trainer esce dallo schermo di " + (await overX(a)) + "px: " + (await whoOver(a)));
    await a.screenshot({ path: path.join(__dirname, "shot-phone-personal.png") });
    await a.click("#leave2"); await a.waitForTimeout(400);
    await enter(a, 0); await a.waitForTimeout(500);
    const seatsVis = await a.locator("#seats .seat").evaluateAll((l) => l.filter((e) => e.offsetParent !== null).length);
    expect(seatsVis === 10, "nella sala Yoga si vedono " + seatsVis + " posti invece di 10");
    expect(await vis(a, "#coachBox") && await vis(a, "#stageWait") && !(await vis(a, "#ptBox")), "il coach o il timer non tornano (o resta #ptBox)");
    expect((await a.locator("#lSteps li").count()) > 0, "l'elenco dei blocchi è vuoto");
    expect(a.errors.length === 0, "errori: " + a.errors.join(" | "));
  });

  await test("T45", "Quando il corso parte con più persone vere, la sala viene riaperta una volta sola (un solo ciclo nuovo)", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", owner: true, no3d: true });
    const ps = [a];
    for (let i = 0; i < 3; i++) ps.push(await newPerson(browser, { uid: "u_b" + i, name: "Amica" + i, no3d: true }));
    for (const p of ps) await enter(p, 0);
    roomSets = [];
    await a.click("#fillBots"); await a.waitForTimeout(4000);
    for (const p of ps) expect(await vis(p, "#stageLive"), "qualcuno non è nel corso");
    const resets = roomSets.filter((x) => x.p === "rooms/yoga" && x.data.phase === "idle");
    const cycles = [...new Set(resets.map((x) => x.data.cycle))];
    // se la sala viene riaperta più volte con cicli diversi, chi entra nel frattempo può essere buttato fuori ("La sala è stata riaperta")
    expect(cycles.length === 1, "la sala è stata riaperta " + resets.length + " volte con " + cycles.length + " cicli diversi");
  });

  // ---------- Sale gemelle (T46+) ----------
  const NAMES = ["Yoga", "HIIT", "Pilates", "Stretching", "Personal trainer"];

  await test("T46", "Sale gemelle: senza corsi partiti c'è una sola scheda per sala, con il nome semplice e 'N di 10 posti occupati'", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara" });
    let l = await lobbyCards(c);
    expect(l.length === 5 && !l.some((x) => x.twin), "schede: " + showCards(l));
    expect(l.map((x) => x.title).join(",") === NAMES.join(","), "titoli: " + l.map((x) => x.title).join(","));
    expect(l[0].count === "0 di 10 posti occupati", "conteggio Yoga vuota: " + l[0].count);
    await enter(a, 0); await c.waitForTimeout(800);
    l = await lobbyCards(c);
    expect(l.length === 5 && !l.some((x) => x.twin), "con una persona in attesa compare una gemella: " + showCards(l));
    expect(l[0].title === "Yoga" && l[0].pill === "In attesa", "Yoga in attesa: " + showCards(l));
    expect(l[0].count === "1 di 10 posti occupati", "conteggio: '" + l[0].count + "'");
    expect(!l.some((x) => /in corso adesso/.test(x.count)), "c'è ancora 'in corso adesso': " + showCards(l));
  });

  await test("T47", "Sale gemelle: con 'Inizia ora' compare 'Yoga 1' (in allenamento) prima di 'Yoga 2' libera ed entrabile", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa" });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara" });
    await enter(a, 0); await a.click("#startNow"); await c.waitForTimeout(2500);
    expect(await vis(a, "#stageLive"), "il corso non è partito");
    const l = await lobbyCards(c);
    expect(l.length === 6 && l.filter((x) => x.twin).length === 1, "schede: " + showCards(l));
    const t = l[0], m = l[1];
    expect(t.twin && !m.twin, "la gemella non sta subito prima della Yoga principale: " + showCards(l));
    expect(t.title === "Yoga 1", "titolo gemella: " + t.title);
    expect(t.pill === "In allenamento", "pill gemella: " + t.pill);
    expect(/^Il corso finisce tra (40:00|39:5\d)$/.test(t.status), "stato gemella: '" + t.status + "'");
    expect(t.count === "1 persona si sta allenando", "persone gemella: '" + t.count + "'");
    expect(t.btn === "Si sta allenando" && t.dis, "pulsante gemella: " + t.btn + " spento=" + t.dis);
    expect(m.title === "Yoga 2" && m.pill === "Libera" && m.btn === "Entra" && !m.dis, "scheda principale: " + showCards([m]));
    expect(m.count === "0 di 10 posti occupati", "conteggio principale: '" + m.count + "'");
    expect(l.slice(2).map((x) => x.title).join(",") === NAMES.slice(1).join(","), "le altre sale sono cambiate: " + showCards(l.slice(2)));
    expect(await c.locator("#grid .card.twin").first().isVisible(), "la scheda gemella non si vede");
    // dalla scheda principale si entra in un gruppo nuovo, in attesa
    await enter(c, 0); await c.waitForTimeout(800);
    expect(await vis(c, "#stageWait") && !(await vis(c, "#stageLive")), "entrando da 'Yoga 2' non sono in sala d'attesa");
    expect(store["rooms/yoga/members/u_c"].cycle !== store["rooms/yoga/members/u_a"].cycle, "C è finita nel gruppo che si sta allenando");
    expect(a.errors.length + c.errors.length === 0, "errori: " + a.errors.concat(c.errors).join(" | "));
  });

  await test("T48", "Sale gemelle: due corsi Yoga partiti -> 'Yoga 1' e 'Yoga 2' in ordine di partenza, la libera è 'Yoga 3'", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    const a2 = await newPerson(browser, { uid: "u_a2", name: "Anna", no3d: true });
    const b = await newPerson(browser, { uid: "u_b", name: "Marco", no3d: true });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara", no3d: true });
    await enter(a, 0); await enter(a2, 0); await a.click("#startNow"); await a.waitForTimeout(2000);
    await enter(b, 0); await b.waitForTimeout(800); await b.click("#startNow"); await c.waitForTimeout(2500);
    expect(await vis(b, "#stageLive") && await vis(a, "#stageLive"), "i due corsi non sono tutti e due partiti");
    const l = await lobbyCards(c);
    expect(l.length === 7, "schede: " + showCards(l));
    expect(l[0].twin && l[1].twin && !l[2].twin, "ordine schede: " + showCards(l));
    expect(l[0].title === "Yoga 1" && l[0].count === "2 persone si stanno allenando", "prima gemella (corso partito per primo, 2 persone): " + showCards([l[0]]));
    expect(l[1].title === "Yoga 2" && l[1].count === "1 persona si sta allenando", "seconda gemella (1 persona): " + showCards([l[1]]));
    expect(l[0].pill === "In allenamento" && l[1].pill === "In allenamento" && l[0].dis && l[1].dis, "pill/pulsanti gemelle: " + showCards(l.slice(0, 2)));
    expect(l[2].title === "Yoga 3" && l[2].btn === "Entra" && !l[2].dis, "scheda principale: " + showCards([l[2]]));
    expect(l.slice(3).map((x) => x.title).join(",") === NAMES.slice(1).join(","), "le altre sale: " + showCards(l.slice(3)));
    // dopo qualche secondo l'ordine resta lo stesso
    await c.waitForTimeout(3000);
    const l2 = await lobbyCards(c);
    expect(l2.map((x) => x.title + "/" + x.count).join("|") === l.map((x) => x.title + "/" + x.count).join("|"), "dopo 3 s la lobby è cambiata: " + showCards(l2));
  });

  await test("T49", "Sale gemelle: quando escono tutti dal corso la scheda 'Yoga 1' sparisce e torna 'Yoga'", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara", no3d: true });
    await enter(a, 0); await a.click("#startNow"); await c.waitForTimeout(2500);
    let l = await lobbyCards(c);
    expect(l.length === 6 && l[0].title === "Yoga 1", "la gemella non compare: " + showCards(l));
    await a.click("#leave2"); await c.waitForTimeout(1500);
    l = await lobbyCards(c);
    expect(l.length === 5 && !l.some((x) => x.twin), "dopo l'uscita la gemella resta: " + showCards(l));
    expect(l[0].title === "Yoga" && l[0].btn === "Entra" && !l[0].dis, "la principale non torna 'Yoga': " + showCards([l[0]]));
    // anche nella lobby di chi è uscita
    const la = await lobbyCards(a);
    expect(la.length === 5 && la[0].title === "Yoga", "lobby di A: " + showCards(la));
  });

  await test("T50", "Sale gemelle: a fine corso (orario di fine passato) la scheda gemella sparisce anche se la persona è ancora collegata", async () => {
    const c = await newPerson(browser, { uid: "u_c", name: "Sara", no3d: true });
    const now = Date.now();
    // corso finto scritto nel database: 1 persona collegata, finisce tra 4 secondi
    store["rooms/yoga"] = { phase: "idle", cycle: "cnuovo", endsAt: null };
    store["rooms/yoga/live/cvecchio"] = { liveAt: now - 60000, liveEndsAt: now + 4000 };
    store["rooms/yoga/members/u_x"] = { name: "Persona", joinedAt: now - 70000, seen: now, cycle: "cvecchio", photo: null };
    broadcast(); await c.waitForTimeout(1200);
    let l = await lobbyCards(c);
    expect(l.length === 6 && l[0].twin && l[0].title === "Yoga 1" && l[1].title === "Yoga 2", "la gemella non compare: " + showCards(l));
    expect(/^Il corso finisce tra 0:0[1-4]$/.test(l[0].status), "stato: '" + l[0].status + "'");
    await c.waitForTimeout(4500);
    l = await lobbyCards(c);
    expect(l.length === 5 && !l.some((x) => x.twin) && l[0].title === "Yoga", "dopo la fine del corso: " + showCards(l));
    expect(c.errors.length === 0, "errori: " + c.errors.join(" | "));
  });

  await test("T51", "Sale gemelle: la sala Personal trainer non ha mai schede gemelle", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara", no3d: true });
    await enter(a, 4); await c.waitForTimeout(800);
    // anche con un "corso" scritto per sbaglio nel database della sala Personal trainer
    const now = Date.now();
    store["rooms/personal/live/czz"] = { liveAt: now - 1000, liveEndsAt: now + 2400000 };
    store["rooms/personal/members/u_y"] = { name: "Altra", joinedAt: now, seen: now, cycle: "czz", photo: null };
    broadcast(); await c.waitForTimeout(1500);
    const l = await lobbyCards(c);
    expect(l.length === 5 && !l.some((x) => x.twin), "schede: " + showCards(l));
    expect(l[4].title === "Personal trainer", "titolo: " + l[4].title);
    expect(l[4].pill === "Lezione in corso" && l[4].count === "1 di 5 posti occupati", "scheda Personal trainer: " + showCards([l[4]]));
  });

  await test("T52", "Sale gemelle: il corso parte a timer scaduto (20 s) e compare 'Stretching 1'", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true, no3d: true });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara", no3d: true });
    await o.check("#quick"); await enter(o, 3);
    await c.waitForTimeout(1000);
    let l = await lobbyCards(c);
    expect(l.length === 5 && l[3].title === "Stretching" && l[3].pill === "In attesa", "prima della partenza: " + showCards(l));
    await c.waitForTimeout(22000);
    expect(await vis(o, "#stageLive"), "dopo 20 s il corso non è partito");
    l = await lobbyCards(c);
    expect(l.length === 6 && l[3].twin && l[3].title === "Stretching 1" && l[3].count === "1 persona si sta allenando", "gemella: " + showCards(l));
    expect(!l[4].twin && l[4].title === "Stretching 2" && l[4].pill === "Libera" && !l[4].dis, "principale: " + showCards([l[4]]));
    expect(l.slice(0, 3).every((x) => !x.twin), "gemelle in altre sale: " + showCards(l));
  });

  await test("T53", "Sale gemelle: telefono 360 px, la lobby con una scheda gemella non esce dallo schermo", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    const c = await newPerson(browser, { uid: "u_c", name: "Sara", no3d: true, viewport: { width: 360, height: 740 } });
    await enter(a, 0); await a.click("#startNow"); await c.waitForTimeout(2500);
    expect((await c.locator("#grid .card.twin").count()) === 1, "la gemella non compare");
    expect((await overX(c)) <= 0, "la lobby esce dallo schermo di " + (await overX(c)) + "px: " + (await whoOver(c)));
    await c.screenshot({ path: path.join(__dirname, "shot-phone-twins.png") });
  });

  // ---------- Dati "cattivi" nel database (T54+, revisione di robustezza di Donato, 18/12) ----------
  // i dati vengono scritti a mano nel database finto, come farebbe una persona dispettosa o una versione sbagliata della pagina
  const plErrors = (p) => p.evaluate(() => window.__plErrors || 0);
  const typeErrors = (p) => p.errors.filter((e) => /TypeError|is not a function|Cannot read/.test(e));
  const secs = (t) => { const m = /^(\d+):(\d\d)$/.exec(String(t).trim()); return m ? +m[1] * 60 + +m[2] : NaN; };
  // testo del timer nella scheda principale di una sala (es. "4:51")
  const cardClock = (p, i) => p.locator("#grid > .card:not(.twin)").nth(i).locator(".status b").first().innerText().catch(() => "");

  await test("T54", "Dati cattivi: corso 'constructor' in Yoga: la lobby continua ad aggiornarsi, niente schede doppie, nessun errore", async () => {
    const b = await newPerson(browser, { uid: "u_b", name: "Marco", no3d: true });
    await enter(b, 1); // Marco aspetta in HIIT: il suo timer deve continuare a scendere nella lobby di Elisa
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    const now = Date.now();
    store["rooms/yoga/live/constructor"] = { liveAt: now - 1000, liveEndsAt: now + 2400000 };
    store["rooms/yoga/members/u_x"] = { name: "Dispettoso", joinedAt: now, seen: now, cycle: "constructor", photo: null };
    broadcast(); await a.waitForTimeout(1500);
    const t1 = secs(await cardClock(a, 1)); await a.waitForTimeout(3000); const t2 = secs(await cardClock(a, 1));
    expect(t1 > 0 && t2 > 0 && t2 < t1, "il timer di HIIT nella lobby non scende: " + t1 + " -> " + t2);
    let l = await lobbyCards(a);
    const yogaTwins = l.filter((x) => x.twin && /^Yoga/.test(x.title));
    // "constructor" è un nome di corso valido per la pagina (lettere e numeri): al massimo UNA scheda gemella, coerente
    expect(yogaTwins.length <= 1, "schede gemelle Yoga doppie: " + showCards(l));
    expect(yogaTwins.every((x) => x.count === "1 persona si sta allenando"), "scheda gemella strana: " + showCards(l));
    expect(l.length === 5 + yogaTwins.length, "schede: " + showCards(l));
    // la sala Yoga funziona ancora: Marco esce da HIIT ed entra in Yoga, il suo timer scende
    await b.click("#leave2"); await b.waitForTimeout(400); await enter(b, 0);
    expect(await vis(b, "#room"), "Yoga non si apre");
    const r1 = secs(await txt(b, "#wClock")); await b.waitForTimeout(2200); const r2 = secs(await txt(b, "#wClock"));
    expect(r2 < r1, "il timer della sala non scende: " + r1 + " -> " + r2);
    expect((await plErrors(a)) === 0 && (await plErrors(b)) === 0, "errori contati: Elisa " + (await plErrors(a)) + ", Marco " + (await plErrors(b)) + " | " + a.errors.concat(b.errors).join(" | "));
    expect(typeErrors(a).length === 0, "TypeError: " + typeErrors(a).join(" | "));
    // se il "corso" sparisce (la persona esce) la sua scheda gemella deve sparire
    delete store["rooms/yoga/members/u_x"]; broadcast(); await a.waitForTimeout(1500);
    l = await lobbyCards(a);
    expect(!l.some((x) => x.twin), "la scheda gemella del corso 'constructor' resta anche quando non c'è più nessuno: " + showCards(l));
  });

  await test("T55", "Dati cattivi: un posto con il nome numerico (5): si entra nella stessa sala, il timer scende, nessun errore", async () => {
    const now = Date.now();
    store["rooms/yoga"] = { phase: "waiting", cycle: "cycnum01", endsAt: now + 300000, waitMs: 300000, liveAt: null, liveEndsAt: null };
    store["rooms/yoga/members/u_x"] = { name: 5, joinedAt: now - 1000, seen: now, cycle: "cycnum01", photo: null };
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    expect((await mtxt(a, 0, ".count")) === "1 di 10 posti occupati", "nella lobby: " + (await mtxt(a, 0, ".count")));
    await enter(a, 0);
    expect(await vis(a, "#room"), "la sala non si apre");
    expect((await txt(a, "#wCount")).startsWith("2 di 10"), "conteggio: " + (await txt(a, "#wCount")));
    const r1 = secs(await txt(a, "#wClock")); await a.waitForTimeout(2200); const r2 = secs(await txt(a, "#wClock"));
    expect(r1 > 0 && r2 < r1, "il timer non scende: " + r1 + " -> " + r2);
    expect((await plErrors(a)) === 0 && typeErrors(a).length === 0, "errori: " + (await plErrors(a)) + " " + a.errors.join(" | "));
  });

  await test("T56", "Dati cattivi: un posto con l'orario 'visto' nel futuro lontano non occupa il posto", async () => {
    const now = Date.now();
    store["rooms/yoga"] = { phase: "waiting", cycle: "cycfut01", endsAt: now + 300000, waitMs: 300000, liveAt: null, liveEndsAt: null };
    store["rooms/yoga/members/u_ghost"] = { name: "Fantasma", joinedAt: now - 1000, seen: 9000000000000000, cycle: "cycfut01", photo: null };
    store["rooms/hiit"] = { phase: "waiting", cycle: "cycfut02", endsAt: now + 300000, waitMs: 300000, liveAt: null, liveEndsAt: null };
    store["rooms/hiit/members/u_ghost"] = { name: "Fantasma", joinedAt: now - 1000, seen: now + 3600000, cycle: "cycfut02", photo: null };
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    for (const i of [0, 1]) {
      const c = await mtxt(a, i, ".count"), pl = await mtxt(a, i, ".pill");
      expect(c === "0 di 10 posti occupati" && pl === "Libera", "sala " + i + ": " + pl + " / " + c);
    }
    expect(!(await a.locator("#grid").innerText()).includes("16666"), "orari assurdi nella lobby");
    await enter(a, 0);
    expect((await txt(a, "#wCount")).startsWith("1 di 10"), "il fantasma conta in sala: " + (await txt(a, "#wCount")));
    expect((await plErrors(a)) === 0, "errori: " + a.errors.join(" | "));
  });

  await test("T57", "Dati cattivi: 'bot: true' su un posto normale non lo rende eterno (scade come una persona); i veri ospite 'bot-' restano", async () => {
    const now = Date.now(), old = now - 400000; // visti 400 s fa: una persona sarebbe già "uscita" (300 s)
    store["rooms/yoga"] = { phase: "waiting", cycle: "cycbot01", endsAt: now + 300000, waitMs: 300000, liveAt: null, liveEndsAt: null };
    store["rooms/yoga/members/u_finto"] = { name: "Finto", bot: true, joinedAt: old, seen: old, cycle: "cycbot01", photo: null };
    store["rooms/hiit"] = { phase: "waiting", cycle: "cycbot02", endsAt: now + 300000, waitMs: 300000, liveAt: null, liveEndsAt: null };
    store["rooms/hiit/members/bot-abc123"] = { name: "Ospite 1", bot: true, joinedAt: old, seen: old, cycle: "cycbot02", photo: null };
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    expect((await mtxt(a, 0, ".count")) === "0 di 10 posti occupati", "Yoga: il posto 'u_finto' con bot:true conta ancora: " + (await mtxt(a, 0, ".count")));
    expect((await mtxt(a, 1, ".count")) === "1 di 10 posti occupati", "HIIT: l'ospite di prova 'bot-' non conta più: " + (await mtxt(a, 1, ".count")));
    expect((await plErrors(a)) === 0, "errori: " + a.errors.join(" | "));
  });

  await test("T58", "Dati cattivi: sale con 'endsAt' mancante o 'domani' e corso senza orario di fine: niente 'NaN', niente sala bloccata 'In chiusura'", async () => {
    const now = Date.now();
    store["rooms/hiit"] = { phase: "waiting", cycle: "cycnan01" };
    store["rooms/hiit/members/u_x"] = { name: "Tizio", joinedAt: now, seen: now, cycle: "cycnan01", photo: null };
    store["rooms/pilates"] = { phase: "waiting", cycle: "cycnan02", endsAt: "domani", waitMs: "tanto" };
    store["rooms/pilates/members/u_a"] = { name: "Elisa", joinedAt: now - 2000, seen: now, cycle: "cycnan02", photo: null }; // Elisa è già dentro (ricarica)
    store["rooms/stretching"] = { phase: "live", cycle: "cycnan03" };
    store["rooms/stretching/members/u_y"] = { name: "Caio", joinedAt: now, seen: now, cycle: "cycnan03", photo: null };
    store["rooms/yoga"] = { phase: "boh", cycle: 12345, endsAt: {}, liveEndsAt: [] };
    const c = await newPerson(browser, { uid: "u_c", name: "Sara", no3d: true });
    await c.waitForTimeout(1200);
    const lob = await c.locator("#grid").innerText();
    expect(!/NaN/.test(lob), "NaN nella lobby: " + showCards(await lobbyCards(c)));
    expect((await mtxt(c, 3, ".pill")) !== "In chiusura", "Stretching bloccata 'In chiusura'");
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    await a.waitForTimeout(2500);
    expect(await vis(a, "#room"), "Elisa non torna nella sua sala Pilates");
    const room = await a.locator("#room").innerText();
    expect(!/NaN/.test(room), "NaN nella sala: " + room.slice(0, 200));
    expect(!/NaN/.test(await c.locator("body").innerText()), "NaN nella pagina di Sara");
    expect((await plErrors(a)) === 0 && (await plErrors(c)) === 0, "errori: " + a.errors.concat(c.errors).join(" | "));
  });

  // quante volte rooms/<sala> è stata riaperta (scritture "idle") e quanti cicli diversi
  const reopenStats = (room) => { const r = roomSets.filter((x) => x.p === "rooms/" + room && x.data && x.data.phase === "idle"); return { n: r.length, cycles: new Set(r.map((x) => x.data.cycle)).size }; };

  await test("T59", "Partenza con 'Inizia ora' e database lento (1,5 s): la sala viene riaperta 1 volta, nessuna scrittura ripetuta", async () => {
    const ps = [];
    for (const [u, n] of [["u_a", "Elisa"], ["u_b", "Marco"], ["u_c", "Sara"]]) ps.push(await newPerson(browser, { uid: u, name: n, no3d: true }));
    for (const p of ps) await enter(p, 0);
    roomSets = []; broadcastDelay = 1500;
    await ps[0].click("#startNow"); await ps[0].waitForTimeout(9000);
    const st = reopenStats("yoga");
    expect(st.n >= 1 && st.n <= 2 && st.cycles === 1, "riaperture: " + st.n + " scritture, " + st.cycles + " cicli diversi");
    for (const p of ps) expect(await vis(p, "#stageLive"), "qualcuno non è nel corso");
    for (const p of ps) expect((await plErrors(p)) === 0, "errori: " + p.errors.join(" | "));
  });

  await test("T60", "Partenza a timer scaduto (20 s) con 3 persone e database lento (1,5 s): al massimo 2 riaperture, un solo ciclo", async () => {
    const ps = [await newPerson(browser, { uid: "u_a", name: "Elisa", owner: true, no3d: true })];
    await ps[0].check("#quick"); await enter(ps[0], 0);
    for (const [u, n] of [["u_b", "Marco"], ["u_c", "Sara"]]) { const p = await newPerson(browser, { uid: u, name: n, no3d: true }); ps.push(p); await enter(p, 0); }
    roomSets = []; broadcastDelay = 1500;
    await ps[0].waitForTimeout(28000);
    const st = reopenStats("yoga");
    expect(st.n >= 1 && st.n <= 2 && st.cycles === 1, "riaperture: " + st.n + " scritture, " + st.cycles + " cicli diversi");
    for (const p of ps) expect(await vis(p, "#stageLive"), "qualcuno non è nel corso");
    const lv = Object.keys(store).filter((k) => k.startsWith("rooms/yoga/live/"));
    expect(lv.length === 1, "corsi salvati: " + lv.join(", "));
  });

  await test("T61", "Il primo della fila è un 'fantasma' (orario poco nel futuro): dopo circa 10 s fa partire il corso il secondo", async () => {
    const now = Date.now();
    store["rooms/yoga"] = { phase: "waiting", cycle: "cycgho01", endsAt: now + 15000, waitMs: 20000, liveAt: null, liveEndsAt: null };
    // il fantasma è entrato per primo e il suo orario è 5 minuti nel futuro: conta come presente, ma non c'è nessuna pagina
    store["rooms/yoga/members/u_ghost"] = { name: "Fantasma", joinedAt: now - 60000, seen: now + 300000, cycle: "cycgho01", photo: null };
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    const card = showCards((await lobbyCards(a)).slice(0, 1));
    expect(!(await a.locator("#grid .card:not(.twin) .btn").first().isDisabled()), "non si può entrare in Yoga: " + card);
    await enter(a, 0);
    expect((await txt(a, "#wCount")).startsWith("2 di 10"), "conteggio: " + (await txt(a, "#wCount")));
    await a.waitForFunction(() => !document.querySelector("#stageLive").hidden, null, { timeout: 30000 }).catch(() => {});
    expect(await vis(a, "#stageLive"), "il corso non è partito: " + (await txt(a, "#wClock")));
    expect(liveDoc("yoga") && liveDoc("yoga").cycle === "cycgho01", "corso non salvato");
  });

  await test("T62", "Un ascolto del database cade: avviso 'riprovo…', poi riparte da solo e la sala si aggiorna", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    const n = await a.evaluate(() => window.__failListen("rooms/yoga/members"));
    expect(n === 1, "ascolti trovati: " + n);
    await a.waitForTimeout(300);
    expect(await vis(a, "#notice"), "nessun avviso");
    expect((await txt(a, "#notice")).includes("riprovo"), "avviso: " + (await txt(a, "#notice")));
    const b = await newPerson(browser, { uid: "u_b", name: "Marco", no3d: true });
    await enter(b, 0);
    await a.waitForTimeout(9000);
    expect(await a.locator("#notice").isHidden(), "l'avviso resta: " + (await txt(a, "#notice")));
    expect((await mtxt(a, 0, ".count")) === "1 di 10 posti occupati", "Yoga non si aggiorna dopo la ripresa: " + (await mtxt(a, 0, ".count")));
  });

  await test("T63", "Un ascolto cade e riparte per chi ha solo la lettura: l'avviso 'solo in lettura' non sparisce", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", canWrite: false, no3d: true });
    expect((await txt(a, "#notice")).includes("lettura"), "avviso iniziale: " + (await txt(a, "#notice")));
    await a.evaluate(() => window.__failListen("rooms/hiit/members"));
    await a.waitForTimeout(9500);
    expect(await vis(a, "#notice") && (await txt(a, "#notice")).includes("lettura"), "dopo la ripresa l'avviso è: '" + (await txt(a, "#notice")) + "'");
  });

  await test("T64", "Errori ripetuti: vengono contati (window.__plErrors) e dopo 5 compare una sola volta 'Qualcosa non va'", async () => {
    const a = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    await a.evaluate(() => { for (let i = 0; i < 4; i++) setTimeout(() => { throw new Error("prova " + i); }, 0); });
    await a.waitForTimeout(300);
    expect((await plErrors(a)) === 4, "errori contati: " + (await plErrors(a)));
    expect(!(await txt(a, "#toast")).includes("Qualcosa non va"), "avviso troppo presto");
    await a.evaluate(() => { Promise.reject(new Error("prova promessa")); });
    await a.waitForTimeout(300);
    expect((await plErrors(a)) === 5, "errori contati: " + (await plErrors(a)));
    expect((await txt(a, "#toast")).includes("Qualcosa non va"), "nessun avviso: " + (await txt(a, "#toast")));
    // la pagina continua a funzionare
    await enter(a, 0);
    expect(await vis(a, "#room"), "dopo gli errori non si entra più");
  });

  // ---------- Consenso, privacy, cancellazione dati, inviti Personal trainer (T65+) ----------
  const ls = (p, k) => p.evaluate((k) => localStorage.getItem(k), k);

  await test("T65", "Consenso 'Prima di entrare': compare cliccando Entra, 'Accetto' spento finché non ci sono le 3 spunte, Annulla non entra", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa", noConsent: true, no3d: true });
    expect((await ls(p, "pl-consent")) === null, "il consenso risulta già dato");
    expect(await p.locator("#consent").isHidden(), "il consenso è aperto prima di cliccare Entra");
    await enter(p, 0);
    expect(await vis(p, "#consent"), "cliccando Entra non compare 'Prima di entrare'");
    expect(await p.locator("#room").isHidden(), "è entrata senza consenso");
    expect(await p.locator("#consentYes").isDisabled(), "'Accetto ed entro' è attivo senza spunte");
    await p.check("#ckAge"); await p.check("#ckMed");
    expect(await p.locator("#consentYes").isDisabled(), "'Accetto ed entro' è attivo con 2 spunte su 3");
    await p.uncheck("#ckAge"); await p.check("#ckPriv");
    expect(await p.locator("#consentYes").isDisabled(), "'Accetto ed entro' è attivo senza la spunta dell'età");
    await p.click("#consentNo"); await p.waitForTimeout(300);
    expect(await p.locator("#consent").isHidden(), "Annulla non chiude la finestra");
    expect(await p.locator("#room").isHidden(), "con Annulla è entrata lo stesso");
    expect((await ls(p, "pl-consent")) === null, "con Annulla il consenso è stato salvato");
    expect(!Object.keys(store).some((k) => k.startsWith("rooms/yoga/members/")), "con Annulla ha preso un posto");
    // riaprendo, le spunte ripartono vuote
    await enter(p, 0);
    expect(await vis(p, "#consent"), "la seconda volta il consenso non compare");
    expect(!(await p.isChecked("#ckMed")) && !(await p.isChecked("#ckPriv")) && (await p.locator("#consentYes").isDisabled()), "le spunte di prima sono rimaste");
  });

  await test("T66", "Consenso: con le 3 spunte si entra nella sala, viene salvato (pl-consent=v1) e dopo il ricaricamento non viene richiesto", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa", noConsent: true, no3d: true });
    await enter(p, 1);
    await p.check("#ckAge"); await p.check("#ckMed"); await p.check("#ckPriv");
    expect(!(await p.locator("#consentYes").isDisabled()), "'Accetto ed entro' resta spento con tutte le spunte");
    await p.click("#consentYes"); await p.waitForTimeout(800);
    expect(await p.locator("#consent").isHidden(), "la finestra resta aperta");
    expect(await vis(p, "#room"), "non entra nella sala");
    expect(store["rooms/hiit/members/u_a"], "non ha preso il posto nella sala scelta (HIIT)");
    expect((await ls(p, "pl-consent")) === "v1", "consenso salvato: " + (await ls(p, "pl-consent")));
    await p.click("#leave2"); await p.waitForTimeout(500);
    await p.reload(); await p.evaluate((s) => window.__onStore(JSON.parse(s)), JSON.stringify(store)); await p.waitForTimeout(800);
    await enter(p, 0);
    expect(await p.locator("#consent").isHidden(), "dopo il ricaricamento il consenso viene richiesto di nuovo");
    expect(await vis(p, "#room"), "dopo il ricaricamento non entra");
  });

  await test("T67", "Privacy: il link in fondo alla lobby apre la finestra con i testi giusti; Chiudi ed Esc la chiudono; si apre anche dal consenso", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa", noConsent: true, no3d: true });
    expect(await p.locator("#privacy").isHidden(), "la privacy è aperta da sola");
    await p.click("#openPrivacy"); await p.waitForTimeout(200);
    expect(await vis(p, "#privacy"), "il link non apre la privacy");
    const tt = await p.locator("#privacyTitle").textContent(); // il testo è mostrato in maiuscolo dallo stile: si controlla il testo vero
    expect(tt.trim() === "Privacy", "titolo: " + tt);
    const t = (await p.locator("#privacy").textContent()).replace(/\s+/g, " ").toLowerCase(); // senza badare a maiuscole ("Non vengono registrati")
    for (const s of ["18 anni", "Avviso medico", "non vengono registrati"]) expect(t.includes(s.toLowerCase()), "nella privacy manca '" + s + "'");
    await p.click("#privacyClose"); await p.waitForTimeout(200);
    expect(await p.locator("#privacy").isHidden(), "Chiudi non chiude");
    await p.click("#openPrivacy"); await p.waitForTimeout(200);
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    expect(await p.locator("#privacy").isHidden(), "Esc non chiude la privacy");
    // dal consenso: la privacy si apre sopra, Esc chiude solo la privacy e il consenso resta
    await enter(p, 0);
    await p.click("#consentPrivacy"); await p.waitForTimeout(200);
    expect(await vis(p, "#privacy") && await vis(p, "#consent"), "dal consenso la privacy non si apre (o il consenso si chiude)");
    expect(!(await p.isChecked("#ckPriv")), "cliccando 'privacy' si è spuntata la casella");
    const onTop = await p.evaluate(() => { const r = document.querySelector("#privacyClose").getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && !!e.closest("#privacy"); });
    expect(onTop, "la privacy non sta sopra il consenso (il pulsante Chiudi è coperto)");
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    expect(await p.locator("#privacy").isHidden() && await vis(p, "#consent"), "Esc dalla privacy: privacy " + (await vis(p, "#privacy")) + ", consenso " + (await vis(p, "#consent")));
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    expect(await p.locator("#consent").isHidden() && await p.locator("#room").isHidden(), "il secondo Esc non chiude il consenso (o entra)");
    expect(p.errors.length === 0, "errori: " + p.errors.join(" | "));
  });

  // prepara i dati di Elisa (u_a) e di Marco (u_b) nel database finto
  function seedForget() {
    const now = Date.now();
    store["rooms/yoga/members/u_a"] = { name: "Elisa", joinedAt: now, seen: now, cycle: "cycfor01", photo: null };
    store["rooms/hiit/members/u_a"] = { name: "Elisa", joinedAt: now, seen: now, cycle: "cycfor02", photo: null };
    store["rooms/yoga/members/u_b"] = { name: "Marco", joinedAt: now, seen: now, cycle: "cycfor01", photo: null };
    store["rooms/yoga/chat/m1"] = { uid: "u_a", name: "Elisa", text: "ciao", at: now, cycle: "cycfor01" };
    store["rooms/pilates/chat/m2"] = { uid: "u_a", name: "Elisa", text: "eccomi", at: now, cycle: "cycfor03" };
    store["rooms/yoga/chat/m3"] = { uid: "u_b", name: "Marco", text: "ciao Elisa", at: now, cycle: "cycfor01" };
    store["rooms/yoga/sig/s1"] = { cycle: "cycfor01", a: "u_a", b: "u_b", v: 1, offer: "x", answer: null, av: null };
    store["rooms/personal/sig/s2"] = { cycle: "cycfor04", a: "u_c", b: "u_a", v: 1, offer: "x", answer: null, av: null };
    store["rooms/yoga/sig/s3"] = { cycle: "cycfor01", a: "u_b", b: "u_c", v: 1, offer: "x", answer: null, av: null };
    store["people/u_a"] = { photo: "upuax100000000000000000000000000" };
    store["people/u_b"] = { photo: "upubx100000000000000000000000000" };
    store["passes/u_a"] = { code: "provainvito1234" };
    store["passes/u_b"] = { code: "provainvito1234" };
    store["accounts/u_a"] = { avatar: "", name: "" };
    store["accounts/u_b"] = { avatar: "", name: "" };
  }

  await test("T68", "Cancella i miei dati: confermando, spariscono posti, messaggi, segnali video, people/passes/accounts e i dati salvati nel browser; quelli di Marco restano", async () => {
    seedForget();
    // senza consenso/invito automatici: dopo la cancellazione la pagina si ricarica e non devono essere rimessi dalla prova
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa", noConsent: true, noInvite: true, no3d: true });
    await p.evaluate(() => { localStorage.setItem("pl-consent", "v1"); localStorage.setItem("pl-invite", "provainvito1234"); localStorage.setItem("pl-name", "Elisa"); localStorage.setItem("pl-voice", "off"); });
    const dialogs = [];
    p.on("dialog", (d) => { dialogs.push(d.type() + ": " + d.message()); d.accept().catch(() => {}); });
    await p.click("#forgetMe");
    await p.waitForTimeout(3000);
    expect(dialogs.some((d) => d.startsWith("confirm")), "nessuna richiesta di conferma: " + dialogs.join(" | "));
    expect(dialogs.some((d) => d.startsWith("alert") && /cancellati/.test(d)), "nessun messaggio 'Fatto': " + dialogs.join(" | "));
    const left = Object.keys(store).filter((k) => /\/u_a$/.test(k) || (store[k] && (store[k].uid === "u_a" || store[k].a === "u_a" || store[k].b === "u_a")));
    expect(left.length === 0, "dati di Elisa rimasti: " + left.join(", "));
    for (const k of ["rooms/yoga/members/u_b", "rooms/yoga/chat/m3", "rooms/yoga/sig/s3", "people/u_b", "passes/u_b", "accounts/u_b"])
      expect(k in store, "cancellato per sbaglio un dato di altri: " + k);
    for (const k of ["pl-name", "pl-voice", "pl-invite", "pl-consent"]) expect((await ls(p, k)) === null, "nel browser resta " + k + " = " + (await ls(p, k)));
    const del = await p.evaluate(() => window.__deleted || []).catch(() => []);
    // dopo il ricaricamento window.__deleted si azzera: la foto viene controllata solo se la pagina non si è ancora ricaricata
    expect(!del.length || del.includes("upuax100000000000000000000000000"), "foto cancellata sbagliata: " + del.join(","));
  });

  await test("T69", "Cancella i miei dati: se annullo la conferma non viene cancellato niente", async () => {
    seedForget();
    const before = JSON.stringify(store);
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true });
    await p.evaluate(() => { localStorage.setItem("pl-name", "Elisa"); });
    const dialogs = [];
    p.on("dialog", (d) => { dialogs.push(d.type()); d.dismiss().catch(() => {}); });
    await p.click("#forgetMe"); await p.waitForTimeout(1500);
    expect(dialogs.join(",") === "confirm", "finestre: " + dialogs.join(","));
    const now = JSON.parse(JSON.stringify(store)), was = JSON.parse(before);
    const gone = Object.keys(was).filter((k) => !(k in now));
    expect(gone.length === 0, "cancellati lo stesso: " + gone.join(", "));
    for (const k of ["pl-name", "pl-consent", "pl-invite"]) expect((await ls(p, k)) !== null, "tolto dal browser: " + k);
    expect(!(await p.locator("#forgetMe").isDisabled()), "il pulsante resta spento dopo Annulla");
  });

  await test("T70", "Personal trainer su invito: senza invito 'Solo su invito' spento; con invito passes/<uid> e si entra; la proprietaria entra sempre", async () => {
    const g = await newPerson(browser, { uid: "u_g", name: "Gina", noInvite: true, no3d: true });
    let l = await lobbyCards(g);
    expect(l[4].title === "Personal trainer" && l[4].btn === "Solo su invito" && l[4].dis, "senza invito: " + showCards([l[4]]));
    expect(!("passes/u_g" in store), "passes scritto senza invito");
    await g.locator("#grid .card:not(.twin) .btn").nth(4).click({ force: true }).catch(() => {}); await g.waitForTimeout(400);
    expect(await g.locator("#room").isHidden(), "senza invito è entrata");
    const b = await newPerson(browser, { uid: "u_b", name: "Marco", no3d: true });
    await b.waitForTimeout(500);
    expect(store["passes/u_b"] && store["passes/u_b"].code === "provainvito1234", "passes/u_b: " + JSON.stringify(store["passes/u_b"]));
    l = await lobbyCards(b);
    expect(l[4].btn === "Entra" && !l[4].dis, "con invito: " + showCards([l[4]]));
    await enter(b, 4);
    expect(await vis(b, "#room") && store["rooms/personal/members/u_b"], "con invito non entra");
    const o = await newPerson(browser, { uid: "u_o", name: "Trainer", owner: true, noInvite: true, no3d: true });
    l = await lobbyCards(o);
    expect(!l[4].dis && l[4].btn !== "Solo su invito", "proprietaria: " + showCards([l[4]]));
    expect(!("passes/u_o" in store), "per la proprietaria viene scritto un passes");
    await enter(o, 4);
    expect(await vis(o, "#room"), "la proprietaria non entra");
    // la persona senza invito vede la sala occupata ma ancora 'Solo su invito'
    await g.waitForTimeout(500);
    l = await lobbyCards(g);
    expect(l[4].dis && l[4].btn === "Solo su invito", "senza invito, con la sala occupata: " + showCards([l[4]]));
  });

  await test("T71", "Link d'invito: aprendo la pagina con #invito=<codice> il codice si salva, l'indirizzo si pulisce e si entra in Personal trainer", async () => {
    const p = await newPerson(browser, { uid: "u_g", name: "Gina", noInvite: true, no3d: true });
    expect((await ls(p, "pl-invite")) === null, "invito già presente");
    // cambiare solo il pezzo dopo # non ricarica la pagina: si imposta e poi si ricarica, come aprire il link
    await p.evaluate(() => { location.hash = "invito=abcdefghijkl12"; }); await p.reload();
    await p.evaluate((s) => window.__onStore(JSON.parse(s)), JSON.stringify(store)); await p.waitForTimeout(800);
    expect((await ls(p, "pl-invite")) === "abcdefghijkl12", "pl-invite: " + (await ls(p, "pl-invite")));
    expect(!p.url().includes("invito"), "l'indirizzo contiene ancora l'invito: " + p.url());
    expect(store["passes/u_g"] && store["passes/u_g"].code === "abcdefghijkl12", "passes/u_g: " + JSON.stringify(store["passes/u_g"]));
    const l = await lobbyCards(p);
    expect(l[4].btn === "Entra" && !l[4].dis, "dopo il link: " + showCards([l[4]]));
    // un codice non valido (troppo corto) non viene salvato
    const q = await newPerson(browser, { uid: "u_h", name: "Ugo", noInvite: true, no3d: true });
    await q.evaluate(() => { location.hash = "invito=corto"; }); await q.reload(); await q.waitForTimeout(500);
    expect((await ls(q, "pl-invite")) === null, "codice non valido salvato: " + (await ls(q, "pl-invite")));
  });

  await test("T72", "Strumenti della proprietaria: link d'invito creato (invites/<codice>), mostrato e copiabile; 'Crea un link nuovo' cambia codice e cancella il vecchio", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Trainer", owner: true, no3d: true });
    await o.waitForTimeout(3800); // la pagina aspetta 3 secondi prima di creare il primo invito
    let inv = Object.keys(store).filter((k) => /^invites\/[^/]+$/.test(k));
    expect(inv.length === 1, "documenti invites: " + inv.join(", "));
    const c1 = inv[0].split("/")[1];
    expect(/^[A-Za-z0-9]{12,40}$/.test(c1), "codice non valido: " + c1);
    expect((await txt(o, "#inviteLink")).trim() === "https://elisaa88.github.io/palestra-live/#invito=" + c1, "link mostrato: " + (await txt(o, "#inviteLink")));
    expect(!(await o.locator("#inviteCopy").isDisabled()), "'Copia il link' è spento");
    // annullando la conferma non cambia niente
    o.once("dialog", (d) => d.dismiss().catch(() => {}));
    await o.click("#inviteNew"); await o.waitForTimeout(600);
    inv = Object.keys(store).filter((k) => /^invites\/[^/]+$/.test(k));
    expect(inv.length === 1 && inv[0] === "invites/" + c1, "dopo Annulla: " + inv.join(", "));
    o.once("dialog", (d) => d.accept().catch(() => {}));
    await o.click("#inviteNew"); await o.waitForTimeout(800);
    inv = Object.keys(store).filter((k) => /^invites\/[^/]+$/.test(k));
    expect(inv.length === 1 && inv[0] !== "invites/" + c1, "dopo 'Crea un link nuovo': " + inv.join(", "));
    const c2 = inv[0].split("/")[1];
    expect((await txt(o, "#inviteLink")).trim().endsWith("#invito=" + c2), "link mostrato: " + (await txt(o, "#inviteLink")));
    // se il codice c'è già, riaprendo la pagina non ne viene creato un altro
    // (nuova pagina con il database finto già pieno: altrimenti il finto manderebbe prima una risposta vuota)
    await o.context().close(); const o2 = await newPerson(browser, { uid: "u_o", name: "Trainer", owner: true, no3d: true, seedStore: true }); await o2.waitForTimeout(800);
    inv = Object.keys(store).filter((k) => /^invites\/[^/]+$/.test(k));
    expect(inv.length === 1 && inv[0] === "invites/" + c2, "dopo il ricaricamento: " + inv.join(", "));
    expect((await txt(o2, "#inviteLink")).trim().endsWith("#invito=" + c2), "link dopo il ricaricamento: " + (await txt(o2, "#inviteLink")));
    // una persona normale non vede gli strumenti e non crea inviti
    const g = await newPerson(browser, { uid: "u_g", name: "Gina", no3d: true });
    expect(!(await vis(g, "#inviteLink")), "un'ospite vede il link d'invito");
  });

  await test("T73", "Barra in basso (#dock): nascosta nella lobby, visibile in sala, nascosta con 'Corso finito'", async () => {
    const o = await newPerson(browser, { uid: "u_o", name: "Elisa", owner: true, clock: true, no3d: true });
    expect(!(await vis(o, "#dock")), "la barra si vede nella lobby");
    await enter(o, 3);
    expect(await vis(o, "#dock"), "la barra non si vede in sala d'attesa");
    await o.click("#fillBots"); await o.clock.runFor(4000);
    expect(await vis(o, "#stageLive"), "il corso non è partito");
    expect(await vis(o, "#dock"), "la barra non si vede durante il corso");
    await o.clock.fastForward(40 * 60 * 1000); await o.clock.runFor(3000);
    expect(await vis(o, "#stageDone"), "non compare 'Corso finito'");
    expect(!(await vis(o, "#dock")), "la barra si vede con 'Corso finito'");
    await o.click("#back"); await o.clock.runFor(500);
    expect(!(await vis(o, "#dock")), "la barra si vede tornando alle sale");
  });

  await test("T74", "Telefono 360x740: il pulsante Silenzia sta dentro il riquadro del coach ed è alto almeno 40 px", async () => {
    const p = await newPerson(browser, { uid: "u_a", name: "Elisa", no3d: true, viewport: { width: 360, height: 740 } });
    await enter(p, 0);
    expect(await vis(p, "#voiceBtn"), "il pulsante Silenzia non si vede");
    const r = await p.evaluate(() => {
      const b = document.querySelector("#voiceBtn"), c = document.querySelector("#coachBox");
      const x = b.getBoundingClientRect(), y = c.getBoundingClientRect();
      return { parent: !!b.closest("#coachBox"), h: x.height, inside: x.left >= y.left - 1 && x.right <= y.right + 1 && x.top >= y.top - 1 && x.bottom <= y.bottom + 1 };
    });
    expect(r.parent && r.inside, "il pulsante non sta dentro il riquadro del coach: " + JSON.stringify(r));
    expect(r.h >= 40, "il pulsante è alto " + r.h + " px");
  });

  await browser.close();
  const ok = results.filter((r) => r.ok).length;
  console.log(`\n${ok}/${results.length} prove superate`);
  fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(results, null, 2));
})();
