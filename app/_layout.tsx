import { tokenCache } from "@/utils/cache"
import { ClerkLoaded, ClerkLoading, ClerkProvider } from "@clerk/clerk-expo"
import { DarkTheme, ThemeProvider } from "@react-navigation/native"
import { Slot } from "expo-router"
import { ActivityIndicator, View } from "react-native"

// Conditionally import passkeys to avoid native module errors
let passkeys: any = undefined
try {
  const passkeysModule = require("@clerk/expo-passkeys")
  passkeys = passkeysModule.passkeys
} catch (error) {
  // Native module not available, passkeys will be undefined
  console.warn("Passkeys module not available:", error)
}

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY
  if (!publishableKey) {
    throw new Error("Missing Clerk Publishable Key")
  }
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      {...(passkeys && { __experimental_passkeys: passkeys })}
      tokenCache={tokenCache}
    >
      <ClerkLoaded>
        <ThemeProvider value={DarkTheme}>
          <Slot />
        </ThemeProvider>
      </ClerkLoaded>
      <ClerkLoading>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" />
        </View>
      </ClerkLoading>
    </ClerkProvider>
  )
}
