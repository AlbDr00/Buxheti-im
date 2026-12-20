// Buxheti Im – programi për Windows.
// Aplikacioni ndodhet brenda programit (dosja web/). Kur ka internet merret versioni më i ri nga
// albdr00.github.io (që përditësimet të vijnë vetë); pa internet hapet kopja brenda programit.
// Adresa mbetet e njëjtë, prandaj të dhënat, kyçja me Google/Dropbox dhe sinkronizimi punojnë njësoj.
const { app, BrowserWindow, shell, protocol, net, Menu } = require("electron");
const path = require("path");
const fs = require("fs");

const HOST = "albdr00.github.io";
const BASE = "/Buxheti-im/";
const START = "https://" + HOST + BASE;
const WEB = path.join(__dirname, "web");
const SMOKE = process.env.BX_SMOKE === "1";
const OFFLINE = process.env.BX_OFFLINE === "1";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".pdf": "application/pdf", ".txt": "text/plain; charset=utf-8" };

// Pa «Electron» në identifikim – disa shërbime (p.sh. Google) refuzojnë programet e panjohura.
app.userAgentFallback = app.userAgentFallback.replace(/\s?(Electron|BuxhetiIm|buxheti-im|Buxheti Im)\/\S+/gi, "");
if (SMOKE) app.disableHardwareAcceleration();
if (!SMOKE && !app.requestSingleInstanceLock()) app.quit();

function localFile(p) {
  let rel = decodeURIComponent(p.slice(BASE.length));
  if (!rel || rel.endsWith("/")) rel += "index.html";
  const f = path.normalize(path.join(WEB, rel));
  if (!f.startsWith(WEB)) return null;
  try { if (fs.statSync(f).isFile()) return f; } catch (e) {}
  return null;
}
function inside(u) {
  try {
    const x = new URL(u);
    if (["about:", "data:", "blob:"].includes(x.protocol)) return true;
    if (x.protocol !== "https:") return false;
    const h = x.hostname;
    return h === HOST || h === "google.com" || h.endsWith(".google.com") || h.endsWith(".googleusercontent.com") || h.endsWith(".gstatic.com") || h === "dropbox.com" || h.endsWith(".dropbox.com");
  } catch (e) { return false; }
}

let win = null;
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 420, minHeight: 600,
    title: "Buxheti Im", show: SMOKE ? true : false, backgroundColor: "#f4f1ea",
    icon: path.join(WEB, "icon-512.png"),
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  win.once("ready-to-show", () => { if (!SMOKE) { win.maximize(); win.show(); } });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url === "about:blank" || url === "" || inside(url)) return { action: "allow", overrideBrowserWindowOptions: { autoHideMenuBar: true } };
    shell.openExternal(url); return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => { if (!inside(url)) { e.preventDefault(); shell.openExternal(url); } });
  win.loadURL(START);
  if (SMOKE) win.webContents.once("did-finish-load", () => setTimeout(smoke, 6000));
}

app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle("https", async (req) => {
    const u = new URL(req.url);
    if (u.hostname === HOST && u.pathname.startsWith(BASE)) {
      if (!OFFLINE) {
        try { const r = await net.fetch(req, { bypassCustomProtocolHandlers: true }); if (r.ok || r.status === 304) return r; } catch (e) {}
      }
      const f = localFile(u.pathname);
      if (f) return new Response(fs.readFileSync(f), { status: 200, headers: { "content-type": MIME[path.extname(f).toLowerCase()] || "application/octet-stream", "cache-control": "no-cache" } });
      return new Response("", { status: 404 });
    }
    return net.fetch(req, { bypassCustomProtocolHandlers: true });
  });
  createWindow();
});
app.on("window-all-closed", () => app.quit());

// Provë automatike (vetëm në ndërtim, kur BX_SMOKE=1): kontrollon programin dhe ruan rezultatin.
async function smoke() {
  const out = process.env.BX_OUT || path.join(process.cwd(), "smoke");
  fs.mkdirSync(out, { recursive: true });
  const r = { offline: OFFLINE, ua: "", checks: {} };
  try {
    r.checks = await win.webContents.executeJavaScript(`(async()=>{const c={};
      c.title=document.title;c.uaClean=!/Electron|BuxhetiIm/i.test(navigator.userAgent);c.url=location.href;c.ua=navigator.userAgent;
      c.appLoaded=!!(document.querySelector('nav.tabs')||document.getElementById('sv'));
      c.vwSheet=!!document.querySelector('#sh-vw.on');
      try{localStorage.setItem('bx_smoke','1');c.storage=localStorage.getItem('bx_smoke')==='1'}catch(e){c.storage='ERR '+e}
      try{c.version=(await (await fetch('version.txt?x='+Date.now())).text()).trim()}catch(e){c.version='ERR '+e}
      if(!${OFFLINE}){
        try{const g=await fetch('https://www.googleapis.com/discovery/v1/apis?name=drive&preferred=true');c.googleGet=g.status}catch(e){c.googleGet='ERR '+e}
        try{const p=await fetch('https://postman-echo.com/post',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({bx:42})});const j=await p.json();c.postBody=j&&j.json&&j.json.bx===42}catch(e){c.postBody='ERR '+e}
      }
      return c})()`);
    r.ua = r.checks.ua;
  } catch (e) { r.error = String(e); }
  try { const img = await win.webContents.capturePage(); fs.writeFileSync(path.join(out, OFFLINE ? "offline.png" : "online.png"), img.toPNG()); } catch (e) { r.shotError = String(e); }
  fs.writeFileSync(path.join(out, OFFLINE ? "offline.json" : "online.json"), JSON.stringify(r, null, 2));
  app.quit();
}
