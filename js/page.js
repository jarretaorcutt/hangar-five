// A reading page with room beside the text gets one hologram there. On a phone nothing loads.
const go = () => {
  if (innerWidth < 1180 || document.getElementById('sky')) return;
  const box = document.createElement('div'), sky = document.createElement('canvas'), st = document.createElement('div'); sky.id = 'sky'; sky.setAttribute('aria-hidden', 'true'); box.className = 'beside'; box.setAttribute('aria-hidden', 'true'); st.className = 'stage'; st.dataset.h = document.body.dataset.holo; box.append(st);
  document.body.prepend(sky); document.body.append(box); import('./holo.js').then(({ start }) => { start(sky); document.documentElement.classList.add('live', 'has-beside'); });
};
const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(go); if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
