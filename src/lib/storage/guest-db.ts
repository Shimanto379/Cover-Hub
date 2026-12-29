import type { CoverData, DocumentType, TemplateLayout } from "@/lib/schemas/cover";

export interface GuestDesignRecord {
  guestLocalId: string;
  templateId: string;
  docType: DocumentType;
  title: string;
  layout: TemplateLayout;
  data: CoverData;
  updatedAt: string;
}

const DB_NAME = "cover-hub-guest-db";
const DB_VERSION = 1;
const STORE_NAME = "designs";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: "guestLocalId",
        });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Failed to open IndexedDB"));
  });
}

export async function saveGuestDesign(record: GuestDesignRecord): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function listGuestDesigns(): Promise<GuestDesignRecord[]> {
  if (typeof indexedDB === "undefined") return [];
  const db = await openDb();
  const items = await new Promise<GuestDesignRecord[]>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result as GuestDesignRecord[]) ?? []);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getGuestDesign(
  guestLocalId: string
): Promise<GuestDesignRecord | null> {
  if (typeof indexedDB === "undefined") return null;
  const db = await openDb();
  const item = await new Promise<GuestDesignRecord | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(guestLocalId);
    req.onsuccess = () => resolve((req.result as GuestDesignRecord) ?? null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return item;
}

export async function deleteGuestDesign(guestLocalId: string): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(guestLocalId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}
