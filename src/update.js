// Keeps an installed copy current. The app opens instantly from its saved copy, then asks the
// server which build is newest. A newer one is downloaded, checked, saved, and switched to.
{
const BUILD = '__BUILD__', CACHE = 'glass-chords';
const session = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} }, drop(k) { try { sessionStorage.removeItem(k); } catch {} } };
const home = new URL('./', location.href).href;
let pill = null, busy = false, touched = false, waiting = '';
const occupied = () => !!document.querySelector('[id^=play-][aria-pressed=true],#playdraft[aria-pressed=true],#editor:not([hidden])');
['pointerdown', 'keydown'].forEach(n => addEventListener(n, () => touched = true, { capture: true, passive: true }));

function say(text, action) {
  pill?.remove();
  pill = document.createElement(action ? 'button' : 'div');
  pill.id = 'update'; pill.setAttribute('role', 'status'); pill.textContent = text;
  if (action) pill.addEventListener('click', action); else setTimeout(() => pill?.remove(), 3200);
  document.body.append(pill);
}
// Each build gets one automatic reload, ever. If that somehow doesn't take, the app keeps running as it is.
const tried = { get() { try { return localStorage.getItem('glass-chords-tried'); } catch { return 'unknown'; } }, set(v) { try { localStorage.setItem('glass-chords-tried', v); } catch {} } };
function switchOver(build) { tried.set(build); session.set('glass-chords-updated', '1'); location.reload(); }

async function check() {
  if (busy || !navigator.onLine) return;
  busy = true;
  try {
    const { build } = await (await fetch(home + 'version.json?t=' + Date.now(), { cache: 'no-store' })).json();
    if (build && build !== BUILD) {
      const res = await fetch(home + '?build=' + build, { cache: 'no-store' }), html = await res.clone().text();
      // Right after a push the server can briefly hand out the old page. Only switch to the real thing.
      if (res.ok && html.includes(`BUILD = '${build}'`)) {
        if ('caches' in window) await (await caches.open(CACHE)).put(home, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
        // On a fresh launch, switch straight away. Never cut off someone who is already playing.
        if (touched || tried.get() === build || tried.get() === 'unknown') { if (tried.get() !== build && tried.get() !== 'unknown') waiting = build; say('New version ready. Tap to reload', () => switchOver(build)); } else switchOver(build);
      }
    }
  } catch { /* offline, or the server is busy: try again next time */ }
  busy = false;
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (session.get('glass-chords-updated')) { session.drop('glass-chords-updated'); say('Updated to the latest version'); }
check();
// Phones often keep a web app in memory, so coming back to it counts as a launch too.
// An update that was held back goes in by itself as soon as the app is left or reopened with nothing going on.
document.addEventListener('visibilitychange', () => { if (waiting && !occupied()) return switchOver(waiting); if (!document.hidden) { if (!occupied()) touched = false; check(); } });
addEventListener('online', check);
}
