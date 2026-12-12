/**
 * Applies saved or system theme synchronously before first paint to avoid flash.
 */
;(() => {
  const storageKey = 'bully_light_merger_theme'
  let savedTheme = 'system'
  try {
    const storedValue = localStorage.getItem(storageKey)
    if (
      storedValue === 'dark' ||
      storedValue === 'light' ||
      storedValue === 'system'
    ) {
      savedTheme = storedValue
    }
  } catch (_error) {
    // Fallback to system theme if localStorage is blocked
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const shouldUseDark =
    savedTheme === 'dark' || (savedTheme === 'system' && prefersDark)
  document.documentElement.classList.toggle('dark', shouldUseDark)
})()
