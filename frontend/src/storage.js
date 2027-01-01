// Per-device preferences. Storage can be blocked by the browser, so failures are ignored.
export function load(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The preference just will not be remembered.
  }
}

export function applyTheme(theme = load('theme', 'light')) {
  document.documentElement.dataset.theme = theme
}
