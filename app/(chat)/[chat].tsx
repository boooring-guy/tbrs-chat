import { IconSymbol } from "@/components/ui/icon-symbol"
import { appwriteConfig, client, db } from "@/utils/appwrite"
import { COLOR } from "@/utils/color"
import { ChatRoom, Message } from "@/utils/types"
import { useUser } from "@clerk/clerk-expo"
import { LegendList } from "@legendapp/list"
import { useHeaderHeight } from "@react-navigation/elements"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { ID, Query } from "react-native-appwrite"

import { SafeAreaView } from "react-native-safe-area-context"

function formatTimestamp(timestamp?: string): string {
  if (!timestamp) return ""

  const date = new Date(timestamp)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  // Less than a minute ago
  if (diffInSeconds < 60) {
    return "just now"
  }

  // Less than an hour ago
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes}m ago`
  }

  // Today
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  }

  // Yesterday
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday ${date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })}`
  }

  // This week
  const diffInDays = Math.floor(diffInSeconds / 86400)
  if (diffInDays < 7) {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  }

  // Older
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

export default function Chat() {
  const router = useRouter()
  const { chat: chatId } = useLocalSearchParams()
  const [messages, setMessages] = useState<Message[]>([])
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null)
  const [loading, setLoading] = useState(false)
  const [messageContent, setMessageContent] = useState("")
  const headerHeight = Platform.OS === "ios" ? useHeaderHeight() : 0
  const { user } = useUser()
  if (!chatId) {
    return <Text>Chat Room Not found with id: {chatId}</Text>
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLOR.primary} />
      </View>
    )
  }

  // once loaded, fetch the chat room

  useEffect(() => {
    handleFirstLoad()
  }, [chatId, chatRoom])

  // PUB-SUB: subscribe to new messages
  useEffect(() => {
    // Database->Collections->Chat Rooms->Documents->Chat ID
    const channel = `databases.${appwriteConfig.db}.collections.${appwriteConfig.col.chatRooms}.documents.${chatId}`
    const unsubscribe = client.subscribe(channel, (evnt) => {
      fetchMessages()
    })

    return () => unsubscribe()
  }, [chatId])

  async function fetchChatRoom() {
    try {
      const data = await db.getDocument(
        appwriteConfig.db!,
        appwriteConfig.col.chatRooms,
        chatId as string
      )
      setChatRoom(data as ChatRoom)
    } catch (error) {
      console.error("Error fetching chat room", error)
    }
  }
  async function fetchMessages() {
    try {
      const { documents, total } = await db.listDocuments(
        appwriteConfig.db!,
        appwriteConfig.col.messages,
        [
          Query.equal("chatRoomId", chatId as string),
          Query.limit(100),
          // Query.orderDesc("$createdAt"),
        ]
      )
      setMessages(documents as Message[])
    } catch (error) {
      console.error("Error fetching messages", error)
    }
  }

  async function handleFirstLoad() {
    try {
      await fetchChatRoom()
      await fetchMessages()
    } catch (error) {
      console.error("Error handling first load", error)
    }
  }

  async function sendMessage() {
    if (messageContent.trim() === "") {
      return
    }
    try {
      if (!user) {
        return
      }
      const message: Message = {
        content: messageContent,
        senderId: user.id,
        senderName: user.fullName!,
        senderPhoto: user.imageUrl,
        chatRoomId: chatId as string,
      }

      await db.createDocument(
        appwriteConfig.db!,
        appwriteConfig.col.messages,
        ID.unique(),
        {
          content: message.content,
          senderId: message.senderId,
          senderName: message.senderName,
          senderPhoto: message.senderPhoto,
          chatRoomId: message.chatRoomId,
        }
      )

      // reset the message content
      setMessageContent("")

      // update the chatRoom to refresh
      await db.updateDocument(
        appwriteConfig.db!,
        appwriteConfig.col.chatRooms,
        chatId as string,
        {
          $updatedAt: new Date().toISOString(),
        }
      )
    } catch (error) {
      console.error("Error sending message", error)
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: chatRoom?.title || "Chat", // todo: change to the room name
          headerStyle: {
            backgroundColor: COLOR.background,
          },
          headerLeft(props) {
            return (
              <Pressable onPress={() => router.back()}>
                <IconSymbol name="chevron.left" size={24} color="white" />
              </Pressable>
            )
          },
          headerTitleStyle: { color: "white" },
        }}
      />
      <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1 }}
          keyboardVerticalOffset={headerHeight}
        >
          <View style={styles.container}>
            <LegendList
              style={{ flex: 1 }}
              data={messages}
              renderItem={({ item }) => {
                const isSender = item.senderId === user?.id
                const messageStyle = isSender
                  ? styles.senderMessage
                  : styles.receiverMessage
                return (
                  <View
                    style={[
                      styles.messageContainer,
                      isSender && { justifyContent: "flex-end" },
                      !isSender && { justifyContent: "flex-start" },
                    ]}
                  >
                    {!isSender && (
                      <Image
                        source={{ uri: item.senderPhoto }}
                        style={{ width: 30, height: 30, borderRadius: 15 }}
                      />
                    )}
                    <View style={[styles.defaultMessage, messageStyle]}>
                      <Text
                        style={{
                          color: "white",
                          fontSize: 12,
                        }}
                      >
                        {item.senderName}
                      </Text>
                      <Text style={{ color: "white", fontSize: 16 }}>
                        {item.content}
                      </Text>
                      {item.$createdAt && (
                        <Text style={styles.timestamp}>
                          {formatTimestamp(item.$createdAt)}
                        </Text>
                      )}
                    </View>
                  </View>
                )
              }}
              keyExtractor={(item) => item.$id || ""}
              contentContainerStyle={{
                paddingBottom: 100,
                paddingHorizontal: 24,
              }}
              recycleItems={true}
              alignItemsAtEnd
              maintainScrollAtEnd
              maintainScrollAtEndThreshold={0.1}
              maintainVisibleContentPosition
              estimatedItemSize={100}
            />
          </View>
          {/* Input Stuff */}
          <View style={styles.inputContainer}>
            <TextInput
              multiline={true}
              style={styles.input}
              placeholder="Type your message here"
              value={messageContent}
              onChangeText={(text) => setMessageContent(text)}
            />
            <Pressable
              disabled={!messageContent}
              style={[
                styles.sendButton,
                !messageContent && styles.sendButtonDisabled,
              ]}
              onPress={sendMessage}
            >
              <IconSymbol
                name="paperplane"
                size={24}
                color={COLOR.inputForeground}
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    margin: 10,
    gap: 10,
    flexShrink: 1,
  },
  input: {
    flex: 1,
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLOR.inputBorder,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 12,
    color: COLOR.inputForeground,
  },
  sendButton: {
    width: 50,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: COLOR.primary,
    borderRadius: 14,
    padding: 12,
  },
  sendButtonDisabled: {
    opacity: 0.5,
    backgroundColor: COLOR.inputMuted,
  },
  messageContainer: {
    flexDirection: "row",

    gap: 10,
  },

  defaultMessage: {
    flexDirection: "column",
    gap: 10,

    justifyContent: "flex-start",
    backgroundColor: COLOR.input,
    marginBottom: 10,
    borderRadius: 16,
    paddingHorizontal: 12,
    maxWidth: "80%",
    paddingTop: 8,
    paddingBottom: 8,
  },
  senderMessage: {
    alignSelf: "flex-end",
    backgroundColor: COLOR.primary,
  },
  receiverMessage: {
    alignSelf: "flex-start",
    // backgroundColor: COLOR.inputMuted,
  },
  timestamp: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 10,
    marginTop: 4,
    alignSelf: "flex-end",
  },
})
