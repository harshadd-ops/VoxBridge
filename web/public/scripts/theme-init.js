// Runs before first paint: applies the saved theme (defaulting to Vakyam warm light) and language so the page never flashes.
(function () {
  try {
    var savedTheme = localStorage.getItem('vakyam-theme');
    var theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light';
    var root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.setAttribute('data-theme', theme);

    var savedLang = localStorage.getItem('vakyam-lang');
    if (savedLang === 'mr' || savedLang === 'en') {
      root.setAttribute('lang', savedLang);
    }
  } catch (e) {}
})();
