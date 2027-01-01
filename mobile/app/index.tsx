import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  apiGet,
  restoreSession,
  signInWithGitHub,
  signOut,
  type MobileSession,
} from "../src/auth";

type Counts = { runs: number | null; approvals: number | null; memories: number | null; integrations: number | null };
const emptyCounts: Counts = { runs: null, approvals: null, memories: null, integrations: null };

function ActionButton({ title, onPress, secondary = false, disabled = false }: {
  title: string; onPress: () => void; secondary?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondaryButton,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

const ORBIT_PARTICLES: { left: string; top: string; gold?: boolean }[] = [
  { left: "14%", top: "34%", gold: true }, { left: "25%", top: "14%" },
  { left: "74%", top: "16%", gold: true }, { left: "88%", top: "42%" },
  { left: "78%", top: "78%", gold: true }, { left: "20%", top: "76%" },
  { left: "48%", top: "7%", gold: true }, { left: "52%", top: "91%" },
  { left: "5%", top: "57%", gold: true }, { left: "94%", top: "62%" },
  { left: "36%", top: "88%" }, { left: "65%", top: "5%", gold: true },
];

function CosmicOrb() {
  const spinValue = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const spin = Animated.loop(Animated.timing(spinValue, {
      toValue: 1, duration: 28000, useNativeDriver: true,
    }));
    spin.start();
    return () => spin.stop();
  }, [spinValue]);
  const spin = spinValue.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <View style={styles.orbStage} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.orbGlow} />
      <Animated.View style={[styles.orbOrbit, styles.orbOrbitGold, { transform: [{ rotate: spin }, { rotateX: "68deg" }] }]} />
      <Animated.View style={[styles.orbOrbit, styles.orbOrbitBlue, { transform: [{ rotate: spin }, { rotateY: "62deg" }] }]} />
      <View style={styles.orbSphere}>
        <View style={styles.orbHighlight} />
        <View style={styles.orbCore} />
      </View>
      {ORBIT_PARTICLES.map((particle, index) => (
        <View key={index} style={[styles.orbParticle, particle.gold ? styles.orbParticleGold : styles.orbParticleBlue, { left: particle.left, top: particle.top }]} />
      ))}
      <Text style={styles.orbCaption}>NEURAL CORE · ONLINE</Text>
    </View>
  );
}

export default function HomeScreen() {
  const [session, setSession] = useState<MobileSession | null>(null);
  const [counts, setCounts] = useState<Counts>(emptyCounts);
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError("");
    try {
    const [runs, approvals, memory, integrations] = await Promise.allSettled([
      apiGet<{ items?: unknown[] }>("/agent/runs"),
      apiGet<{ items?: unknown[] }>("/agent/approvals"),
      apiGet<{ memories?: unknown[] }>("/memory/api"),
      apiGet<{ items?: unknown[] }>("/integrations/api"),
    ]);
    setCounts({
      runs: runs.status === "fulfilled" ? runs.value.items?.length ?? 0 : null,
      approvals: approvals.status === "fulfilled" ? approvals.value.items?.length ?? 0 : null,
      memories: memory.status === "fulfilled" ? memory.value.memories?.length ?? 0 : null,
      integrations: integrations.status === "fulfilled" ? integrations.value.items?.length ?? 0 : null,
    });
    const failed = [runs, approvals, memory, integrations].filter((x) => x.status === "rejected");
    if (failed.length) setError("بعض البيانات غير متاحة حاليًا. الأرقام المعروضة بعلامة — لم يتم تحميلها.");
    setLastUpdated(new Date());
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then(async (value) => {
        if (!active) return;
        setSession(value);
        if (value) await refresh();
      })
      .catch(() => active && setError("تعذر استعادة جلسة التطبيق."))
      .finally(() => active && setBusy(false));
    return () => { active = false; };
  }, [refresh]);

  const login = async () => {
    setBusy(true);
    setError("");
    try {
      const value = await signInWithGitHub();
      setSession(value);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تسجيل الدخول.");
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setBusy(true);
    try {
      await signOut();
      setSession(null);
      setCounts(emptyCounts);
    } catch {
      setError("تعذر إلغاء الجلسة على الخادم. الجلسة ما زالت محفوظة؛ حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={session ? <RefreshControl refreshing={refreshing} onRefresh={() => { void refresh(); }} tintColor="#e8b86e" colors={["#e8b86e"]} /> : undefined}
      >
        <View style={styles.header}>
          <View style={styles.mark}><Text style={styles.markText}>Z</Text></View>
          <View>
            <Text style={styles.brand}>ZMILI</Text>
            <Text style={styles.tagline}>مساعدك الذكي · مساحة عملك</Text>
          </View>
        </View>

        <CosmicOrb />

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>{session ? "مساحة العمل الخاصة بي" : "مساعدك الذكي الشخصي"}</Text>
          <Text style={styles.title}>{session ? "أهلاً بيك في زميلي" : "عقلك التنفيذي في جيبك"}</Text>
          <Text style={styles.copy}>
            {session
              ? "جلسة آمنة متصلة بمساحة العمل. بياناتك تفضل مرتبطة بحسابك."
              : "ادخل بحساب GitHub لربط التطبيق بمساحة Zmili الحالية."}
          </Text>
          {busy ? <ActivityIndicator color="#e8b86e" style={styles.spinner} /> : null}
          {!session && !busy ? <ActionButton title="متابعة باستخدام GitHub" onPress={login} disabled={busy} /> : null}
          {session ? (
            <>
              <Text style={styles.identity}>{session.user.name}</Text>
              <Text style={styles.expiry}>الجلسة تنتهي: {new Date(session.expires_at).toLocaleString()}</Text>
              <ActionButton title={refreshing ? "جاري التحديث…" : "تحديث لوحة التحكم"} onPress={() => { void refresh(); }} secondary disabled={refreshing || busy} />
              <ActionButton title="تسجيل الخروج وإلغاء الجلسة" onPress={logout} secondary disabled={busy} />
            </>
          ) : null}
        </View>

        {session ? (
          <View style={styles.dashboard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>نظرة عامة</Text>
              <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>متصل</Text></View>
            </View>
            <Text style={styles.updatedAt}>{lastUpdated ? `آخر تحديث: ${lastUpdated.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}` : "في انتظار تحميل البيانات"}</Text>
          <View style={styles.grid}>
            {([
              ["تشغيلات الوكلاء", counts.runs],
              ["الموافقات", counts.approvals],
              ["الذاكرة", counts.memories],
              ["التكاملات", counts.integrations],
            ] as const).map(([label, value]) => (
              <View key={label} style={styles.metric}>
                <Text style={styles.metricValue}>{value === null ? "—" : value}</Text>
                <Text style={styles.metricLabel}>{label}</Text>
              </View>
            ))}
          </View>
          </View>
        ) : null}

        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <Text style={styles.footer}>جلسات الموبايل مستقلة وقابلة للإلغاء · لا يتم حفظ GitHub access token على الجهاز.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050812" },
  container: { flexGrow: 1, padding: 22, paddingTop: 34, gap: 22 },
  header: { flexDirection: "row", alignItems: "center", gap: 13 },
  mark: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#14243a", borderWidth: 1, borderColor: "#bd985d", alignItems: "center", justifyContent: "center" },
  markText: { color: "#f2c77e", fontSize: 26, fontWeight: "900" },
  brand: { color: "#f4f5f7", fontSize: 20, fontWeight: "900", letterSpacing: 4 },
  tagline: { color: "#7f9bb8", fontSize: 9, letterSpacing: 1.2, marginTop: 3 },
  dashboard: { gap: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { color: "#f6f4ef", fontSize: 18, fontWeight: "800", textAlign: "right" },
  livePill: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: "#102a27", borderWidth: 1, borderColor: "#24564d" },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#52c7a5" },
  liveText: { color: "#8fe0c6", fontSize: 11, fontWeight: "700" },
  updatedAt: { color: "#7f91a7", fontSize: 11, textAlign: "right" },
  orbStage: { height: 226, width: "100%", alignItems: "center", justifyContent: "center", position: "relative", marginTop: -8, marginBottom: -10 },
  orbGlow: { position: "absolute", width: 184, height: 184, borderRadius: 100, backgroundColor: "rgba(36,116,166,0.12)", shadowColor: "#62c7ff", shadowOpacity: 0.5, shadowRadius: 34, elevation: 8 },
  orbSphere: { width: 144, height: 144, borderRadius: 90, borderWidth: 1, borderColor: "rgba(232,189,114,0.5)", alignItems: "center", justifyContent: "center", backgroundColor: "#0b1b2b", shadowColor: "#58c9ff", shadowOpacity: 0.35, shadowRadius: 24, elevation: 10, overflow: "hidden" },
  orbHighlight: { position: "absolute", width: 96, height: 96, borderRadius: 60, top: 8, left: 12, backgroundColor: "rgba(88,201,255,0.12)" },
  orbCore: { width: 82, height: 82, borderRadius: 48, borderWidth: 1, borderColor: "rgba(232,189,114,0.35)", backgroundColor: "#10243a", shadowColor: "#e8bd72", shadowOpacity: 0.3, shadowRadius: 20, elevation: 8 },
  orbOrbit: { position: "absolute", borderWidth: 1, borderRadius: 999, backgroundColor: "transparent" },
  orbOrbitGold: { width: 218, height: 90, borderColor: "rgba(232,189,114,0.68)" },
  orbOrbitBlue: { width: 186, height: 124, borderColor: "rgba(88,201,255,0.46)" },
  orbParticle: { position: "absolute", width: 4, height: 4, borderRadius: 3 },
  orbParticleGold: { backgroundColor: "#e8bd72", shadowColor: "#e8bd72", shadowOpacity: 0.8, shadowRadius: 8 },
  orbParticleBlue: { backgroundColor: "#66b9ff", shadowColor: "#66b9ff", shadowOpacity: 0.8, shadowRadius: 8 },
  orbCaption: { position: "absolute", bottom: 2, color: "#91a9c1", fontSize: 8, letterSpacing: 2.6, fontWeight: "800" },
  hero: { marginTop: 12, padding: 22, borderRadius: 24, backgroundColor: "#0b1422", borderWidth: 1, borderColor: "#354a62", gap: 14, shadowColor: "#000", shadowOpacity: 0.28, shadowRadius: 22, elevation: 6 },
  eyebrow: { color: "#e8b86e", fontSize: 10, letterSpacing: 2, fontWeight: "800" },
  title: { color: "#f6f4ef", fontSize: 30, fontWeight: "800", textAlign: "right", lineHeight: 42 },
  copy: { color: "#aab7c7", fontSize: 15, lineHeight: 25, textAlign: "right" },
  spinner: { marginVertical: 14 },
  button: { backgroundColor: "#d7a85d", paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14, alignItems: "center", marginTop: 5 },
  secondaryButton: { backgroundColor: "#111f31", borderWidth: 1, borderColor: "#35475e" },
  buttonText: { color: "#111722", fontWeight: "800", fontSize: 15 },
  secondaryText: { color: "#e9edf2" },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.5 },
  identity: { color: "#f2c77e", fontWeight: "800", textAlign: "right", marginTop: 4 },
  expiry: { color: "#8498ad", fontSize: 11, textAlign: "right" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metric: { flexGrow: 1, flexBasis: "45%", minHeight: 104, borderRadius: 18, padding: 16, backgroundColor: "#0b1422", borderWidth: 1, borderColor: "#24354b", justifyContent: "center", alignItems: "center", gap: 6 },
  metricValue: { color: "#e8b86e", fontSize: 29, fontWeight: "900" },
  metricLabel: { color: "#aab7c7", fontSize: 13 },
  error: { color: "#ff9a8e", textAlign: "right", lineHeight: 22 },
  footer: { color: "#65788f", fontSize: 11, lineHeight: 18, textAlign: "center", marginTop: "auto", paddingVertical: 16 },
});
