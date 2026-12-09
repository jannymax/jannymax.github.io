/* Preserve existing links while migrating the legacy GitHub Pages address. */
if (location.hostname === 'jannymax.zhizuzhefu.com' || location.hostname === 'jannymax.github.io') {
  location.replace('https://kikidub.com' + location.pathname + location.search + location.hash);
}
