const STORAGE_KEY = "farewell-checklist-v1";

export function getChecklist() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

export function markDone(item) {
  try {
    const current = getChecklist();
    if (current[item]) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, [item]: true }));
  } catch {
    /* storage unavailable – ignore */
  }
}
