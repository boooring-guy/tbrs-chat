import Text from "@/components/Text"
import { IconSymbol } from "@/components/ui/icon-symbol"
import { appwriteConfig, db } from "@/utils/appwrite"
import { COLOR } from "@/utils/color"
import { getValidHexColor } from "@/utils/color-regex"
import { ChatRoom } from "@/utils/types"
import { Link } from "expo-router"
import { useEffect, useState } from "react"
import { FlatList, RefreshControl, Text as RNText, View } from "react-native"
import { Query } from "react-native-appwrite"

export default function Index() {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([])
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchChatRooms()
  }, [])
  const handleRefresh = async () => {
    try {
      setRefreshing(true)
      console.log("Refreshing chat rooms")
      await fetchChatRooms()
      console.log("Chat rooms refreshed")
    } catch (error) {
      console.error("Error refreshing chat rooms", error)
    } finally {
      setRefreshing(false)
    }
  }
  async function fetchChatRooms() {
    try {
      const { documents, total } = await db.listDocuments(
        appwriteConfig.db!,
        appwriteConfig.col.chatRooms,
        [Query.limit(100)]
      )

      const { documents: messages, total: messagesTotal } =
        await db.listDocuments(
          appwriteConfig.db!,
          appwriteConfig.col.messages,
          [Query.limit(1)]
        )

      // console.log("Total chat rooms:", total)
      // console.log("Total messages:", messagesTotal)
      console.log("Messages:", JSON.stringify(messages, null, 2))
      // console.log("Chat rooms:", JSON.stringify(documents, null, 2))
      setChatRooms(documents as ChatRoom[])
    } catch (error) {
      console.error("Error getting chat rooms", error)
      setChatRooms([])
    } finally {
      setRefreshing(false)
    }
  }
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>List all the chats here</Text>
      <FlatList
        data={chatRooms}
        contentInsetAdjustmentBehavior="automatic"
        // pull to refresh
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={handleRefresh} />
        }
        contentContainerStyle={{
          padding: 16,
          gap: 16,
        }}
        renderItem={({ item }) => (
          <Link
            href={{
              pathname: "/[chat]",
              params: {
                chat: item.$id || "",
              },
            }}
          >
            <View
              style={{
                padding: 16,
                borderRadius: 16,
                backgroundColor: "#1a1a1a",
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                width: "100%",
                justifyContent: "space-between",
              }}
            >
              <ChatRoomItemTitle
                name={item.title}
                description={item.description || ""}
                roomColor={item.roomColor || COLOR.gray500}
              />
              <IconSymbol
                name="chevron.right"
                size={24}
                color={COLOR.gray500}
              />
            </View>
          </Link>
        )}
      />
    </View>
  )
}

function ChatRoomItemTitle({
  name,
  description,
  roomColor,
}: {
  name: string
  description: string
  roomColor?: string
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
      {/* Circle with the room color */}
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 12,
          backgroundColor: getValidHexColor(roomColor || ""),
        }}
      />
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 16, fontWeight: "bold" }}>{name}</Text>
        <RNText
          style={{
            fontSize: 14,
            color: COLOR.gray500,
            maxWidth: "80%",
          }}
          numberOfLines={1}
          ellipsizeMode="tail"
          adjustsFontSizeToFit={false}
        >
          {description ? description : "No description yet"}
        </RNText>
      </View>
    </View>
  )
}
