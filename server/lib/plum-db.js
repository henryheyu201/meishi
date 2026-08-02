// src/lib/plum-db.ts
var DB_NAME = "meishi-plum-tree";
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
async function savePlumEntry(result, interpretation, nextStep = "") {
  const trimmedNextStep = nextStep.trim();
  if (!trimmedNextStep) {
    throw new Error("\u8BF7\u5148\u5199\u4E0B\u6700\u5C0F\u884C\u52A8");
  }
  const id = `plum_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const entry = {
    id,
    timestamp: Date.now(),
    question: result.question,
    groups: result.groups,
    result,
    interpretation,
    nextStep: trimmedNextStep
  };
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).add(entry);
    transaction.oncomplete = () => {
      db.close();
      resolve(id);
    };
    transaction.onerror = () => {
      db.close();
      reject(new Error("Failed to save plum entry"));
    };
  });
}
async function getPlumEntries() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).index("timestamp").getAll();
      request.onsuccess = () => {
        db.close();
        const entries = request.result.map((entry) => ({
          ...entry,
          nextStep: typeof entry.nextStep === "string" ? entry.nextStep.trim() : ""
        }));
        resolve(entries.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => {
        db.close();
        reject(new Error("Failed to read plum entries"));
      };
    });
  } catch {
    return [];
  }
}
async function deletePlumEntry(id) {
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
      reject(new Error("Failed to delete plum entry"));
    };
  });
}
async function clearAllPlumEntries() {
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
      reject(new Error("Failed to clear plum entries"));
    };
  });
}
export {
  clearAllPlumEntries,
  deletePlumEntry,
  getPlumEntries,
  savePlumEntry
};
