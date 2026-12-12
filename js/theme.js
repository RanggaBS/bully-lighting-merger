const STORAGE_THEME_KEY = 'bully_light_merger_theme'
const VALID_THEMES = ['system', 'dark', 'light']

/**
 * Manages application appearance themes and persists selection in localStorage.
 */
export class ThemeManager {
  /**
   * @param {?function(string, string): void} [logCallback=null] - Optional callback for log messages.
   */
  constructor(logCallback = null) {
    this.logCallback = logCallback
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    this.currentTheme = this._loadSavedTheme()

    this._handleSystemThemeChange = this._handleSystemThemeChange.bind(this)
    this.mediaQuery.addEventListener('change', this._handleSystemThemeChange)
  }

  /**
   * Loads saved theme from localStorage or falls back to 'system'.
   * @private
   * @returns {'system' | 'dark' | 'light'} Stored or default theme mode.
   */
  _loadSavedTheme() {
    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME_KEY)
      if (savedTheme && VALID_THEMES.includes(savedTheme)) {
        return savedTheme
      }
    } catch (_error) {
      // Fallback to system theme when storage access is unavailable
    }
    return 'system'
  }

  /**
   * Persists selected theme mode to localStorage.
   * @private
   * @param {'system' | 'dark' | 'light'} themeMode - Theme mode to store.
   * @returns {void}
   */
  _saveTheme(themeMode) {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, themeMode)
    } catch (_error) {
      // Ignore storage write errors in restricted contexts
    }
  }

  /**
   * Updates checkmarks in the View menu for the active theme.
   * @private
   * @param {'system' | 'dark' | 'light'} themeMode - Active theme mode.
   * @returns {void}
   */
  _updateMenuCheckmarks(themeMode) {
    const checkElements = document.querySelectorAll('.theme-check')
    for (const checkElement of checkElements) {
      checkElement.classList.add('hidden')
    }

    const activeCheck = document.getElementById(`check-${themeMode}`)
    if (activeCheck) {
      activeCheck.classList.remove('hidden')
    }
  }

  /**
   * Applies the chosen theme to the document root element.
   * @private
   * @param {'system' | 'dark' | 'light'} themeMode - Target theme mode.
   * @returns {void}
   */
  _applyThemeClass(themeMode) {
    const rootElement = document.documentElement
    if (themeMode === 'dark') {
      rootElement.classList.add('dark')
      return
    }
    if (themeMode === 'light') {
      rootElement.classList.remove('dark')
      return
    }
    rootElement.classList.toggle('dark', this.mediaQuery.matches)
  }

  /**
   * Re-applies theme when OS color scheme changes while in 'system' mode.
   * @private
   * @returns {void}
   */
  _handleSystemThemeChange() {
    if (this.currentTheme === 'system') {
      this._applyThemeClass('system')
    }
  }

  /**
   * Initializes theme on application startup without emitting a change log.
   * @returns {void}
   */
  init() {
    this._applyThemeClass(this.currentTheme)
    this._updateMenuCheckmarks(this.currentTheme)
  }

  /**
   * Changes active theme, saves to localStorage, and logs the change.
   * @param {'system' | 'dark' | 'light'} themeMode - Selected theme mode.
   * @returns {void}
   */
  setTheme(themeMode) {
    if (!VALID_THEMES.includes(themeMode)) {
      return
    }
    this.currentTheme = themeMode
    this._saveTheme(themeMode)
    this._applyThemeClass(themeMode)
    this._updateMenuCheckmarks(themeMode)

    if (typeof this.logCallback === 'function') {
      const formattedLabel =
        themeMode.charAt(0).toUpperCase() + themeMode.slice(1)
      this.logCallback('INFO', `Theme changed to ${formattedLabel}.`)
    }
  }
}
