// Automatic update: each time Prayer Shield is opened or comes back on screen, it checks for a newer version
// and updates itself, so no one ever has to delete or re-add a home-screen icon. If someone has typed
// something, it asks with a small bar instead, so nothing they wrote is lost.
(() => {
  let mine = null, typed = false;
  addEventListener('input', () => { typed = true; }, true);
  const go = v => { const u = new URL(location.href); u.searchParams.set('v', v); location.replace(u.toString()); };
  const check = async () => {
    try {
      const r = await fetch('version.json?t=' + Date.now(), {cache: 'no-store'});
      if (!r.ok) return;
      const v = (await r.json()).v;
      if (mine === null) { mine = v; return; }
      if (v === mine) return;
      if (!typed) return go(v);
      if (document.getElementById('updBar')) return;
      const d = document.createElement('button');
      d.id = 'updBar'; d.type = 'button';
      d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99;min-height:52px;border:0;border-radius:14px;background:#141313;color:#fff;font-size:17px;font-weight:700;box-shadow:0 4px 18px rgba(0,0,0,.3)';
      d.textContent = '↻ A newer version is ready. Tap to update.';
      d.onclick = () => go(v);
      document.body.appendChild(d);
    } catch (e) { /* no connection: try again next time */ }
  };
  check();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  addEventListener('pageshow', e => { if (e.persisted) check(); });
  addEventListener('focus', check);
  // Some phones do not announce that an app came back on screen, so also check every 2 minutes while it is showing.
  setInterval(() => { if (document.visibilityState === 'visible') check(); }, 120000);
})();
// Version files are written by .github/workflows/version.yml after each change.
