const DB_NAME = 'page-weaver-files';
const STORE_NAME = 'files';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function getDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        return reject(new Error('IndexedDB not available in this environment.'));
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
        dbPromise = null; // Reset on error
      };
    });
  }
  return dbPromise;
}

export async function saveFile(dataUrl: string): Promise<string> {
  const db = await getDb();
  const id = `db:${self.crypto.randomUUID()}`;
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put({ id, data: dataUrl });

    request.onsuccess = () => {
      resolve(id);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

export async function getFile(id: string): Promise<string | null> {
    if (!id || !id.startsWith('db:')) {
        return Promise.resolve(id); // Pass through normal URLs
    }

  const db = await getDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => {
      resolve(request.result ? request.result.data : null);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

// A helper function to check if a string is a large data URI
export function isLargeDataUri(str: string | undefined | null): boolean {
  if (!str || !str.startsWith('data:')) return false;
  // A data URI's length can be roughly 4/3 the size of the data.
  // localStorage is ~5MB. Let's be conservative and say anything > 1MB should be stored in IDB.
  // 1MB in bytes = 1024 * 1024. Length is in characters.
  const sizeInBytes = str.length * (3/4);
  return sizeInBytes > 1024 * 1024; // 1 MB threshold
}
