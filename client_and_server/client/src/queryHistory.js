const STORAGE_KEY = 'sqlQueryHistory';
const MAX_HISTORY = 25;

function getQueryHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addToQueryHistory(query) {
  const trimmed = query?.trim();
  if (!trimmed) return;

  const history = getQueryHistory();
  const filtered = history.filter((item) => item.query !== trimmed);
  const updated = [{ query: trimmed, timestamp: Date.now() }, ...filtered].slice(0, MAX_HISTORY);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Storage full or unavailable
  }
}

function clearQueryHistory() {
  localStorage.removeItem(STORAGE_KEY);
}

export { getQueryHistory, addToQueryHistory, clearQueryHistory };
