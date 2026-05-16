import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppButton } from "../src/components/AppButton";
import { Header } from "../src/components/Header";
import { TextInputField } from "../src/components/TextInputField";
import { colors } from "../src/theme/colors";
import { useAuth } from "../src/context/AuthContext";

export default function SignupScreen() {
  const { signup } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    contactNumber: "",
    flatNumber: "",
    occupation: "",
  });

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSignup = async () => {
    if (!form.name || !form.email || !form.password || !form.contactNumber || !form.flatNumber) {
      Alert.alert("Missing details", "Please fill name, email, password, contact number and flat number.");
      return;
    }

    try {
      await signup(form);
      Alert.alert("Account created", "Please login using your email and password.");
      router.replace("/login");
    } catch (error: any) {
      Alert.alert("Signup failed", error?.message || "Unable to create account.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Header title="Signup" subtitle="Register as a Bhaskar Enclave resident." />

        <View style={styles.card}>
          <TextInputField label="Name" value={form.name} onChangeText={(v) => setField("name", v)} />
          <TextInputField label="Email" value={form.email} onChangeText={(v) => setField("email", v)} keyboardType="email-address" autoCapitalize="none" />
          <TextInputField label="Password" value={form.password} onChangeText={(v) => setField("password", v)} secureTextEntry />
          <TextInputField label="Age" value={form.age} onChangeText={(v) => setField("age", v)} keyboardType="number-pad" />
          <TextInputField label="Contact Number" value={form.contactNumber} onChangeText={(v) => setField("contactNumber", v)} keyboardType="phone-pad" />
          <TextInputField label="Flat Number" value={form.flatNumber} onChangeText={(v) => setField("flatNumber", v)} placeholder="A-101" />
          <TextInputField label="Occupation" value={form.occupation} onChangeText={(v) => setField("occupation", v)} />

          <Text style={styles.note}>
            New signup is created as a member. Admin approval logic can be connected with backend later.
          </Text>

          <AppButton title="Create Account" onPress={handleSignup} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    marginTop: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  note: {
    color: colors.muted,
    lineHeight: 20,
  },
});
