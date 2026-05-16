import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AppButton } from "../src/components/AppButton";
import { Header } from "../src/components/Header";
import { TextInputField } from "../src/components/TextInputField";
import { useAuth } from "../src/context/AuthContext";
import { colors } from "../src/theme/colors";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter email and password.");
      return;
    }

    try {
      await login(email.trim(), password);
      router.replace("/(tabs)/dashboard");
    } catch (error: any) {
      Alert.alert("Login failed", error?.message || "Unable to login.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Header title="Login" subtitle="Access your society dashboard." />

        <View style={styles.card}>
          <TextInputField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry
          />

          <AppButton title="Login" onPress={handleLogin} />

          <Text style={styles.footerText}>
            New resident?{" "}
            <Link href="/signup" style={styles.link}>
              Create account
            </Link>
          </Text>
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
  footerText: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 4,
  },
  link: {
    color: colors.primary,
    fontWeight: "800",
  },
});
