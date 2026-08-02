import type { TreeHoleMessage, TreeHoleState } from "./types";

const DB_NAME = "meishi-tree-hole";
const DB_VERSION = 1;
const STORE_NAME = "state";
const STATE_ID = "main";
const MAX_SAVED_MESSAGES = 100;
const MAX_SELECTED_PLUMS = 20;

function isTreeHoleMessage(value: unknown): value is TreeHoleMessage {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    item.id.length > 0 &&
    item.id.length <= 120 &&
    (item.role === "user" || item.role === "assistant") &&
    typeof item.content === "string" &&
    item.content.trim().length > 0 &&
    item.content.length <= 5000 &&
    typeof item.timestamp === "number" &&
    Number.isFinite(item.timestamp)
  );
}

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
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(new Error("Tree-hole database unavailable"));
    request.onblocked = () => reject(new Error("Tree-hole database upgrade blocked"));
  });
}

export type LoadedTreeHoleState = TreeHoleState & {
  hasSavedState: boolean;
};

const emptyState = (): LoadedTreeHoleState => ({
  id: "main",
  messages: [],
  selectedPlumIds: [],
  updatedAt: Date.now(),
  hasSavedState: false,
});

export async function getTreeHoleState(): Promise<LoadedTreeHoleState> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(STATE_ID);
    let loadedState = emptyState();
    request.onsuccess = () => {
      const value = request.result as TreeHoleState | undefined;
      loadedState = value ? {
        ...value,
        id: STATE_ID,
        messages: Array.isArray(value.messages)
          ? value.messages.filter(isTreeHoleMessage).slice(-MAX_SAVED_MESSAGES)
          : [],
        selectedPlumIds: Array.isArray(value.selectedPlumIds)
          ? Array.from(
            new Set(value.selectedPlumIds.filter((id): id is string => typeof id === "string"))
          ).slice(0, MAX_SELECTED_PLUMS)
          : [],
        updatedAt: typeof value.updatedAt === "number" ? value.updatedAt : Date.now(),
        hasSavedState: true,
      } : emptyState();
    };
    transaction.oncomplete = () => {
      db.close();
      resolve(loadedState);
    };
    transaction.onerror = () => {
      db.close();
      reject(new Error("Failed to read tree-hole state"));
    };
    transaction.onabort = () => {
      db.close();
      reject(new Error("Tree-hole state read aborted"));
    };
  });
}

export async function saveTreeHoleState(
  messages: TreeHoleMessage[],
  selectedPlumIds: string[]
): Promise<void> {
  const state: TreeHoleState = {
    id: "main",
    messages: messages.slice(-MAX_SAVED_MESSAGES),
    selectedPlumIds: Array.from(new Set(selectedPlumIds)).slice(0, MAX_SELECTED_PLUMS),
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
    transaction.onabort = () => {
      db.close();
      reject(new Error("Tree-hole state save aborted"));
    };
  });
}

export function clearTreeHoleMessages(selectedPlumIds: string[]): Promise<void> {
  return saveTreeHoleState([], selectedPlumIds);
}
