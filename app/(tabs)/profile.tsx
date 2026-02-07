import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { theme } from "../../constants/theme";

export default function Profile() {
  const [user, setUser] = React.useState<{ name?: string; email?: string }>({});
  const [name, setName] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        setName(parsed.name || "");
      }
    })();
  }, []);

  const saveName = async () => {
    setSaving(true);
    const updated = { ...user, name: name.trim() || user.name || "User" };
    await AsyncStorage.setItem("user", JSON.stringify(updated));
    setUser(updated);
    setSaving(false);
    alert("Profile updated ✅");
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <LinearGradient
        colors={["#F8FAFF", "#EEF2FF", "#EDE9FE"]}
        style={styles.header}
      >
        <View style={styles.avatarWrap}>
          <Image
            source={require("../../assets/splash.png")}
            style={styles.avatar}
          />
        </View>

        <Text style={styles.nameText}>{user.name || "Your Name"}</Text>
      </LinearGradient>

      {/* Edit Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Edit Profile</Text>

        <Text style={styles.label}>Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor="#94A3B8"
          style={styles.input}
        />

        <TouchableOpacity
          style={[styles.button, saving && { opacity: 0.6 }]}
          onPress={saveName}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Info Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>App Info</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoKey}>App</Text>
          <Text style={styles.infoVal}>SelfCare</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoKey}>Storage</Text>
          <Text style={styles.infoVal}>Local </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg, padding: 16 },

  header: {
    borderRadius: theme.radius,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },

  avatarWrap: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },

  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
  },

  nameText: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: "900",
    color: theme.text,
  },

  emailText: {
    marginTop: 4,
    color: theme.muted,
    fontWeight: "700",
  },

  card: {
    backgroundColor: theme.card,
    padding: 16,
    borderRadius: theme.radius,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: theme.text,
    marginBottom: 10,
  },

  label: {
    fontSize: 13,
    fontWeight: "800",
    color: theme.muted,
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
    marginTop: 14,
    backgroundColor: theme.primary,
    padding: 14,
    borderRadius: 14,
  },

  buttonText: { color: "#fff", textAlign: "center", fontWeight: "900" },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },

  infoKey: { color: theme.muted, fontWeight: "800" },
  infoVal: { color: theme.text, fontWeight: "900" },
});
