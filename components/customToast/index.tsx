// components/ToastProvider.tsx
import React, { createContext, useContext, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
  Dimensions,
} from "react-native";
import { colors, font, fontSize, Images } from "../../themes"

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type ToastType = "success" | "error" | "info";

interface ToastData {
  type: ToastType;
  message: string;
}

interface ToastContextProps {
  showToast: (type: ToastType, message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextProps | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("⚠️ useToast must be used inside <ToastProvider>");
  }
  return context.showToast;
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState<ToastData | null>(null);
  const animation = useRef(new Animated.Value(0)).current;

  const showToast = (type: ToastType, message: string, duration: number = 2000) => {
    setToast({ type, message });
    animation.setValue(0);

    Animated.timing(animation, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(animation, {
        toValue: 0,
        duration: 300,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start(() => setToast(null));
    }, duration);
  };

  const translateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  });

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <Animated.View
          style={[
            styles.toastContainer,
            { transform: [{ translateY }], opacity: animation },
          ]}
        >
          <View
            style={[
              styles.toastBox,
              toast.type === "success"
                ? styles.success
                : toast.type === "error"
                ? styles.error
                : styles.info,
            ]}
          >
            <Image
              source={
                toast.type === "success"
                  ? Images.icons.success
                  : toast.type === "error"
                  ? Images.icons.error
                  : Images.icons.info
              }
              style={styles.icon}
            />
            <Text style={styles.message}>{toast.message}</Text>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    position: "absolute",
    bottom: 40,
    width: SCREEN_WIDTH,
    alignItems: "center",
    zIndex: 1000,
  },
  toastBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    width: SCREEN_WIDTH * 0.9,
  },
  success: {
    backgroundColor: colors.green,
    borderColor: colors.greenBorder,
  },
  error: {
    backgroundColor: colors.warn,
    borderColor: colors.warnBorder,
  },
  info: {
    backgroundColor: colors.info,
    borderColor: colors.infoBorder,
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 12,
    resizeMode: "contain",
  },
  message: {
    flex: 1,
    fontSize: fontSize.medium,
    fontFamily: font.semiBold,
    color: colors.black,
  },
});
