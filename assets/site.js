/* Aggregate website counts only. No cookies, visitor IDs, raw URLs or child data. */
(() => {
  'use strict';
  const endpoint = 'https://site-metrics.kikidub.com/event';
  const preferenceKey = 'kikidub-website-counts';
  const signal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let allowed = !signal;
  try { if (localStorage.getItem(preferenceKey) === 'off') allowed = false; } catch (_) {}
  let source = 'direct';
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    const host = ref ? ref.hostname.toLowerCase() : '';
    if (host === location.hostname) source = 'internal';
    else if (host === 'instagram.com' || host.endsWith('.instagram.com')) source = 'instagram';
    else if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') source = 'youtube';
    else if (/^(?:[a-z0-9-]+\.)?pinterest\.(?:com|jp|co\.uk|fr|es|de|ca|com\.au)$/.test(host) || host === 'pin.it') source = 'pinterest';
    else if (/^(www\.)?google\.[a-z.]+$/.test(host)) source = 'google';
    else if (host === 'bing.com' || host.endsWith('.bing.com')) source = 'bing';
    else if (/(^|\.)(yahoo\.[a-z.]+|duckduckgo\.com|baidu\.com|ecosia\.org|yandex\.[a-z]+)$/.test(host)) source = 'other_search';
    else if (host) source = 'other';
    // Read only recognized source labels locally; never transmit arbitrary query strings.
    const campaignSource = new URLSearchParams(location.search).get('utm_source');
    if (['instagram', 'pinterest', 'youtube'].includes(campaignSource)) source = campaignSource;
  } catch (_) {}
  const page = location.pathname.replace(/\/index\.html$/, '/');
  function count(event, placement) {
    if (!allowed || !endpoint.startsWith('https://') || location.hostname !== 'jannymax.zhizuzhefu.com') return;
    const body = JSON.stringify({event, page, source, placement});
    // Tracking must never delay or prevent normal links from working.
    fetch(endpoint, {method:'POST', mode:'cors', credentials:'omit', keepalive:true,
      headers:{'Content-Type':'text/plain;charset=UTF-8'}, body}).catch(() => {});
  }
  const checkbox = document.getElementById('metrics-preference');
  if (checkbox) {
    checkbox.checked = allowed;
    checkbox.disabled = signal;
    checkbox.addEventListener('change', () => {
      allowed = checkbox.checked && !signal;
      try { localStorage.setItem(preferenceKey, allowed ? 'on' : 'off'); } catch (_) {}
    });
  }
  count('page_view', 'page');
  document.addEventListener('click', event => {
    const link = event.target.closest && event.target.closest('a');
    if (!link) return;
    if (link.hasAttribute('data-store')) count('store_click', link.getAttribute('data-store'));
    else if (link.hasAttribute('data-language')) count('language_click', 'nav');
  });
})();
