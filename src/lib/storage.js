// Sauvegarde locale (localStorage), une copie des données par compte.
import { buildSeed, STORAGE_VERSION } from './seed.js';
import { dataKey } from './accounts.js';

function isValid(data) {
  return (
    data &&
    data.version === STORAGE_VERSION &&
    Array.isArray(data.stock) &&
    Array.isArray(data.recipes) &&
    Array.isArray(data.shopping) &&
    Array.isArray(data.plan) &&
    data.prefs &&
    typeof data.prefs === 'object'
  );
}

// Données du compte. Premier lancement : données de démonstration.
export function loadState(accountId) {
  try {
    const raw = window.localStorage.getItem(dataKey(accountId));
    if (raw) {
      const data = JSON.parse(raw);
      if (isValid(data)) return data;
    }
  } catch {
    // Données illisibles : on repart des données de démonstration.
  }
  return buildSeed(new Date());
}

export function saveState(accountId, state) {
  try {
    window.localStorage.setItem(dataKey(accountId), JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
