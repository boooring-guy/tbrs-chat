import React from "react"
import { Text as RNText, StyleProp, TextStyle } from "react-native"
type Props = {
  children: React.ReactNode
  style?: StyleProp<TextStyle>
}

const Text = ({ children, style }: Props) => {
  return <RNText style={[{ color: "white" }, style]}>{children}</RNText>
}

export default Text
