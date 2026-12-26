export function memoryPersistence() {
  const values = new Map();
  return {
    load: (key) => (values.has(key) ? structuredClone(values.get(key)) : null),
    save: (key, value) => values.set(key, structuredClone(value)),
    remove: (key) => values.delete(key),
  };
}

export function noPersistence() {
  return { load: () => null, save: () => {}, remove: () => {} };
}

// Storage is obtained lazily: even accessing window.localStorage can throw.
export function storagePersistence(getStorage) {
  return {
    load(key) {
      const value = getStorage().getItem(key);
      return value === null ? null : JSON.parse(value);
    },
    save(key, value) {
      getStorage().setItem(key, JSON.stringify(value));
    },
    remove(key) {
      getStorage().removeItem(key);
    },
  };
}

export const localStoragePersistence = () =>
  storagePersistence(() => globalThis.localStorage);
export const sessionStoragePersistence = () =>
  storagePersistence(() => globalThis.sessionStorage);
