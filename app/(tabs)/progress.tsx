import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { theme } from "../../constants/theme";

type DayStat = {
  date: string;
  completed: number;
  total: number;
};

export default function Progress() {
  const [history, setHistory] = React.useState<DayStat[]>([]);
  const [average, setAverage] = React.useState(0);
  const [streak, setStreak] = React.useState(0);

  useFocusEffect(
    React.useCallback(() => {
      loadData(); // refresh every time you open this tab
    }, []),
  );

  const loadData = async () => {
    const keys = await AsyncStorage.getAllKeys();
    const historyKeys = keys.filter((k) => k.startsWith("history_"));

    const items: DayStat[] = [];
    let sum = 0;

    for (const key of historyKeys) {
      const value = await AsyncStorage.getItem(key);
      if (value) {
        const d = JSON.parse(value);
        items.push(d);
        if (d.total > 0) {
          sum += Math.round((d.completed / d.total) * 100);
        }
      }
    }

    items.sort((a, b) => (a.date < b.date ? 1 : -1));
    setHistory(items.slice(0, 7));
    setAverage(items.length ? Math.round(sum / items.length) : 0);

    // calculate streak (full completion days)
    let s = 0;
    for (const day of items) {
      if (day.total > 0 && day.completed === day.total) s++;
      else break;
    }
    setStreak(s);
  };

  const getInsight = () => {
    if (average >= 80) return "🔥 Amazing consistency! Keep it up";
    if (average >= 50) return "💪 Good effort! You’re on the right track";
    if (average > 0) return "🌱 Small steps matter. Try again tomorrow";
    return "📝 Start completing tasks to see your progress";
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      {streak > 0 && (
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>🔥 {streak}-Day Streak</Text>
        </View>
      )}

      {/* keep your insight card / score card / grid below */}
      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>Weekly Self-Care Score</Text>
        <Text style={styles.scoreValue}>{average}%</Text>
        <Text style={styles.scoreSub}>Consistency matters 💙</Text>
      </View>

      <Text style={styles.sectionTitle}>Last 7 Days</Text>

      <View style={styles.grid}>
        {history.length === 0 && (
          <Text style={styles.empty}>No progress yet</Text>
        )}

        {history.map((day) => {
          const percent =
            day.total === 0 ? 0 : Math.round((day.completed / day.total) * 100);

          return (
            <View key={day.date} style={styles.dayCard}>
              <Text style={styles.dayDate}>{day.date.slice(5)}</Text>
              <Text
                style={[
                  styles.dayPercent,
                  percent >= 80
                    ? styles.good
                    : percent >= 50
                      ? styles.mid
                      : styles.low,
                ]}
              >
                {percent}%
              </Text>
              <Text style={styles.daySub}>
                {day.completed}/{day.total} tasks
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    padding: 16,
  },

  streakBadge: {
    backgroundColor: "#FEF3C7",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignSelf: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },

  streakText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#92400E",
  },

  insightCard: {
    backgroundColor: "#EEF2FF",
    padding: 16,
    borderRadius: theme.radius,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },

  insightText: {
    fontSize: 16,
    fontWeight: "800",
    color: theme.text,
    textAlign: "center",
  },

  scoreCard: {
    backgroundColor: theme.card,
    padding: 24,
    borderRadius: theme.radius,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },

  scoreLabel: {
    color: theme.muted,
    fontWeight: "800",
    fontSize: 14,
  },

  scoreValue: {
    marginTop: 6,
    fontSize: 42,
    fontWeight: "900",
    color: theme.primary,
  },

  scoreSub: {
    marginTop: 4,
    color: theme.muted,
    fontWeight: "700",
  },

  sectionTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "900",
    color: theme.text,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
  },

  dayCard: {
    width: "47%",
    backgroundColor: theme.card,
    padding: 14,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },

  dayDate: {
    color: theme.muted,
    fontWeight: "800",
  },

  dayPercent: {
    marginTop: 8,
    fontSize: 26,
    fontWeight: "900",
  },

  daySub: {
    marginTop: 4,
    color: theme.muted,
    fontWeight: "700",
    fontSize: 12,
  },

  good: { color: "#16A34A" },
  mid: { color: "#F59E0B" },
  low: { color: "#EF4444" },

  empty: {
    color: theme.muted,
    fontWeight: "800",
    marginTop: 10,
  },
});
