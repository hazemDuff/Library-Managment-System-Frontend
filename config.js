// The page and the API must use the SAME host name, or the login cookie is not sent.
// Page at http://127.0.0.1:5500  ->  API at http://127.0.0.1:3000
// Page at http://localhost:5500  ->  API at http://localhost:3000
const HOST = window.location.hostname || '127.0.0.1';
const API = `http://${HOST}:3000`;
const WS_URL = `ws://${HOST}:3000`;

// Turn text into safe text before it goes into innerHTML (stops injected scripts)
function esc(value) {
  const element = document.createElement('div');
  element.textContent = value ?? '';
  return element.innerHTML;
}

// Call the back end with the login cookie and return { res, data }
async function api(path, options = {}) {
  const headers = options.body ? { 'Content-Type': 'application/json' } : {};

  const res = await fetch(`${API}${path}`, {
    credentials: 'include',
    headers,
    ...options
  });

  const data = await res.json().catch(() => ({}));
  return { res, data };
}

// Show a message in a page element: red for errors, green for success
function setMessage(element, text, ok = false) {
  element.textContent = text;
  element.className = ok ? 'success' : 'error';
}