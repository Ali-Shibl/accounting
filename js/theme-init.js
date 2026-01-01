(function () {
  const isDark = localStorage.getItem('darkMode') === 'true';
  const root = document.documentElement;

  root.classList.remove('light-mode', 'dark-mode');
  root.classList.add(isDark ? 'dark-mode' : 'light-mode');
})();
