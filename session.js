import * as vault from 'expo-secure-store'
export const read = () => vault.getItemAsync('took.session')
export const save = (v) =>
  v
    ? vault.setItemAsync('took.session', v)
    : vault.deleteItemAsync('took.session')
export const endpoint =
  (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '') + '/api'
export const seen = () => vault.getItemAsync('took.intro')
export const finish = () => vault.setItemAsync('took.intro', '1')
