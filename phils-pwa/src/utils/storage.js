export function readStore(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`phils-pwa:${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(`phils-pwa:${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
