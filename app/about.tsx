import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Header } from "../src/components/Header";
import { colors } from "../src/theme/colors";

export default function AboutScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header title="About Us" subtitle="Bhaskar Enclave Society" />

      <View style={styles.card}>
        <Text style={styles.title}>Our Society</Text>
        <Text style={styles.text}>
          Bhaskar Enclave is a residential society focused on clean living, safety,
          resident coordination and community events.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>App Purpose</Text>
        <Text style={styles.text}>
          This mobile app helps residents receive notices, view events, manage profile
          details, upload gallery media and stay connected with society updates.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 8 },
  text: { color: colors.muted, lineHeight: 22 },
});
