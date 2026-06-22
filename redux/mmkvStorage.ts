import * as SecureStore from 'expo-secure-store';
import { MMKV, Mode } from 'react-native-mmkv';
import { Storage } from 'redux-persist';

let encryptionKey: string | null = null;

// SecureStore is async, so we’ll load the key early in app startup
(async () => {
  const existingKey = await SecureStore.getItemAsync('mmkv_encryption_key');
  if (existingKey) {
    encryptionKey = existingKey;
  } else {
    const newKey = Math.random().toString(36).slice(2) + Date.now().toString(36);
    await SecureStore.setItemAsync('mmkv_encryption_key', newKey);
    encryptionKey = newKey;
  }
})();

const storage = new MMKV({
  id: 'redux-persist-storage',
  encryptionKey: encryptionKey ?? 'fallback-key', // ✅ use the dynamic key
  mode: Mode.SINGLE_PROCESS,
});

// 3️⃣ Create a redux-persist compatible adapter
export const mmkvStorage: Storage = {
  setItem: (key, value) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: key => {
    const value = storage.getString(key);
    return Promise.resolve(value ?? null);
  },
  removeItem: key => {
    storage.delete(key);
    return Promise.resolve();
  },
};
