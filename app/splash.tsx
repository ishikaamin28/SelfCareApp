import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Animated, Image, StyleSheet, Text } from "react-native";

export default function Splash() {
  const router = useRouter();

  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();
  }, []);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/auth/login");
    }, 5000); // 5 seconds splash

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={["#F8FAFF", "#EEF2FF", "#EDE9FE"]}
      style={styles.container}
    >
      <Animated.View style={{ opacity: fadeAnim, alignItems: "center" }}>
        <Image
          source={require("../assets/splash.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>SelfCare</Text>
        <Text style={styles.subtitle}>Daily Self-Care Checklist</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#4F46E5",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#64748B",
    fontWeight: "700",
  },
});
