import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Header } from "../src/components/Header";
import { colors } from "../src/theme/colors";

const contacts = [
  { icon: "call", label: "Office Contact", value: "+91 98765 43210" },
  { icon: "mail", label: "Email", value: "office@bhaskarenclave.com" },
  { icon: "location", label: "Address", value: "Bhaskar Enclave Society, India" },
];

export default function ContactScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header title="Contact Us" subtitle="Reach society office and committee." />

      {contacts.map((item) => (
        <View key={item.label} style={styles.card}>
          <View style={styles.icon}>
            <Ionicons name={item.icon as any} size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.value}>{item.value}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { color: colors.muted, fontSize: 13 },
  value: { color: colors.text, fontWeight: "800", marginTop: 2 },
});
