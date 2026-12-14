// Set light/dark before the first paint (its own file so the page can ban inline scripts). Light unless chosen in Settings.
try {
  if (localStorage.getItem('hilala-theme') === 'dark') document.documentElement.classList.add('dark');
} catch (e) {}
