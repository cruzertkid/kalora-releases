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

  // Interactive phone preview tabs
  const tabs = document.querySelectorAll('[data-phone-tab]');
  const panels = document.querySelectorAll('[data-phone-panel]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-phone-tab');
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panels.forEach((p) => {
        p.classList.toggle('is-active', p.getAttribute('data-phone-panel') === target);
      });
    });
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
