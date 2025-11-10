import Button from "@/components/Button"
import Text from "@/components/Text"
import { isClerkAPIResponseError, useSignIn, useSSO } from "@clerk/clerk-expo"
import { ClerkAPIError } from "@clerk/types"
import * as AuthSession from "expo-auth-session"
import * as WebBrowser from "expo-web-browser"
import { useState } from "react"
import { Image, Text as RNText, StyleSheet, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
// Initialize WebBrowser to handle auth sessions on web
WebBrowser.maybeCompleteAuthSession()

export default function Index() {
  const { startSSOFlow } = useSSO()
  const [errors, setErrors] = useState<ClerkAPIError[] | undefined>(undefined)
  const { signIn, setActive } = useSignIn()
  const handleSignInWithGoogle = async () => {
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
        // works on all platforms beautifully
        redirectUrl: AuthSession.makeRedirectUri(),
      })
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId })
      } else {
        // show error to the user
      }
    } catch (error) {
      if (isClerkAPIResponseError(error)) {
        setErrors(error.errors)
      } else {
        setErrors([
          { code: "unknown_error", message: "An unknown error occurred" },
        ])
      }
    }
  }

  const handleSignInWithPasskeys = async () => {
    try {
      const signInAttempt = await signIn?.authenticateWithPasskey({
        flow: "discoverable",
      })
      if (
        signInAttempt &&
        signInAttempt.status === "complete" &&
        signInAttempt.createdSessionId
      ) {
        await setActive!({ session: signInAttempt.createdSessionId })
      } else {
        // No session created,TODO: show error to the user
      }
    } catch (error) {
      setErrors(error as ClerkAPIError[])
    }
  }
  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 0.1 }} />
      <View style={styles.content}>
        <Image
          source={require("@/assets/images/logo.png")}
          style={styles.logo}
        />
        <View style={styles.titleContainer}>
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            TBRS Chat App
          </Text>
          <Text style={{ fontSize: 16, color: "gray" }}>
            Welcome to TBRS Chat App!
          </Text>

          {/* error display */}
          {errors && (
            <View style={styles.errorContainer}>
              {errors.map((error) => (
                <Text key={error.code} style={styles.errorText}>
                  {error.message}
                </Text>
              ))}
            </View>
          )}
        </View>
        <View style={{ flex: 1, width: "100%", backgroundColor: "red" }} />
        <View style={styles.buttonContainer}>
          <Button
            variant="default"
            onPress={handleSignInWithPasskeys}
            style={styles.fullWidthButton}
          >
            <Image
              source={require("@/assets/images/passkey-logo-black.png")}
              style={styles.icon}
            />
            <RNText style={styles.iconButtonText}>Sign in with Passkeys</RNText>
          </Button>

          <Button
            variant="default"
            onPress={handleSignInWithGoogle}
            style={styles.fullWidthButton}
          >
            <Image
              source={require("@/assets/images/google-logo.png")}
              style={styles.icon}
            />
            <RNText style={styles.iconButtonText}>Sign in with Google</RNText>
          </Button>
          <View style={{ flex: 1 }} />
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    borderRadius: 999,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  titleContainer: {
    gap: 10,
    alignItems: "center",
  },
  buttonContainer: {
    width: "100%",
    gap: 16,
    alignItems: "stretch",
  },
  fullWidthButton: {
    width: "100%",
  },
  iconButtonContainer: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    width: "100%",
  },
  icon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },
  iconButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000", // Black text for white button background
  },
  errorContainer: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 5,
  },
  errorText: {
    color: "white",
  },
})
