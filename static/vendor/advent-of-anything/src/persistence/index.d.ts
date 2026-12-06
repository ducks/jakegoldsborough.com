import type { PersistenceAdapter } from '../core/index.js';
export function memoryPersistence(): PersistenceAdapter;
export function noPersistence(): PersistenceAdapter;
export function storagePersistence(
  getStorage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
): PersistenceAdapter;
export function localStoragePersistence(): PersistenceAdapter;
export function sessionStoragePersistence(): PersistenceAdapter;
