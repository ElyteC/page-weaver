const DB_NAME = 'PageWeaverFiles';
const STORE_NAME = 'files';
const DB_VERSION = 1;

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
};

let dbPromise = openDB();

export const saveFile = async (key: string, file: File | Blob): Promise<string> => {
  const db = await dbPromise;
  const transaction = db.transaction(STORE_NAME, 'readwrite');
  const store = transaction.objectStore(STORE_NAME);
  store.put(file, key);
  await new Promise(resolve => transaction.oncomplete = resolve);
  return key;
};

export const getFile = async (key: string): Promise<File | Blob | null> => {
  const db = await dbPromise;
  const transaction = db.transaction(STORE_NAME, 'readonly');
  const store = transaction.objectStore(STORE_NAME);
  const request = store.get(key);

  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
};

export const deleteFile = async (key: string): Promise<void> => {
  const db = await dbPromise;
  const transaction = db.transaction(STORE_NAME, 'readwrite');
  const store = transaction.objectStore(STORE_NAME);
  store.delete(key);
  return new Promise(resolve => transaction.oncomplete = () => resolve());
};
