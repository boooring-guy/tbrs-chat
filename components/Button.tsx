import React from "react"
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated"

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

type ButtonVariant =
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "icon"
type ButtonSize = "sm" | "md" | "lg"

type ButtonProps = Omit<PressableProps, "style"> & {
  onPress: () => void
  children?: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  icon?: ImageSourcePropType
  iconSize?: number
  style?: StyleProp<ViewStyle>
}

const Button = ({
  onPress,
  children,
  variant = "default",
  size = "md",
  disabled = false,
  loading = false,
  icon,
  iconSize = 24,
  style,
  ...props
}: ButtonProps) => {
  const scale = useSharedValue(1)
  const opacity = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    }
  })

  const handlePressIn = () => {
    scale.value = withSpring(0.97, {
      damping: 15,
      stiffness: 300,
    })
    opacity.value = withTiming(0.9, { duration: 100 })
  }

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 300,
    })
    opacity.value = withTiming(1, { duration: 100 })
  }

  const isIconButton = variant === "icon"
  const buttonStyles = [
    styles.base,
    styles[variant],
    isIconButton ? styles[`iconSize_${size}`] : styles[`size_${size}`],
    (disabled || loading) && styles.disabled,
    style,
  ]

  const textStyles = [
    styles.text,
    !isIconButton && styles[`text_${variant}`],
    styles[`textSize_${size}`],
    (disabled || loading) && styles.textDisabled,
  ].filter(Boolean)

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[buttonStyles, animatedStyle]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "default" ? "#000000" : "#ffffff"}
        />
      ) : isIconButton && icon ? (
        <Image
          source={icon}
          style={[styles.iconImage, { width: iconSize, height: iconSize }]}
          resizeMode="contain"
        />
      ) : typeof children === "string" ? (
        <Text style={textStyles}>{children}</Text>
      ) : (
        <View style={styles.childrenContainer}>{children}</View>
      )}
    </AnimatedPressable>
  )
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    borderRadius: 16, // More rounded, elegant corners
    borderWidth: 1,
    borderColor: "transparent",
    // Subtle shadow for depth (Vercel/Linear style)
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  // Variants - Dark theme optimized
  default: {
    backgroundColor: "#ffffff",
    borderColor: "#ffffff",
  },
  secondary: {
    backgroundColor: "#1a1a1a", // Dark gray/charcoal for secondary actions
    borderColor: "#1a1a1a",
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  destructive: {
    backgroundColor: "#ef4444",
    borderColor: "#ef4444",
  },
  icon: {
    backgroundColor: "#1a1a1a", // Dark gray for icon buttons
    borderColor: "#1a1a1a",
    aspectRatio: 1, // Square buttons for icons
  },
  // Sizes - More spacious padding
  size_sm: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    minHeight: 40,
  },
  size_md: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    minHeight: 52,
  },
  size_lg: {
    paddingVertical: 18,
    paddingHorizontal: 36,
    minHeight: 60,
  },
  // Icon button sizes
  iconSize_sm: {
    width: 48,
    height: 48,
    padding: 0,
  },
  iconSize_md: {
    width: 56,
    height: 56,
    padding: 0,
  },
  iconSize_lg: {
    width: 64,
    height: 64,
    padding: 0,
  },
  // Text styles
  text: {
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  text_default: {
    color: "#000000",
  },
  text_secondary: {
    color: "#ffffff",
  },
  text_outline: {
    color: "#ffffff",
  },
  text_ghost: {
    color: "#ffffff",
  },
  text_destructive: {
    color: "#ffffff",
  },
  textSize_sm: {
    fontSize: 15,
  },
  textSize_md: {
    fontSize: 18,
  },
  textSize_lg: {
    fontSize: 20,
  },
  // Icon image styles
  iconImage: {
    tintColor: "#ffffff", // White tint for dark theme logos
  },
  // Children container for non-string content
  childrenContainer: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  // States
  disabled: {
    opacity: 0.5,
  },
  textDisabled: {
    opacity: 0.7,
  },
})

export default Button
