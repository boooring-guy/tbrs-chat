import Button from "@/components/Button"
import Text from "@/components/Text"
import { IconSymbol } from "@/components/ui/icon-symbol"
import { COLOR } from "@/utils/color"
import { useAuth, useUser } from "@clerk/clerk-expo"
import Constants from "expo-constants"
import { useRouter } from "expo-router"
import { useState } from "react"
import { Alert, Image, Pressable, StyleSheet, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Profile() {
  const { signOut, getToken } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [deletingPasskeyId, setDeletingPasskeyId] = useState<string | null>(
    null
  )
  const [isCreatingPasskey, setIsCreatingPasskey] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    router.replace("/(auth)")
  }

  // Calculate account age in days
  const getAccountAge = () => {
    if (!user?.createdAt) return 0
    const createdAt = new Date(user.createdAt)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - createdAt.getTime())
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const accountAge = getAccountAge()
  const profileImageUrl = user?.imageUrl
  const fullName = user?.fullName || user?.firstName || "User"
  const username =
    user?.username || user?.primaryEmailAddress?.emailAddress || ""

  const handleCreatePasskey = async () => {
    try {
      setIsCreatingPasskey(true)
      // Create passkey using Clerk API
      // Note: This method may vary based on Clerk Expo version
      const userAny = user as any
      if (userAny?.createPasskey) {
        await userAny.createPasskey()
        // Refresh user data to show the new passkey
        await user?.reload()
        Alert.alert("Success", "Passkey created successfully!")
      } else {
        // Fallback: Try using the passkeys module directly
        try {
          const passkeysModule = require("@clerk/expo-passkeys")
          if (passkeysModule?.passkeys?.create) {
            await passkeysModule.passkeys.create()
            await user?.reload()
            Alert.alert("Success", "Passkey created successfully!")
          } else {
            throw new Error("Passkey creation not available")
          }
        } catch (moduleError) {
          // If module method doesn't work, try API call
          const token = await getToken()
          const response = await fetch(
            `https://api.clerk.com/v1/users/${user?.id}/passkeys`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          )
          if (!response.ok) {
            throw new Error("Failed to create passkey")
          }
          await user?.reload()
          Alert.alert("Success", "Passkey created successfully!")
        }
      }
    } catch (error: any) {
      console.error("Error creating passkey:", error)
      const errorMessage =
        error?.message || "Failed to create passkey. Please try again."
      Alert.alert("Error", errorMessage)
    } finally {
      setIsCreatingPasskey(false)
    }
  }

  const handleDeletePasskey = async (passkeyId: string) => {
    Alert.alert(
      "Delete Passkey",
      "Are you sure you want to delete this passkey? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeletingPasskeyId(passkeyId)
              // Delete passkey - try different methods based on Clerk version
              const userAny = user as any
              if (userAny?.deletePasskey) {
                await userAny.deletePasskey(passkeyId)
              } else {
                // Fallback: Use API call if method doesn't exist
                const token = await getToken()
                const response = await fetch(
                  `https://api.clerk.com/v1/users/${user?.id}/passkeys/${passkeyId}`,
                  {
                    method: "DELETE",
                    headers: {
                      Authorization: `Bearer ${token}`,
                      "Content-Type": "application/json",
                    },
                  }
                )
                if (!response.ok) {
                  throw new Error("Failed to delete passkey")
                }
              }
              // Refresh user data
              await user?.reload()
            } catch (error) {
              console.error("Error deleting passkey:", error)
              Alert.alert(
                "Error",
                "Failed to delete passkey. Please try again."
              )
            } finally {
              setDeletingPasskeyId(null)
            }
          },
        },
      ]
    )
  }

  const passkeys = user?.passkeys || []
  const hasPasskeys = passkeys.length > 0

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        {/* Profile Picture */}
        <View style={styles.profileImageContainer}>
          {profileImageUrl ? (
            <Image
              source={{ uri: profileImageUrl }}
              style={styles.profileImage}
            />
          ) : (
            <View style={styles.profileImagePlaceholder}>
              <Text style={styles.profileImageText}>
                {fullName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* User Info */}
        <View style={styles.userInfo}>
          <Text style={styles.name}>{fullName}</Text>
          {username && <Text style={styles.username}>@{username}</Text>}
          <Text style={styles.accountAge}>
            Account created {accountAge} {accountAge === 1 ? "day" : "days"} ago
          </Text>
        </View>

        {/* Passkeys Container */}
        <View style={styles.passkeysContainer}>
          <View style={styles.passkeysHeader}>
            <Text style={styles.passkeysTitle}>Passkeys</Text>
            <Pressable
              onPress={handleCreatePasskey}
              disabled={isCreatingPasskey}
              style={({ pressed }) => [
                styles.createButton,
                pressed && styles.createButtonPressed,
                isCreatingPasskey && styles.createButtonDisabled,
              ]}
            >
              <IconSymbol
                name="plus.circle.fill"
                size={16}
                color={isCreatingPasskey ? COLOR.gray500 : COLOR.primary}
              />
              <Text
                style={[
                  styles.createButtonText,
                  isCreatingPasskey && styles.createButtonTextDisabled,
                ]}
              >
                {isCreatingPasskey ? "Creating..." : "Create"}
              </Text>
            </Pressable>
          </View>
          {hasPasskeys ? (
            <View style={styles.passkeysList}>
              {passkeys.map((passkey) => (
                <View key={passkey.id} style={styles.passkeyItem}>
                  <IconSymbol name="key.fill" size={16} color={COLOR.gray500} />
                  <Text style={styles.passkeyName}>
                    {passkey.name || "Unnamed Passkey"}
                  </Text>
                  <Pressable
                    onPress={() => handleDeletePasskey(passkey.id)}
                    disabled={deletingPasskeyId === passkey.id}
                    style={({ pressed }) => [
                      styles.deleteButton,
                      pressed && styles.deleteButtonPressed,
                      deletingPasskeyId === passkey.id &&
                        styles.deleteButtonDisabled,
                    ]}
                  >
                    <IconSymbol
                      name="trash.fill"
                      size={14}
                      color={
                        deletingPasskeyId === passkey.id
                          ? COLOR.gray500
                          : COLOR.red
                      }
                    />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.noPasskeysContainer}>
              <Text style={styles.noPasskeysText}>No passkeys setup</Text>
            </View>
          )}
        </View>

        {/* Sign Out Button */}
        <View style={styles.buttonContainer}>
          <Button variant="outline" onPress={handleSignOut} size="md">
            <IconSymbol
              name="rectangle.portrait.and.arrow.right"
              size={20}
              color="white"
            />
            <Text>Sign Out</Text>
          </Button>
        </View>
      </View>

      {/* App Version */}
      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>
          Version {Constants.expoConfig?.version || "1.0.0"}
        </Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.background,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 32,
  },
  profileImageContainer: {
    alignItems: "center",
    marginBottom: 8,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLOR.gray700,
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLOR.gray700,
    alignItems: "center",
    justifyContent: "center",
  },
  profileImageText: {
    fontSize: 48,
    fontWeight: "600",
    color: COLOR.backgroundForeground,
  },
  userInfo: {
    alignItems: "center",
    gap: 8,
  },
  name: {
    fontSize: 28,
    fontWeight: "600",
    color: COLOR.backgroundForeground,
    textAlign: "center",
  },
  username: {
    fontSize: 16,
    color: COLOR.gray500,
    textAlign: "center",
  },
  accountAge: {
    fontSize: 14,
    color: COLOR.gray500,
    textAlign: "center",
    marginTop: 4,
  },
  passkeysContainer: {
    width: "100%",
    maxWidth: 300,
    backgroundColor: COLOR.inputMuted,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLOR.inputBorder,
  },
  passkeysHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  passkeysTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLOR.backgroundForeground,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    opacity: 0.9,
  },
  createButtonPressed: {
    opacity: 0.7,
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLOR.primary,
  },
  createButtonTextDisabled: {
    color: COLOR.gray500,
  },
  passkeysList: {
    gap: 8,
  },
  passkeyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  passkeyName: {
    fontSize: 13,
    color: COLOR.inputMutedForeground,
    flex: 1,
  },
  deleteButton: {
    padding: 4,
    borderRadius: 6,
    opacity: 0.8,
  },
  deleteButtonPressed: {
    opacity: 0.6,
  },
  deleteButtonDisabled: {
    opacity: 0.4,
  },
  noPasskeysContainer: {
    paddingVertical: 8,
    alignItems: "center",
  },
  noPasskeysText: {
    fontSize: 13,
    color: COLOR.inputMutedForeground,
    fontStyle: "italic",
  },
  buttonContainer: {
    width: "100%",
    maxWidth: 300,
    marginTop: 16,
  },
  versionContainer: {
    paddingBottom: 24,
    alignItems: "center",
  },
  versionText: {
    fontSize: 12,
    color: COLOR.gray500,
  },
})
