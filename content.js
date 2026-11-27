// Runs on Google results pages: detects "kdrama 2025", "best horror movies", etc. and injects the showcase.
// Like Google's own "What to Watch" module, it lives on the main "All" results tab only
// (never on Images, Videos, News, Shopping, Maps, Web, AI Mode ...).
(async () => {
  const isAllTab = () => {
    const p = new URLSearchParams(location.search);
    // Google marks every non-"All" tab with tbm (old) or udm (new), e.g. udm=2 is Images
    return !!p.get('q') && !p.get('tbm') && !p.get('udm');
  };

  // Match Google's own light/dark setting (it can differ from the system setting)
  const syncTheme = () => {
    const m = (getComputedStyle(document.body).backgroundColor || '').match(/\d+(\.\d+)?/g);
    if (!m || (m.length > 3 && +m[3] === 0)) return;
    const lum = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]);
    document.documentElement.dataset.wtwTheme = lum < 128 ? 'dark' : 'light';
  };

  const removeHost = () => document.getElementById('wtw-host')?.remove();
  if (!isAllTab()) return;

  const q = new URLSearchParams(location.search).get('q');
  const r = await WTW.resolve(q).catch(() => null);
  if (!r) return;

  const host = await new Promise(res => {
    const find = () => document.querySelector('#center_col') || document.querySelector('#rcnt');
    if (find()) return res(find());
    const mo = new MutationObserver(() => { if (find()) { mo.disconnect(); res(find()); } });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => { mo.disconnect(); res(find()); }, 6000);
  });
  if (!host || document.getElementById('wtw-host') || !isAllTab()) return;

  syncTheme();
  const box = document.createElement('div');
  box.id = 'wtw-host';
  host.prepend(box);
  WTW.mount(box, { compact: true, state: r, query: q });

  // Google can switch tabs without a full reload: hide the showcase the moment you leave "All"
  let last = location.href;
  setInterval(() => {
    if (location.href === last) return;
    last = location.href;
    if (!isAllTab()) removeHost();
  }, 600);
})();
