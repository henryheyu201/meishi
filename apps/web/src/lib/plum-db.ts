/** 用户主动“存为梅花”的本地归档。 */

import type { HistoryEntry, GuaResult, AIInterpretation } from "./types";

const DB_NAME = "meishi-plum-tree";
const DB_VERSION = 1;
const STORE_NAME = "entries";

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
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp", { unique: false });
      }
    };
    request.onsuccess = (event) => resolve((event.target as IDBOpenDBRequest).result);
    request.onerror = (event) => reject(new Error(`IndexedDB error: ${(event.target as IDBOpenDBRequest).error}`));
  });
}

export async function savePlumEntry(
  result: GuaResult,
  interpretation: AIInterpretation | null,
  nextStep = ""
): Promise<string> {
  const id = `plum_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const entry: HistoryEntry = {
    id,
    timestamp: Date.now(),
    question: result.question,
    groups: result.groups,
    result,
    interpretation,
    nextStep: nextStep.trim() || undefined,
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

export async function getPlumEntries(): Promise<HistoryEntry[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).index("timestamp").getAll();
      request.onsuccess = () => {
        db.close();
        resolve((request.result as HistoryEntry[]).sort((a, b) => b.timestamp - a.timestamp));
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

export async function deletePlumEntry(id: string): Promise<void> {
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

export async function clearAllPlumEntries(): Promise<void> {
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
