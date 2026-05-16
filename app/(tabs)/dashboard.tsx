import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../src/components/AppButton";
import { Header } from "../../src/components/Header";
import { useAuth } from "../../src/context/AuthContext";
import { colors } from "../../src/theme/colors";

export default function DashboardScreen() {
  const { user, isAdmin } = useAuth();
  if (!user) {
    return <Redirect href="/" />;
  }

  const cards = isAdmin
    ? [
        {
          title: "Create Members",
          desc: "Add new resident/member accounts.",
          icon: "person-add",
          route: "/(tabs)/members",
        },
        {
          title: "Send Notices",
          desc: "Create society notices for members.",
          icon: "notifications",
          route: "/(tabs)/notices",
        },
        {
          title: "Manage Events",
          desc: "Create or delete society events.",
          icon: "calendar",
          route: "/(tabs)/events",
        },
        {
          title: "Manage Media",
          desc: "Upload public or private gallery media.",
          icon: "images",
          route: "/(tabs)/gallery",
        },
      ]
    : [
        {
          title: "View Notices",
          desc: "Read latest society notices.",
          icon: "notifications",
          route: "/(tabs)/notices",
        },
        {
          title: "View Events",
          desc: "Check upcoming events.",
          icon: "calendar",
          route: "/(tabs)/events",
        },
        {
          title: "Upload Media",
          desc: "Share society photos in gallery.",
          icon: "cloud-upload",
          route: "/(tabs)/gallery",
        },
        {
          title: "My Profile",
          desc: "Update your resident and family details.",
          icon: "person",
          route: "/(tabs)/profile",
        },
      ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header
        title={`Hello, ${user?.name || "Resident"}`}
        subtitle={isAdmin ? "Admin Dashboard" : "Member Dashboard"}
      />

      <View style={styles.roleCard}>
        <Ionicons
          name={isAdmin ? "shield-checkmark" : "person-circle"}
          size={34}
          color={colors.primary}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.roleTitle}>
            {isAdmin ? "Administrator Access" : "Member Access"}
          </Text>
          <Text style={styles.roleText}>
            {isAdmin
              ? "You can manage members, notices, events, gallery and your profile."
              : "You can view notices/events, upload media and manage your profile."}
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        {cards.map((card) => (
          <View key={card.title} style={styles.card}>
            <Ionicons
              name={card.icon as any}
              size={26}
              color={colors.primary}
            />
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardText}>{card.desc}</Text>
            <AppButton
              title="Open"
              variant="outline"
              onPress={() => router.push(card.route as any)}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  roleCard: {
    marginTop: 18,
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    flexDirection: "row",
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleTitle: { color: colors.text, fontSize: 17, fontWeight: "800" },
  roleText: { color: colors.muted, lineHeight: 20, marginTop: 4 },
  grid: { gap: 14, marginTop: 18 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { color: colors.text, fontSize: 18, fontWeight: "800" },
  cardText: { color: colors.muted, lineHeight: 20 },
});
