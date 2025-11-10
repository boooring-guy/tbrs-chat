import { TokenCache } from "@clerk/clerk-expo"
import * as SecureStore from "expo-secure-store"
import { Platform } from "react-native"
const createTokenCache = (): TokenCache => {
  return {
    getToken: async (key: string) => {
      try {
        const item = await SecureStore.getItemAsync(key)

        if (item) {
          console.log(`${key} token found in cache and used in 🔐`)
        } else {
          console.log(
            `No ${key} token found in cache and will be requested in 🔒`
          )
        }
        return item
      } catch (error) {
        console.error("Error getting token from cache", error)
        await SecureStore.deleteItemAsync(key)
        return null
      }
    },
    saveToken: async (key: string, token: string) => {
      try {
        await SecureStore.setItemAsync(key, token)
        console.log(`${key} token saved to cache in 🔐`)
      } catch (error) {
        console.error("Error saving token to cache", error)
      }
    },
  }
}

// Secure Store not supported on web
export const tokenCache = Platform.OS === "web" ? undefined : createTokenCache()
