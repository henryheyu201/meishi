import type { TreeHoleMessage, TreeHoleState } from "./types";

const DB_NAME = "meishi-tree-hole";
const DB_VERSION = 1;
const STORE_NAME = "state";
const STATE_ID = "main";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB not available"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = (event) => resolve((event.target as IDBOpenDBRequest).result);
    request.onerror = () => reject(new Error("Tree-hole database unavailable"));
  });
}

const emptyState = (): TreeHoleState => ({
  id: "main",
  messages: [],
  selectedPlumIds: [],
  updatedAt: Date.now(),
});

export async function getTreeHoleState(): Promise<TreeHoleState> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(STATE_ID);
      request.onsuccess = () => {
        db.close();
        const value = request.result as TreeHoleState | undefined;
        resolve(value ? {
          ...value,
          messages: Array.isArray(value.messages) ? value.messages : [],
          selectedPlumIds: Array.isArray(value.selectedPlumIds) ? value.selectedPlumIds : [],
        } : emptyState());
      };
      request.onerror = () => {
        db.close();
        reject(new Error("Failed to read tree-hole state"));
      };
    });
  } catch {
    return emptyState();
  }
}

export async function saveTreeHoleState(
  messages: TreeHoleMessage[],
  selectedPlumIds: string[]
): Promise<void> {
  const state: TreeHoleState = {
    id: "main",
    messages: messages.slice(-100),
    selectedPlumIds,
    updatedAt: Date.now(),
  };
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(state);
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(new Error("Failed to save tree-hole state"));
    };
  });
}

export async function clearTreeHoleState(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(STATE_ID);
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(new Error("Failed to clear tree-hole state"));
    };
  });
}
