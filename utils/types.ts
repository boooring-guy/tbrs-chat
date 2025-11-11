// interfaces for the app DB

interface ChatRoom {
  $id?: string
  title: string
  description?: string
  roomColor?: string
  isPrivate: boolean
  $sequence?: number
  $createdAt?: string
  $updatedAt?: string
  $permissions?: string[]
  $databaseId?: string
  $collectionId?: string
}

interface Message {
  content: string
  senderId: string
  senderName: string
  senderPhoto: string
  chatRoomId: string
  $id?: string
  $sequence?: number
  $createdAt?: string
  $updatedAt?: string
  $permissions?: string[]
  $databaseId?: string
  $collectionId?: string
}

interface User {
  id: string
  fullName: string
  username: string
  imageUrl: string
}

export type { ChatRoom, Message, User }
