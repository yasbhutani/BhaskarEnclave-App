import { Platform } from "react-native";

export function blurActiveElement() {
  if (Platform.OS === "web") {
    const activeElement = document.activeElement as HTMLElement | null;
    activeElement?.blur?.();
  }
}