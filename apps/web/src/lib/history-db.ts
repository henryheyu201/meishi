/**
 * 历史签文：每次形成卦象后自动保存。
 * 与用户主动“存为梅花”的数据完全分离。
 */

import type { HistoryEntry, GuaResult, AIInterpretation } from "./types";

const DB_NAME = "meishi-reading-history";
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

export async function saveHistoryEntry(
  result: GuaResult,
  interpretation: AIInterpretation | null,
  id = generateId()
): Promise<string> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const existingRequest = store.get(id);

    existingRequest.onsuccess = () => {
      const existing = existingRequest.result as HistoryEntry | undefined;
      const entry: HistoryEntry = {
        id,
        timestamp: existing?.timestamp ?? Date.now(),
        question: result.question,
        groups: result.groups,
        result,
        interpretation,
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

export async function getHistoryEntries(): Promise<HistoryEntry[]> {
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
        reject(new Error("Failed to read history entries"));
      };
    });
  } catch {
    return [];
  }
}

export async function deleteHistoryEntry(id: string): Promise<void> {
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

export async function clearAllHistory(): Promise<void> {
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

function generateId(): string {
  return `reading_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
