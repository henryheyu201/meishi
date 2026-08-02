/** 用户主动“存为梅花”的本地归档。 */

import { calculateGua } from "./gua-engine";
import { createLocalInterpretation } from "./local-interpretation";
import type { PlumEntry, GuaResult, AIInterpretation } from "./types";

const DB_NAME = "meishi-plum-tree";
const DB_VERSION = 1;
const STORE_NAME = "entries";
const ENGINE_VERSION = "upper-first-influence-v1";
const SCHEMA_VERSION = 2;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function pickText(
  record: Record<string, unknown>,
  ...keys: string[]
): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function normalizeGroups(value: unknown): [string, string, string] | null {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    value.some((group) => typeof group !== "string" || !/^\d{3}$/.test(group))
  ) {
    return null;
  }
  return [value[0], value[1], value[2]];
}

function summarize(text: string, fallback: string): string {
  const source = text.trim() || fallback.trim();
  const sentence = source.split(/(?<=[。！？])/)[0]?.trim() || source;
  return sentence.length <= 60 ? sentence : `${sentence.slice(0, 59)}…`;
}

function normalizeInterpretation(
  value: unknown,
  result: GuaResult
): AIInterpretation | null {
  if (value === null || typeof value === "undefined") return null;

  const fallback = createLocalInterpretation(result);
  const source = isRecord(value)
    ? value
    : typeof value === "string" && value.trim()
      ? { traditionalInterpretation: value.trim() }
      : null;
  if (!source) return fallback;

  const legacyOverall = pickText(
    source,
    "traditionalInterpretation",
    "judgment"
  );
  const overallInterpretation =
    pickText(source, "overallInterpretation") ||
    legacyOverall ||
    fallback.overallInterpretation;
  const legacyModern = [
    pickText(source, "development"),
    pickText(source, "advice"),
  ].filter(Boolean).join("\n\n");

  return {
    benGuaInterpretation:
      pickText(source, "benGuaInterpretation") || fallback.benGuaInterpretation,
    huGuaInterpretation:
      pickText(source, "huGuaInterpretation") || fallback.huGuaInterpretation,
    bianGuaInterpretation:
      pickText(source, "bianGuaInterpretation") || fallback.bianGuaInterpretation,
    overallInterpretation,
    plumSummary: summarize(
      pickText(source, "plumSummary") || overallInterpretation,
      fallback.plumSummary || "本次可先依据现实反馈，小步调整下一步。"
    ),
    modernReflection:
      pickText(source, "modernReflection") ||
      legacyModern ||
      fallback.modernReflection,
  };
}

function normalizePlumEntry(value: unknown): PlumEntry | null {
  if (!isRecord(value)) return null;

  const storedResult = isRecord(value.result) ? value.result : null;
  const id = pickText(value, "id");
  const question =
    pickText(value, "question") ||
    (storedResult ? pickText(storedResult, "question") : "");
  const groups =
    normalizeGroups(value.groups) ||
    normalizeGroups(storedResult?.groups);
  const timestamp = value.timestamp;

  if (
    !id ||
    !question ||
    !groups ||
    typeof timestamp !== "number" ||
    !Number.isFinite(timestamp) ||
    timestamp <= 0
  ) {
    return null;
  }

  let result: GuaResult;
  try {
    result = calculateGua(question, groups[0], groups[1], groups[2]);
  } catch {
    return null;
  }

  const schemaVersion = value.schemaVersion;
  return {
    id,
    timestamp,
    question,
    groups,
    result,
    interpretation: normalizeInterpretation(value.interpretation, result),
    nextStep: typeof value.nextStep === "string" ? value.nextStep.trim() : "",
    engineVersion: pickText(value, "engineVersion") || undefined,
    schemaVersion:
      typeof schemaVersion === "number" &&
      Number.isInteger(schemaVersion) &&
      schemaVersion > 0
        ? schemaVersion
        : undefined,
  };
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
  const trimmedNextStep = nextStep.trim();
  if (!trimmedNextStep) {
    throw new Error("请先写下行动或祈愿");
  }
  const id = `plum_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const entry: PlumEntry = {
    id,
    timestamp: Date.now(),
    question: result.question,
    groups: result.groups,
    result,
    interpretation,
    nextStep: trimmedNextStep,
    engineVersion: ENGINE_VERSION,
    schemaVersion: SCHEMA_VERSION,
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

export async function getPlumEntries(): Promise<PlumEntry[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).index("timestamp").getAll();
    request.onsuccess = () => {
      db.close();
      const entries = Array.isArray(request.result)
        ? request.result
            .map(normalizePlumEntry)
            .filter((entry): entry is PlumEntry => entry !== null)
        : [];
      resolve(entries.sort((a, b) => b.timestamp - a.timestamp));
    };
    request.onerror = () => {
      db.close();
      reject(new Error("Failed to read plum entries"));
    };
  });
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
