(function () {
  // Mobile navigation toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Interactive phone preview tabs (Floating Bottom Dock)
  const tabs = document.querySelectorAll('[data-phone-tab]');
  const panels = document.querySelectorAll('[data-phone-panel]');
  const viewport = document.querySelector('.kphone-viewport');

  function switchPhoneTab(target) {
    if (!target) return;
    tabs.forEach((t) => {
      const active = t.getAttribute('data-phone-tab') === target;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panels.forEach((p) => {
      p.classList.toggle('is-active', p.getAttribute('data-phone-panel') === target);
    });
    if (viewport) viewport.scrollTop = 0;
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchPhoneTab(tab.getAttribute('data-phone-tab'));
    });
  });

  document.querySelectorAll('[data-phone-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchPhoneTab(btn.getAttribute('data-phone-go'));
    });
  });

  // Live hydration quick-add buttons (synced across Beranda & Puasa)
  const WATER_TARGET = 2450;
  let waterMl = 2400;
  const waterEls = document.querySelectorAll('[data-water-total]');
  const waterPctEl = document.querySelector('[data-water-pct]');
  const waterFillEl = document.querySelector('[data-water-fill]');
  const waterBarEl = document.querySelector('[data-water-bar]');
  const waterRemEl = document.querySelector('[data-water-rem]');

  function renderWater() {
    const pct = Math.min(100, Math.round((waterMl / WATER_TARGET) * 100));
    waterEls.forEach((el) => { el.textContent = String(waterMl); });
    if (waterPctEl) waterPctEl.textContent = pct + '%';
    if (waterFillEl) waterFillEl.style.height = pct + '%';
    if (waterBarEl) waterBarEl.style.width = pct + '%';
    if (waterRemEl) {
      const rem = WATER_TARGET - waterMl;
      waterRemEl.textContent = rem > 0 ? rem + ' ml lagi menuju target' : 'Target hidrasi hari ini tercapai!';
    }
  }

  function bindWaterButtons(root) {
    (root || document).querySelectorAll('[data-water-delta]').forEach((btn) => {
      if (btn.dataset.boundWater) return;
      btn.dataset.boundWater = '1';
      btn.addEventListener('click', () => {
        const delta = Number(btn.getAttribute('data-water-delta') || '0');
        waterMl = Math.max(0, Math.min(9000, waterMl + delta));
        renderWater();
      });
    });
  }
  bindWaterButtons(document);

  const resetWaterBtn = document.querySelector('[data-water-reset]');
  if (resetWaterBtn) {
    resetWaterBtn.addEventListener('click', () => {
      waterMl = 0;
      renderWater();
    });
  }

  // Interactive Cheat Day toggle in Puasa tab
  const cheatBtn = document.querySelector('[data-toggle-cheat]');
  if (cheatBtn) {
    cheatBtn.addEventListener('click', () => {
      const active = cheatBtn.classList.toggle('is-active-cheat');
      cheatBtn.textContent = active ? 'Hari Ini Ditandai Cheat Day' : 'Jadikan Hari Ini Cheat Day';
    });
  }

  // Interactive Water Preset selector in Profil tab (also updates Beranda quick-add buttons)
  const presetOpts = document.querySelectorAll('[data-water-preset]');
  const homeWaterBtns = document.querySelector('[data-home-water-btns]');
  presetOpts.forEach((opt) => {
    opt.addEventListener('click', () => {
      presetOpts.forEach((o) => o.classList.toggle('is-selected', o === opt));
      const vals = (opt.getAttribute('data-water-preset') || '').split(',').map(Number).filter(Boolean);
      if (homeWaterBtns && vals.length === 3) {
        homeWaterBtns.innerHTML = vals
          .map((v) => '<button type="button" data-water-delta="' + v + '">+' + v + ' ml</button>')
          .join('');
        bindWaterButtons(homeWaterBtns);
      }
    });
  });

  // Interactive Dark / Light mode toggle inside Phone mockup
  const phoneEl = document.querySelector('.kphone');
  const themeBtns = document.querySelectorAll('[data-phone-theme]');
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      themeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (phoneEl) {
        phoneEl.classList.toggle('is-dark', btn.getAttribute('data-phone-theme') === 'dark');
      }
    });
  });

  // Generic segmented toggle (Bahasa)
  document.querySelectorAll('[data-seg-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.parentElement;
      if (!parent) return;
      parent.querySelectorAll('[data-seg-toggle]').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  // Progres range switcher (7 / 14 / 30 Hari)
  const rangeData = {
    '7': { label: '7 hari terakhir', cal: '2.103', streak: '7/7 hr', sub: 'Streak 7 hari beruntun' },
    '14': { label: '14 hari terakhir', cal: '2.048', streak: '13/14 hr', sub: '93% konsisten' },
    '30': { label: '30 hari terakhir', cal: '2.012', streak: '26/30 hr', sub: 'Lolos Reward Aktif!' },
  };
  const rangeBtns = document.querySelectorAll('[data-range]');
  const rangeLabel = document.querySelector('[data-range-label]');
  const kpiCal = document.querySelector('[data-kpi-cal]');
  const kpiStreak = document.querySelector('[data-kpi-streak]');
  const kpiSub = document.querySelector('[data-kpi-sub]');
  rangeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-range');
      const info = rangeData[key];
      if (!info) return;
      rangeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (rangeLabel) rangeLabel.textContent = info.label;
      if (kpiCal) kpiCal.textContent = info.cal;
      if (kpiStreak) kpiStreak.textContent = info.streak;
      if (kpiSub) kpiSub.textContent = info.sub;
    });
  });

  // Interactive bottom-sheet drawers inside phone mockup
  const sheets = document.querySelectorAll('[data-phone-sheet]');
  function closeAllSheets() {
    sheets.forEach((s) => { s.hidden = true; });
  }
  document.querySelectorAll('[data-open-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-open-sheet');
      closeAllSheets();
      const el = document.querySelector('[data-phone-sheet="' + target + '"]');
      if (el) el.hidden = false;
    });
  });
  document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', closeAllSheets);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllSheets();
  });

  // Dynamic latest APK release metadata from GitHub Releases (no hardcoded versions)
  const CACHE_KEY = 'kalora_latest_release_v1';
  const CACHE_TTL_MS = 5 * 60 * 1000;
  const API_URL = 'https://api.github.com/repos/cruzertkid/kalora-releases/releases/latest';

  const downloadButtons = Array.from(
    document.querySelectorAll('[data-download-apk]')
  );
  const versionEl = document.getElementById('release-version');
  const sizeEl = document.getElementById('release-size');
  const sizeSepEl = document.getElementById('release-size-sep');

  if (downloadButtons.length === 0 && !versionEl && !sizeEl) return;

  function applyRelease(info) {
    if (!info || typeof info !== 'object') return;

    if (info.downloadUrl) {
      downloadButtons.forEach((btn) => {
        btn.setAttribute('href', info.downloadUrl);
      });
    }

    if (versionEl && info.tagName) {
      versionEl.textContent = 'Versi ' + String(info.tagName).replace(/^v/i, '');
    }

    if (sizeEl && typeof info.sizeBytes === 'number' && info.sizeBytes > 0) {
      const mb = (info.sizeBytes / (1024 * 1024)).toFixed(1).replace('.', ',');
      sizeEl.textContent = mb + ' MB';
      sizeEl.hidden = false;
      if (sizeSepEl) sizeSepEl.hidden = false;
    }
  }

  function readCache() {
    try {
      const raw = window.sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.cachedAt !== 'number') return null;
      if (Date.now() - parsed.cachedAt > CACHE_TTL_MS) return null;
      return parsed.data || null;
    } catch (_) {
      return null;
    }
  }

  function writeCache(data) {
    try {
      window.sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ cachedAt: Date.now(), data })
      );
    } catch (_) {
      // Ignore storage quota or private mode restrictions.
    }
  }

  const cached = readCache();
  if (cached) {
    applyRelease(cached);
    return;
  }

  fetch(API_URL, {
    headers: { Accept: 'application/vnd.github+json' },
  })
    .then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then((release) => {
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const apk =
        assets.find((a) => /arm64.*\.apk$/i.test(a.name || '')) ||
        assets.find((a) => /\.apk$/i.test(a.name || ''));

      const data = {
        tagName: release.tag_name || '',
        downloadUrl: (apk && apk.browser_download_url) || release.html_url || '',
        sizeBytes: apk && typeof apk.size === 'number' ? apk.size : 0,
      };

      writeCache(data);
      applyRelease(data);
    })
    .catch(() => {
      // Keep default /releases/latest links and "terbaru" label gracefully.
    });
})();
