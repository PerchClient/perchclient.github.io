(() => {
  'use strict';
  const repo = 'Mylarz/blossom-client-releases';
  const api = 'https://api.github.com/repos/' + repo + '/releases/latest';
  const number = /^(0|[1-9]\d{0,6})\.(0|[1-9]\d{0,6})\.(0|[1-9]\d{0,6})$/;

  function newer(version, baseline) {
    if (!number.test(version) || !number.test(baseline)) return false;
    const old = baseline.split('.').map(Number);
    const diff = version.split('.').map((part, i) => Number(part) - old[i]);
    return diff.find(n => n !== 0) > 0;
  }

  function apply(release) {
    if (release.draft !== false || release.prerelease !== false ||
        !Array.isArray(release.assets) || !release.tag_name?.startsWith('v')) return;
    const version = release.tag_name.slice(1);
    if (!newer(version, document.body.dataset.fallback)) return;
    const names = ['Perch-Setup-' + version + '-x64.exe',
      'Perch.Client_' + version + '_x64-setup.exe',
      'Perch-Client_' + version + '_x64-setup.exe'];
    const candidates = release.assets.filter(a => names.includes(a.name));
    if (candidates.length !== 1) return;
    const file = candidates[0];
    const url = 'https://github.com/' + repo + '/releases/download/v' + version + '/' + file.name;
    if (file.state !== 'uploaded' || file.browser_download_url !== url ||
        !Number.isSafeInteger(file.size) || file.size < 1048576 ||
        !/^sha256:[a-f0-9]{64}$/.test(file.digest)) return;
    const fields = {
      version, filename: file.name, digest: file.digest.slice(7),
      size: (file.size / 1000000).toFixed(2) + ' MB'
    };
    document.querySelectorAll('[data-release]').forEach(el => {
      el.textContent = fields[el.dataset.release];
    });
    document.querySelectorAll('a[data-installer]').forEach(link => {
      link.href = url;
      link.removeAttribute('download');
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  fetch(api, {credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache',
    redirect: 'error', signal: controller.signal})
    .then(response => response.ok ? response.json() : null)
    .then(release => { if (release) apply(release); })
    .catch(() => { /* Keep the complete bundled download and its matching checksum. */ })
    .finally(() => clearTimeout(timeout));
})();
