// =============================================
// Utility Functions
// =============================================

/**
 * DOM selector shorthand
 * @param {string} selector - CSS selector
 * @param {Element} parent - Optional parent element
 * @returns {Element}
 */
export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * DOM selector all shorthand
 * @param {string} selector - CSS selector
 * @param {Element} parent - Optional parent element
 * @returns {NodeList}
 */
export function $$(selector, parent = document) {
  return parent.querySelectorAll(selector);
}

/**
 * Add event listener shorthand
 * @param {Element} el - Target element
 * @param {string} event - Event type
 * @param {Function} handler - Event handler
 */
export function on(el, event, handler) {
  if (el) el.addEventListener(event, handler);
}

/**
 * Debounce a function
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Format date to a readable string
 * @param {Date} date
 * @returns {string}
 */
export function formatDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Log to console with a styled prefix
 * @param {...any} args
 */
export function log(...args) {
  console.log('%c[MyProject]', 'color: #6c63ff; font-weight: bold;', ...args);
}
