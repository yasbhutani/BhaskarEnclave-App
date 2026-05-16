import { Text, TextInput, TextInputProps, StyleSheet, View } from "react-native";
import { colors } from "../theme/colors";

type Props = TextInputProps & {
  label: string;
};

export function TextInputField({ label, style, ...props }: Props) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#94a3b8"
        style={[styles.input, props.multiline && styles.multiline, style]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 7 },
  label: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    paddingHorizontal: 14,
    minHeight: 48,
    color: colors.text,
    backgroundColor: "#fff",
  },
  multiline: {
    minHeight: 110,
    paddingTop: 12,
    textAlignVertical: "top",
  },
});
