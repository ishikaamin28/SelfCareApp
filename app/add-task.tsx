import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { theme } from "../constants/theme";

export default function AddTask() {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const CUSTOM_TASKS_KEY = "custom_tasks";
  const TASKS_KEY = "tasks_today";

  const goBack = () => router.back();

  const saveTask = async () => {
    const clean = title.trim();
    if (!clean) {
      alert("Please enter a task name");
      return;
    }

    const newTask = { id: Date.now().toString(), title: clean };

    // 1️⃣ Save permanent custom tasks
    const existingStr = await AsyncStorage.getItem(CUSTOM_TASKS_KEY);
    const existing = existingStr ? JSON.parse(existingStr) : [];
    const updatedCustom = [newTask, ...existing];
    await AsyncStorage.setItem(CUSTOM_TASKS_KEY, JSON.stringify(updatedCustom));

    // 2️⃣ ALSO update today's task list so dashboard shows it immediately
    const todayStr = await AsyncStorage.getItem(TASKS_KEY);
    if (todayStr) {
      const todayTasks = JSON.parse(todayStr);
      const updatedToday = [{ ...newTask, done: false }, ...todayTasks];
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updatedToday));
    }

    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add New Task</Text>

      <Text style={styles.label}>Task name</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g., 5 min meditation 🧘"
        placeholderTextColor="#94A3B8"
        style={styles.input}
      />

      <TouchableOpacity
        style={styles.btn}
        onPress={saveTask}
        activeOpacity={0.85}
      >
        <Text style={styles.btnText}>Save</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={goBack} style={{ marginTop: 14 }}>
        <Text style={styles.link}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    padding: 16,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: theme.text,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "800",
    color: theme.muted,
    marginBottom: 6,
  },
  input: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 12,
    borderRadius: 14,
    color: theme.text,
    fontWeight: "700",
  },
  btn: {
    marginTop: 14,
    backgroundColor: theme.primary,
    padding: 14,
    borderRadius: 14,
  },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "900" },
  link: { textAlign: "center", color: theme.muted, fontWeight: "800" },
});
