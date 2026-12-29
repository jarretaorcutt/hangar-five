// The front page. It is plain HTML; the holograms come in after the first picture. A link such as #passport opens the practice stations instead (js/main.js).
const root = document.documentElement, route = () => /^#[a-z-]+(=|$)/.test(location.hash) && !document.getElementById(location.hash.slice(1))?.closest('#home');
let app = null, holo = null;
const show = () => {
  const r = route(); document.body.dataset.view = r ? document.body.dataset.view === 'home' ? 'hangar' : document.body.dataset.view : 'home';
  if (r) { holo?.stop(); app ||= import('./main.js'); }
  else if (holo) holo.go(); else import('./sentinel.js').then(m => { holo = m.sentinel(); root.classList.add('live'); if (route()) holo.stop(); });
};
addEventListener('hashchange', show); show();
