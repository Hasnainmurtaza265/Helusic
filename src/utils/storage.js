export function readStorage(key, fallback = []) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}
export function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { console.warn(`Could not save ${key}`, error); }
}
export function addToList(key, song, limit = 30) {
  const list = readStorage(key).filter((item) => item.id !== song.id);
  const next = [song, ...list].slice(0, limit);
  writeStorage(key, next);
  return next;
}
