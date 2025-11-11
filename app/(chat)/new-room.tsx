import { Input } from "@/components/input"
import Text from "@/components/Text"
import { COLOR } from "@/utils/color"
import { createChatRoom } from "@/utils/mutations"
import { ChatRoom } from "@/utils/types"
import { Stack, useRouter } from "expo-router"
import React, { useState } from "react"
import { Alert, Button, StyleSheet, View } from "react-native"
const NewRoom = () => {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const [roomData, setRoomData] = useState<ChatRoom>({
    title: "",
    description: "",
    roomColor: "",
    isPrivate: false,
  })

  const handleCreateRoom = async () => {
    try {
      setLoading(true)
      console.log("Creating room", roomData)
      await createChatRoom(roomData as ChatRoom)
      Alert.alert("Room created successfully", "You can now start chatting")
      router.back()
    } catch (error) {
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              title={loading ? "Creating..." : "Create"}
              onPress={handleCreateRoom}
              disabled={
                // when roomname is empty
                !roomData.title.trim() || loading
              }
            />
          ),
        }}
      />
      <View style={styles.container}>
        <View style={styles.inputContainer}>
          <Text style={[styles.inputLabel, { color: "gray" }]}>Room Name</Text>
          <Input
            placeholder="Room Name"
            value={roomData.title}
            onChangeText={(text) => setRoomData({ ...roomData, title: text })}
            onSubmitEditing={handleCreateRoom}
            returnKeyType="done"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            autoFocus={true}
            maxLength={200}
          />
        </View>
        <View style={styles.inputContainer}>
          <Text style={[styles.inputLabel, { color: "gray" }]}>
            Room Description
          </Text>
          <Input
            placeholder="Room Description"
            value={roomData.description}
            onChangeText={(text) =>
              setRoomData({ ...roomData, description: text })
            }
            onSubmitEditing={handleCreateRoom}
            returnKeyType="done"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            maxLength={500}
            inputStyles={{ height: 100 }}
            multiline={true}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.inputLabel, { color: "gray" }]}>
            Select a color for your room
          </Text>
        </View>
        <Input
          placeholder="Select a color"
          value={roomData.roomColor}
          onSubmitEditing={handleCreateRoom}
          returnKeyType="done"
          onChangeText={(text) => setRoomData({ ...roomData, roomColor: text })}
        />
      </View>
    </>
  )
}

export default NewRoom

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
  },
  inputContainer: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: COLOR.gray100,
  },
})
