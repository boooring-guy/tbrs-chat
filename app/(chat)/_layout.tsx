import Text from "@/components/Text"
import { IconSymbol } from "@/components/ui/icon-symbol"
import { useAuth, useUser } from "@clerk/clerk-expo"
import { Link, Redirect, Stack } from "expo-router"
import { Image, View } from "react-native"
const ChatLayout = () => {
  const { isSignedIn, isLoaded } = useAuth()

  const { user, isLoaded: isUserLoaded } = useUser()

  // Wait for Clerk to load before redirecting
  if (!isLoaded || !isUserLoaded) {
    return (
      <Stack>
        <Stack.Screen name="index" options={{ title: "Chats" }} />
        <Stack.Screen
          name="profile"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    )
  }

  // redirect to auth if not signed in
  if (!isSignedIn) {
    return <Redirect href="/(auth)" />
  }

  // Once the user is signed in, show the chats screen

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Chats",
          headerLargeTitle: true,
          headerLeft: () => {
            return (
              <Link href="/(chat)/profile">
                <Image
                  source={{ uri: user?.imageUrl }}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                  }}
                  resizeMode="cover"
                />
              </Link>
            )
          },
          headerRight: () => {
            return (
              <Link href="/(chat)/new-room">
                <IconSymbol name="plus" size={24} />
              </Link>
            )
          },
        }}
      />
      <Stack.Screen
        name="profile"
        options={{
          title: "Profile",
          presentation: "modal",
          headerLeft(props) {
            return (
              <Link dismissTo href="/(chat)">
                <IconSymbol name="chevron.left" size={24} color="white" />
              </Link>
            )
          },
        }}
      />
      <Stack.Screen
        name="new-room"
        options={{
          headerTitle: "New Room",
          // headerLargeTitle: true,
          headerLeft(props) {
            return (
              <Link dismissTo href="/(chat)">
                <IconSymbol name="chevron.left" size={24} color="white" />
              </Link>
            )
          },
        }}
      />

      {/* Dynamic chat routes */}
      <Stack.Screen
        name="[chat]"
        options={{
          // headerShown: false,
          title: "",
          // headerLargeTitle: true,
          headerLeft(props) {
            return (
              <Link dismissTo href="/(chat)">
                <View
                  style={{
                    flexDirection: "row",
                    gap: 10,
                    alignItems: "center",
                    padding: 8,
                  }}
                >
                  <IconSymbol name="chevron.left" size={24} color="white" />
                  <Text>Chat Rooms</Text>
                </View>
              </Link>
            )
          },
        }}
      />
      <Stack.Screen
        name="settings/[chat]"
        options={{
          headerTitle: "Chat Settings",
          presentation: "modal",
          headerLeft(props) {
            return (
              <Link dismissTo href="/(chat)">
                <IconSymbol name="chevron.left" size={24} color="white" />
              </Link>
            )
          },
        }}
      />
    </Stack>
  )
}

export default ChatLayout
