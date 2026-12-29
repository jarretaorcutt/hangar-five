// The app page: install it, save every file for offline use, or take the saved copy away again.
const $ = s => document.querySelector(s), BASE = new URL('../', import.meta.url), NAME = 'hangar-five', say = t => { $('#said').textContent = t; };
const save = $('#save'), drop = $('#drop'), bar = $('#bar'), install = $('#install'); let ask = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; install.hidden = false; });
addEventListener('appinstalled', () => { install.hidden = true; say('Installed. Look for Hangar Five with your other apps.'); });
install.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; install.hidden = true; };
const can = 'serviceWorker' in navigator && 'caches' in window && isSecureContext, list = async () => (await fetch(new URL('app-files.json', BASE), { cache: 'no-cache' })).json();
async function look() { const on = can && await caches.has(NAME) && localStorage.getItem('h5-offline'); drop.hidden = !on; save.textContent = on ? 'Get the newest version' : 'Save it for offline'; if (on) say(`Saved on this device on ${on}.`); }
save.onclick = async () => {
  save.disabled = true; bar.hidden = false; bar.value = 0; let done = 0, bad = 0;
  try {
    const { files } = await list(), c = await caches.open(NAME), left = [...files]; bar.max = files.length; navigator.storage?.persist?.().catch(() => {});
    const one = async () => { for (let f; (f = left.shift()) != null;) { let ok = false; for (let i = 0; i < 3 && !ok; i++) try { const u = new URL(f, BASE), r = await fetch(u, { cache: 'no-cache' }); if (r.ok) { await c.put(u.href, r); ok = true; } } catch (e) { if (e.name === 'QuotaExceededError') throw e; await new Promise(go => setTimeout(go, 700 * (i + 1))); } if (!ok) bad++; bar.value = ++done; say(`Saving ${done} of ${files.length} files.`); } };
    await Promise.all(Array.from({ length: 6 }, one)); if (bad) throw new Error(`${bad} files did not arrive`);
    await navigator.serviceWorker.register(new URL('sw.js', BASE), { scope: BASE.pathname }); await navigator.serviceWorker.ready; localStorage.setItem('h5-offline', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })); await look(); say('Saved. You can turn off the internet and keep going.');
  } catch (e) { say(e.name === 'QuotaExceededError' ? 'This device has no room for it. Free 25 MB and try again.' : `Not finished: ${e.message}. Check the internet and press the button again.`); }
  bar.hidden = true; save.disabled = false;
};
drop.onclick = async () => { for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope === BASE.href) await r.unregister(); await caches.delete(NAME); localStorage.removeItem('h5-offline'); await look(); say('The saved copy is gone. Your progress is still here.'); };
if (!can) { save.disabled = true; say('This browser cannot save the site. Use the download for a computer instead.'); } else look();
