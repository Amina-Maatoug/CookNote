import { createMMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

export const mmkv = createMMKV({ id: 'cooknote' });

const stateStorage: StateStorage = {
  setItem: (name, value) => {
    mmkv.set(name, value);
  },
  getItem: name => mmkv.getString(name) ?? null,
  removeItem: name => {
    mmkv.remove(name);
  },
};

export const mmkvStorage = createJSONStorage(() => stateStorage);
