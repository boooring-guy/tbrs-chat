import { COLOR } from "@/utils/color"
import { FC } from "react"
import {
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native"

type InputProps = TextInputProps & {
  // you can add custom props here if needed
  wrapperStyles?: StyleProp<ViewStyle>
  inputStyles?: StyleProp<TextStyle>
}

export const Input: FC<InputProps> = (props) => {
  const { wrapperStyles, inputStyles, ...textInputProps } = props

  return (
    <View style={[styles.inputWrapper, wrapperStyles]}>
      <TextInput
        {...textInputProps}
        style={[styles.input, inputStyles]}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={COLOR.inputPlaceholder}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  inputWrapper: {
    borderWidth: 1,
    borderColor: COLOR.inputBorder, // Subtle border (Vercel/Linear style)
    borderRadius: 20, // Well-rounded, elegant corners
    backgroundColor: COLOR.input, // Dark background from color.ts
    paddingHorizontal: 20, // Generous horizontal padding (fat input)
    paddingVertical: 16, // Generous vertical padding (fat input)
    marginVertical: 8,
    minHeight: 56, // Taller, more substantial input
    // Subtle shadow for depth (Vercel/Linear brand vibes)
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  input: {
    fontSize: 16,
    lineHeight: 22,
    padding: 0,
    color: COLOR.inputForeground, // White text from color.ts
    backgroundColor: "transparent",
    fontFamily: "System",
    fontWeight: "400",
  },
})
