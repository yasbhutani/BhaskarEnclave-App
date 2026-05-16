import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../src/components/AppButton";
import { Card } from "../src/components/Card";
import { Header } from "../src/components/Header";
import { useAuth } from "../src/context/AuthContext";
import { colors } from "../src/theme/colors";

export default function HomeScreen() {
  const { user, isAdmin, logout } = useAuth();

  const handleLogout = async () => {
    await logout();

    router.replace("/");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Header
        title="Bhaskar Enclave Society"
        subtitle="A simple mobile app for residents, notices, events, gallery and society updates."
      />

      <View style={styles.hero}>
        <View style={styles.logoCircle}>
          <Ionicons name="business" size={42} color="#fff" />
        </View>

        <Text style={styles.heroTitle}>Welcome to Bhaskar Enclave</Text>

        <Text style={styles.heroText}>
          Stay connected with society notices, upcoming events, members and
          gallery updates.
        </Text>

        {user ? (
          <View style={styles.loggedInBox}>
            <View style={styles.buttonRow}>
              <AppButton
                title="Go to Dashboard"
                onPress={() => router.push("/(tabs)/dashboard")}
              />

              <AppButton
                title="Logout"
                variant="outline"
                onPress={handleLogout}
              />
            </View>
          </View>
        ) : (
          <View style={styles.buttonRow}>
            <AppButton title="Login" onPress={() => router.push("/login")} />

            <AppButton
              title="Signup"
              variant="outline"
              onPress={() => router.push("/signup")}
            />
          </View>
        )}
      </View>

      <View style={styles.grid}>
        <Link href="/about" asChild>
          <Card
            icon="information-circle"
            title="About Us"
            description="Know your society details."
          />
        </Link>

        <Link href="/(tabs)/gallery" asChild>
          <Card
            icon="images"
            title="Gallery"
            description="View public society photos."
          />
        </Link>

        <Link href="/(tabs)/events" asChild>
          <Card
            icon="calendar"
            title="Events"
            description="Check upcoming society events."
          />
        </Link>

        <Link href="/contact" asChild>
          <Card
            icon="call"
            title="Contact Us"
            description="Reach society office and committee."
          />
        </Link>
      </View>

      <Text style={styles.note}>
        Public users can see public gallery and events. Login unlocks private
        gallery, profile, notices and uploads.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 28,
    padding: 24,
    marginTop: 20,
    alignItems: "center",
  },
  logoCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
  },
  heroText: {
    color: "#dff7f3",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 21,
  },
  loggedInBox: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
  },

  buttonRow: {
    width: "100%",
    gap: 12,
    marginTop: 18,
  },
  grid: {
    gap: 14,
    marginTop: 22,
  },
  note: {
    color: colors.muted,
    marginTop: 20,
    lineHeight: 20,
    textAlign: "center",
  },
});
