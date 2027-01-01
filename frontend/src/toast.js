/** Shows a short message at the bottom of the screen. `action` is an optional { label, run }. */
export const toast = (message, action) =>
  window.dispatchEvent(new CustomEvent('toast', { detail: { message, action } }))
