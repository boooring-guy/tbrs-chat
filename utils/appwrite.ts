import { Client, Databases } from "react-native-appwrite"
const projectId = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID
const projectName = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_NAME
const endpoint = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT
const databaseId = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID
const projectIdentifier = process.env.EXPO_PUBLIC_PROJECT_IDENTIFIER

console.log("Project Name:", projectName || "not set")
console.log("Project ID:", projectId || "not set")
console.log("Endpoint:", endpoint || "not set")
console.log("Project Identifier:", projectIdentifier || "not set")
console.log("Database ID:", databaseId || "not set")

const appwriteConfig = {
  projectId,
  projectName,
  endpoint,
  platform: projectIdentifier,
  db: databaseId,
  col: {
    chatRooms: "chat-rooms",
    messages: "messages",
  },
}

const client = new Client()
client
  .setEndpoint(appwriteConfig.endpoint!)
  .setProject(appwriteConfig.projectId!)
  .setPlatform(appwriteConfig.platform!)

const db = new Databases(client)

export { appwriteConfig, client, db }
