import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { theme } from "../../constants/theme";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert("Please fill all fields");
      return;
    }

    await AsyncStorage.setItem("isLoggedIn", "true");
    router.replace("/(tabs)");
  };

  return (
    <LinearGradient
      colors={["#F8FAFF", "#EEF2FF", "#EDE9FE"]}
      style={styles.bg}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.appName}>SelfCare</Text>
            <Text style={styles.tagline}>Welcome back 💙</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Login</Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
              placeholder="you@example.com"
              placeholderTextColor="#94A3B8"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              placeholder="••••••••"
              placeholderTextColor="#94A3B8"
              style={styles.input}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>

            <Text style={styles.bottomText}>
              New here?{" "}
              <Text
                style={styles.link}
                onPress={() => router.push("/auth/register")}
              >
                Create account
              </Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { flex: 1, justifyContent: "center", padding: 16 },

  header: { alignItems: "center", marginBottom: 16 },
  appName: { fontSize: 34, fontWeight: "900", color: theme.primary },
  tagline: { marginTop: 6, color: theme.muted, fontWeight: "700" },

  card: {
    backgroundColor: theme.card,
    padding: 18,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },

  title: {
    fontSize: 22,
    fontWeight: "900",
    color: theme.text,
    marginBottom: 14,
  },

  label: {
    fontSize: 13,
    color: theme.muted,
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 6,
  },

  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: theme.border,
    padding: 12,
    borderRadius: 12,
    color: theme.text,
    fontWeight: "700",
  },

  button: {
    backgroundColor: theme.primary,
    padding: 14,
    borderRadius: 14,
    marginTop: 16,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },

  bottomText: {
    marginTop: 14,
    textAlign: "center",
    color: theme.muted,
    fontWeight: "700",
  },
  link: { color: theme.primary, fontWeight: "900" },
});
