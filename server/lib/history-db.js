// src/lib/history-db.ts
var DB_NAME = "meishi-reading-history";
var DB_VERSION = 1;
var STORE_NAME = "entries";
function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB not available"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp", { unique: false });
      }
    };
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(new Error(`IndexedDB error: ${event.target.error}`));
  });
}
async function saveHistoryEntry(result, interpretation, id = generateId()) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const existingRequest = store.get(id);
    existingRequest.onsuccess = () => {
      const existing = existingRequest.result;
      const entry = {
        id,
        timestamp: existing?.timestamp ?? Date.now(),
        question: result.question,
        groups: result.groups,
        result,
        interpretation
      };
      store.put(entry);
    };
    existingRequest.onerror = () => reject(new Error("Failed to read history entry"));
    transaction.oncomplete = () => {
      db.close();
      resolve(id);
    };
    transaction.onerror = () => {
      db.close();
      reject(new Error("Failed to save history entry"));
    };
  });
}
async function getHistoryEntries() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).index("timestamp").getAll();
      request.onsuccess = () => {
        db.close();
        resolve(request.result.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => {
        db.close();
        reject(new Error("Failed to read history entries"));
      };
    });
  } catch {
    return [];
  }
}
async function deleteHistoryEntry(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(new Error("Failed to delete history entry"));
    };
  });
}
async function clearAllHistory() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).clear();
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(new Error("Failed to clear history"));
    };
  });
}
function generateId() {
  return `reading_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
export {
  clearAllHistory,
  deleteHistoryEntry,
  getHistoryEntries,
  saveHistoryEntry
};
