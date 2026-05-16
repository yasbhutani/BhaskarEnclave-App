import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../../src/components/AppButton";
import { Header } from "../../src/components/Header";
import { TextInputField } from "../../src/components/TextInputField";
import { useAuth } from "../../src/context/AuthContext";
import { colors } from "../../src/theme/colors";

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    contactNumber: "",
    flatNumber: "",
    age: "",
    occupation: "",
    familyMembers: [],
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        contactNumber: user.contactNumber || "",
        flatNumber: user.flatNumber || "",
        age: user.age ? String(user.age) : "",
        occupation: user.occupation || "",
        familyMembers: user.familyMembers || [],
      });
    }
  }, [user]);

  if (!user && !loggingOut) {
    return <Redirect href="/login" />;
  }

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      router.replace("/");
    } catch {
      Alert.alert("Error", "Failed to logout");
      setLoggingOut(false);
    }
  };

  const setField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const addFamilyMember = () => {
    setForm((prev) => ({
      ...prev,
      familyMembers: [
        ...prev.familyMembers,
        {
          id: Date.now().toString(),
          name: "",
          age: "",
          contactNumber: "",
          relation: "",
        },
      ],
    }));
  };

  const updateFamilyMember = (id, key, value) => {
    setForm((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.map((member) =>
        member.id === id ? { ...member, [key]: value } : member,
      ),
    }));
  };

  const removeFamilyMember = (id) => {
    setForm((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((member) => member.id !== id),
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert("Missing name", "Please enter your name.");
      return;
    }

    if (!form.contactNumber.trim()) {
      Alert.alert("Missing contact", "Please enter your contact number.");
      return;
    }

    try {
      setSaving(true);

      await updateProfile({
        name: form.name.trim(),
        contactNumber: form.contactNumber.trim(),
        flatNumber: form.flatNumber.trim(),
        age: form.age ? Number(form.age) : undefined,
        occupation: form.occupation.trim(),
        familyMembers: form.familyMembers.map((member) => ({
          ...member,
          name: member.name?.trim() || "",
          contactNumber: member.contactNumber?.trim() || "",
          relation: member.relation?.trim() || "",
          age: member.age ? String(member.age) : "",
        })),
      });

      Alert.alert("Success", "Profile updated successfully.");
    } catch (err) {
      Alert.alert(
        "Error",
        err?.response?.data?.error || "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header
        title="Profile"
        subtitle="View and update your resident details."
      />

      <View style={styles.card}>
        <TextInputField
          label="Name"
          value={form.name}
          onChangeText={(value) => setField("name", value)}
        />

        <TextInputField
          label="Email"
          value={form.email}
          editable={false}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInputField
          label="Contact Number"
          value={form.contactNumber}
          onChangeText={(value) => setField("contactNumber", value)}
          keyboardType="phone-pad"
        />

        <TextInputField
          label="Flat Number"
          value={form.flatNumber}
          onChangeText={(value) => setField("flatNumber", value)}
          placeholder="A-101"
        />

        <TextInputField
          label="Age"
          value={form.age}
          onChangeText={(value) => setField("age", value)}
          keyboardType="number-pad"
        />

        <TextInputField
          label="Occupation"
          value={form.occupation}
          onChangeText={(value) => setField("occupation", value)}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Family Members</Text>

        <AppButton title="Add" variant="outline" onPress={addFamilyMember} />
      </View>

      {form.familyMembers.length === 0 ? (
        <Text style={styles.emptyText}>No family members added.</Text>
      ) : (
        form.familyMembers.map((member, index) => (
          <View key={member.id} style={styles.card}>
            <Text style={styles.familyTitle}>Family Member {index + 1}</Text>

            <TextInputField
              label="Name"
              value={member.name || ""}
              onChangeText={(value) =>
                updateFamilyMember(member.id, "name", value)
              }
            />

            <TextInputField
              label="Age"
              value={member.age ? String(member.age) : ""}
              onChangeText={(value) =>
                updateFamilyMember(member.id, "age", value)
              }
              keyboardType="number-pad"
            />

            <TextInputField
              label="Contact Number"
              value={member.contactNumber || ""}
              onChangeText={(value) =>
                updateFamilyMember(member.id, "contactNumber", value)
              }
              keyboardType="phone-pad"
            />

            <TextInputField
              label="Relation"
              value={member.relation || ""}
              onChangeText={(value) =>
                updateFamilyMember(member.id, "relation", value)
              }
              placeholder="Father, Mother, Brother..."
            />

            <AppButton
              title="Remove Family Member"
              variant="danger"
              onPress={() => removeFamilyMember(member.id)}
            />
          </View>
        ))
      )}

      <View style={styles.footer}>
        <AppButton title="Save Profile" onPress={handleSave} loading={saving} />

        <AppButton
          title="Change Password"
          variant="outline"
          onPress={() => router.push("/change-password")}
        />

        <AppButton title="Logout" variant="outline" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginTop: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  familyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  emptyText: {
    color: colors.muted,
    marginTop: 10,
  },
  footer: {
    gap: 12,
    marginTop: 20,
  },
});
