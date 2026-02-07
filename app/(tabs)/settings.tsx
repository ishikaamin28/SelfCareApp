import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { theme } from "../../constants/theme";

export default function Settings() {
  const router = useRouter();

  const logout = async () => {
    await AsyncStorage.removeItem("isLoggedIn");
    router.replace("/auth/login");
  };

  const resetAll = async () => {
    await AsyncStorage.clear();
    alert("All data reset");
    router.replace("/auth/login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      {/* Account */}
      <View style={styles.card}>
        <Text style={styles.section}>Account</Text>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemText}>Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={logout}>
          <Text style={[styles.itemText, { color: theme.danger }]}>
            Logout
          </Text>
        </TouchableOpacity>
      </View>

      {/* App */}
      <View style={styles.card}>
        <Text style={styles.section}>App</Text>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemText}>Notification Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemText}>Theme</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={resetAll}>
          <Text style={[styles.itemText, { color: theme.danger }]}>
            Reset All Data
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: theme.text,
    marginBottom: 14,
  },
  card: {
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },
  section: {
    fontSize: 14,
    fontWeight: "800",
    color: theme.muted,
    marginBottom: 10,
  },
  item: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  itemText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.text,
  },
});
