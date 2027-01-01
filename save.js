let db;
export async function openSave() {
  db = await new Promise((resolve, reject) => {
    const r = indexedDB.open("dayfolk", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("lives");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return new Promise((resolve, reject) => {
    const store = db.transaction("lives").objectStore("lives");
    const keys = store.getAllKeys();
    const r = store.getAll();
    r.onsuccess = () =>
      resolve(r.result.map((g, i) => ({ ...g, slot: keys.result[i] })));
    r.onerror = () => reject(r.error);
  });
}
export function save(g) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("lives", "readwrite");
    tx.objectStore("lives").put(g, g.slot || "home");
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
}
