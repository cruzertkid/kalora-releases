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

  // Fetch latest APK release metadata from GitHub Releases
  const downloadButtons = [
    document.getElementById('nav-download-btn'),
    document.getElementById('hero-download-btn'),
    document.getElementById('cta-download-btn'),
    document.getElementById('mobile-download-btn'),
  ].filter(Boolean);

  const versionEl = document.getElementById('release-version');
  const sizeEl = document.getElementById('release-size');

  if (downloadButtons.length === 0) return;

  fetch('https://api.github.com/repos/cruzertkid/kalora-releases/releases/latest', {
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

      if (apk && apk.browser_download_url) {
        downloadButtons.forEach((btn) => {
          btn.setAttribute('href', apk.browser_download_url);
        });
      }

      if (versionEl && release.tag_name) {
        versionEl.textContent = release.tag_name;
      }

      if (sizeEl && apk && typeof apk.size === 'number' && apk.size > 0) {
        const mb = (apk.size / (1024 * 1024)).toFixed(1).replace('.', ',');
        sizeEl.textContent = mb + ' MB';
      }
    })
    .catch(() => {
      // Keep built-in fallback links to the latest GitHub Release.
    });
})();
