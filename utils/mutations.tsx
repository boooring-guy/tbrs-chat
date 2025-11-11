import { ID } from "react-native-appwrite"
import { appwriteConfig, db } from "./appwrite"
import { ChatRoom } from "./types"

export async function createChatRoom(roomData: ChatRoom) {
  try {
    const response = await db.createDocument(
      appwriteConfig.db!,
      appwriteConfig.col.chatRooms,
      ID.unique(),
      {
        title: roomData.title,
        description: roomData.description,
        roomColor: roomData.roomColor,
        isPrivate: roomData.isPrivate,
      }
    )
    if (!response) {
      throw new Error("Failed to create chat room")
    }
    console.log("Chat room created", response)
    return response
  } catch (error) {
    console.error("Error creating chat room", error)
    throw error
  }
}
