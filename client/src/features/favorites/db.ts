const DB_NAME = 'recipes-pwa-db';
const DB_VERSION = 1;
const STORE_NAME = 'favorites';

export interface FavoriteMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strMealThumb: string | null;
  strTags?: string | null;
  [key: string]: unknown;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'idMeal' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => void | Promise<void>
): Promise<T> {
  const db = await openDB();

  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const store = tx.objectStore(STORE_NAME);

    Promise.resolve(fn(store))
      .then(() => {
        tx.oncomplete = () => resolve(undefined as unknown as T);
        tx.onerror = () => reject(tx.error);
      })
      .catch(reject);
  });
}

export async function saveFavorite(meal: FavoriteMeal): Promise<void> {
  await withStore<void>('readwrite', (store) => {
    store.put(meal);
  });
}

export async function removeFavorite(idMeal: string): Promise<void> {
  await withStore<void>('readwrite', (store) => {
    store.delete(idMeal);
  });
}

export async function getFavorite(idMeal: string): Promise<FavoriteMeal | null> {
  const db = await openDB();

  return new Promise<FavoriteMeal | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(idMeal);

    request.onsuccess = () => {
      resolve((request.result as FavoriteMeal | undefined) || null);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getAllFavorites(): Promise<FavoriteMeal[]> {
  const db = await openDB();

  return new Promise<FavoriteMeal[]>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve((request.result as FavoriteMeal[]) || []);
    };
    request.onerror = () => reject(request.error);
  });
}

