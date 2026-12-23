const TOKEN_STORAGE_KEY = 'mornings_token';

function parseHashToken(hash) {
  if (!hash) return null;
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(cleaned);
  const token = params.get('k');
  return token && token.trim() ? token.trim() : null;
}

export function getSavedToken() {
  try {
    const value = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}

export function saveToken(token) {
  const trimmed = token.trim();
  if (!trimmed) return null;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
  } catch {
    // Ignore storage quota/privacy failures
  }
  return trimmed;
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Reads `/#k=TOKEN` from the URL hash, persists it in localStorage,
 * and cleans the token out of the address bar so reloads keep using localStorage.
 */
export function resolveInitialToken() {
  const hashToken = parseHashToken(window.location.hash);
  if (hashToken) {
    saveToken(hashToken);
    try {
      const nextUrl = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore if history API unavailable
    }
    return hashToken;
  }
  return getSavedToken();
}
