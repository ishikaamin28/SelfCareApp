import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { theme } from "../../constants/theme";

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Task = { id: string; title: string; done: boolean };

const DEFAULT_TASKS: Task[] = [
  { id: "1", title: "Drink 2 bottles of water 💧", done: false },
  { id: "2", title: "10 minutes walk 🚶", done: false },
  { id: "3", title: "Stretch for 5 minutes 🧘", done: false },
  { id: "4", title: "Write 3 lines journal ✍️", done: false },
  { id: "5", title: "No phone 30 min before sleep 📵", done: false },
  { id: "6", title: "Sleep on time 😴", done: false },
];

const TASKS_KEY = "tasks_today";
const DATE_KEY = "tasks_date";
const AFFIRM_KEY = "affirmation_cached";
const router = useRouter();
const CUSTOM_TASKS_KEY = "custom_tasks";

function todayKey() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

async function mergeTasksForToday() {
  const customStr = await AsyncStorage.getItem(CUSTOM_TASKS_KEY);
  const custom: { id: string; title: string }[] = customStr
    ? JSON.parse(customStr)
    : [];

  const customToday = custom.map((t) => ({ ...t, done: false }));
  return [...customToday, ...DEFAULT_TASKS];
}

export default function Dashboard() {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [affirmation, setAffirmation] = React.useState<string>("");
  const [affLoading, setAffLoading] = React.useState(false);
  const [affError, setAffError] = React.useState("");

  const completed = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  const loadTodayTasks = async () => {
    const savedTasks = await AsyncStorage.getItem(TASKS_KEY);
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  };

  const mergeTasksForToday = async () => {
    const customStr = await AsyncStorage.getItem(CUSTOM_TASKS_KEY);
    const custom: { id: string; title: string }[] = customStr
      ? JSON.parse(customStr)
      : [];

    // Convert custom tasks to today's Task type (done=false by default)
    const customToday = custom.map((t) => ({ ...t, done: false }));

    // Put custom tasks first (optional)
    return [...customToday, ...DEFAULT_TASKS];
  };

  const loadAffirmation = async () => {
    setAffLoading(true);
    setAffError("");

    try {
      // CORS-friendly API (works on Expo Web)
      const res = await axios.get("https://dummyjson.com/quotes/random", {
        params: { t: Date.now() }, // avoid caching
      });

      // Example response: { id, quote, author }
      const text = res.data?.quote ?? "You are doing great 💙";
      setAffirmation(text);
      await AsyncStorage.setItem(AFFIRM_KEY, text);
    } catch (e) {
      setAffError("Affirmation not loading (API blocked).");
      const cached = await AsyncStorage.getItem(AFFIRM_KEY);
      if (cached) setAffirmation(cached);
    } finally {
      setAffLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadTodayTasks();
    }, []),
  );

  // Load tasks + daily reset + load affirmation
  React.useEffect(() => {
    (async () => {
      try {
        const savedDate = await AsyncStorage.getItem(DATE_KEY);
        const today = todayKey();

        if (savedDate !== today) {
          await AsyncStorage.setItem(DATE_KEY, today);
          await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(DEFAULT_TASKS));
          setTasks(DEFAULT_TASKS);
        } else {
          const savedTasks = await AsyncStorage.getItem(TASKS_KEY);
          if (savedTasks) setTasks(JSON.parse(savedTasks));
          else {
            const merged = await mergeTasksForToday();
            await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(merged));
            setTasks(merged);
          }
        }

        // Load cached first (fast), then fetch fresh
        const cached = await AsyncStorage.getItem(AFFIRM_KEY);
        if (cached) setAffirmation(cached);
        loadAffirmation();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const saveHistory = async (completed: number, total: number) => {
    const key = `history_${todayKey()}`;
    await AsyncStorage.setItem(
      key,
      JSON.stringify({
        date: todayKey(),
        completed,
        total,
      }),
    );
  };

  const toggleTask = async (id: string) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, done: !t.done } : t,
    );

    setTasks(updated);
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));

    const done = updated.filter((t) => t.done).length;
    saveHistory(done, updated.length);
  };

  const deleteTask = async (id: string) => {
    // remove from today's list
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));

    // also remove from custom tasks if present
    const customStr = await AsyncStorage.getItem("custom_tasks");
    if (customStr) {
      const custom = JSON.parse(customStr);
      const filtered = custom.filter((t: any) => t.id !== id);
      await AsyncStorage.setItem("custom_tasks", JSON.stringify(filtered));
    }
  };

  const resetToday = async () => {
    const merged = await mergeTasksForToday();
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(merged));
    setTasks(merged);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <LinearGradient
        colors={["#4F46E5", "#7C3AED"]}
        style={styles.headerGradient}
      >
        <View style={styles.headerRow}>
          <Image
            source={require("../../assets/splash.png")}
            style={styles.logo}
          />

          <View>
            <Text style={styles.headerTitle}>Daily Self-Care 💙</Text>
            <Text style={styles.headerSub}>Today • {todayKey()}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.pillDark}>
            <Text style={styles.pillDarkText}>Tasks: {total}</Text>
          </View>
          <View style={styles.pillDark}>
            <Text style={styles.pillDarkText}>Done: {completed}</Text>
          </View>
          <View style={styles.pillDark}>
            <Text style={styles.pillDarkText}>Left: {total - completed}</Text>
          </View>
        </View>
      </LinearGradient>
      <Text style={styles.greeting}>Hi 👋 Take care of yourself today</Text>

      {/* Progress Card */}

      {/* Affirmation Card */}

      <View style={styles.topRow}>
        {/* LEFT: Progress */}
        <View style={[styles.card, styles.halfCard]}>
          <Text style={styles.big}>{percent}%</Text>
          <Text style={styles.small}>
            Completed {completed} / {total}
          </Text>

          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${percent}%` }]} />
          </View>
        </View>

        {/* RIGHT: Affirmation */}
        <View style={[styles.card, styles.halfCard]}>
          <Text style={styles.sectionTitleSmall}>Self-Love Reminder</Text>

          {affLoading ? (
            <Text style={styles.small}>Loading...</Text>
          ) : affError ? (
            <Text style={styles.errorText}>{affError}</Text>
          ) : (
            <Text style={styles.affirmText} numberOfLines={4}>
              “{affirmation}”
            </Text>
          )}

          <TouchableOpacity style={styles.refreshBtn} onPress={loadAffirmation}>
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => router.push("/add-task")}
      >
        <Text style={styles.addBtnText}>＋ Add New Task</Text>
      </TouchableOpacity>

      {/* Checklist */}
      <Text style={styles.sectionTitle}>
        Today’s Checklist (Press n hold to Delete)
      </Text>

      {tasks.map((task) => (
        <TouchableOpacity
          key={task.id}
          style={[styles.taskRow, task.done && styles.taskRowDone]}
          onPress={() => toggleTask(task.id)}
          onLongPress={() => deleteTask(task.id)}
          activeOpacity={0.8}
        >
          <Text style={[styles.taskText, task.done && styles.taskTextDone]}>
            {task.done ? "✅ " : "⬜ "} {task.title}
          </Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.resetBtn} onPress={resetToday}>
        <Text style={styles.resetText}>Reset Today</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg, padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  addBtn: {
    marginTop: 18,
    marginBottom: 6,
    backgroundColor: theme.primary,
    paddingVertical: 12,
    borderRadius: 14,
  },

  addBtnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  logo: {
    width: 40,
    height: 40,
    borderRadius: 20, // makes it round
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },

  greeting: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: "800",
    color: theme.text,
  },

  headerGradient: {
    padding: 18,
    borderRadius: theme.radius,
    marginTop: 10,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#fff",
  },

  headerSub: {
    marginTop: 4,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "700",
  },

  pillDark: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },

  pillDarkText: {
    color: "#fff",
    fontWeight: "900",
  },

  topRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
    flexWrap: "wrap", // important for mobile
  },

  halfCard: {
    flex: 1,
    minWidth: 280, // stacks on small screens
  },

  sectionTitleSmall: {
    fontSize: 16,
    fontWeight: "800",
    color: theme.text,
    marginBottom: 6,
  },

  headerCard: {
    backgroundColor: theme.card,
    padding: 16,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
    marginTop: 10,
  },

  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
    flexWrap: "wrap",
  },

  pill: {
    backgroundColor: "#EEF2FF",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },

  pillText: {
    color: theme.text,
    fontWeight: "800",
  },

  heading: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 10,
    color: theme.text,
  },
  subheading: { marginTop: 4, color: theme.muted },

  card: {
    backgroundColor: theme.card,
    padding: 16,
    borderRadius: theme.radius,
    marginTop: 14,

    // border (soft)
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",

    // shadow (works on mobile; on web it’s subtle but still ok)
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },

  big: { fontSize: 34, fontWeight: "900", color: theme.text },
  small: { marginTop: 4, color: theme.muted },

  progressBar: {
    height: 10,
    backgroundColor: theme.border,
    borderRadius: 999,
    marginTop: 12,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: theme.primary },

  sectionTitle: {
    marginTop: 18,
    fontSize: 18,
    fontWeight: "800",
    color: theme.text,
  },

  affirmText: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    color: theme.text,
  },
  errorText: {
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
    color: theme.danger,
  },

  refreshBtn: {
    marginTop: 12,
    backgroundColor: theme.primary,
    paddingVertical: 10,
    borderRadius: 12,
  },
  refreshText: { color: "#fff", textAlign: "center", fontWeight: "900" },

  taskRow: {
    backgroundColor: theme.card,
    padding: 14,
    borderRadius: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  taskRowDone: {
    borderColor: "#BBF7D0",
    backgroundColor: "#F0FDF4",
  },

  taskText: { fontSize: 15, fontWeight: "600", color: theme.text },
  taskTextDone: {
    textDecorationLine: "line-through",
    color: theme.success,
  },

  resetBtn: {
    marginTop: 18,
    backgroundColor: theme.text,
    padding: 14,
    borderRadius: 14,
  },
  resetText: { color: "#fff", textAlign: "center", fontWeight: "800" },
});
