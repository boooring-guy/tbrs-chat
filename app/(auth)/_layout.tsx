import { useAuth } from "@clerk/clerk-expo"
import { Redirect, Stack } from "expo-router"
import React from "react"

const AuthLayout = () => {
  const { isSignedIn, isLoaded } = useAuth()

  // Wait for Clerk to load before redirecting
  if (!isLoaded) {
    return (
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    )
  }

  // redirect to chat if signed in
  if (isSignedIn) {
    return <Redirect href="/(chat)" />
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  )
}

export default AuthLayout
