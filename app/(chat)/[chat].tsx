import { useLocalSearchParams } from "expo-router"
import React from "react"
import { StyleSheet, Text, View } from "react-native"

export default function Chat() {
  const { chat: chatId } = useLocalSearchParams()
  return (
    <View>
      <Text style={{ fontSize: 24, fontWeight: "bold", color: "white" }}>
        Chat {chatId}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({})
