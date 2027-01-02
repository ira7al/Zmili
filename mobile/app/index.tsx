import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { useFonts } from "@expo-google-fonts/alexandria/useFonts";
import {
  Alexandria_400Regular,
  Alexandria_500Medium,
  Alexandria_600SemiBold,
  Alexandria_700Bold,
  Alexandria_800ExtraBold,
  Alexandria_900Black,
} from "@expo-google-fonts/alexandria";
import {
  apiGet,
  restoreSession,
  signInWithGitHub,
  signOut,
  type MobileSession,
} from "../src/auth";

type Counts = { runs: number | null; approvals: number | null; memories: number | null; integrations: number | null };
type Theme = "dark" | "light";
type Language = "ar" | "en";
const emptyCounts: Counts = { runs: null, approvals: null, memories: null, integrations: null };

const PALETTES = {
  dark: {
    bg: "#171043",
    surface: "#21185e",
    raised: "#29216f",
    soft: "#332a7d",
    text: "#f6f3ff",
    muted: "#c4bdec",
    line: "#51458c",
    coral: "#ff7a8a",
    mint: "#6ff2c8",
    mintText: "#6ff2c8",
    lilac: "#a99bff",
    error: "#ff9b9b",
    buttonText: "#25113f",
    glow: "rgba(169,155,255,0.16)",
    highlight: "rgba(111,242,200,0.12)",
    shadow: "#080423",
  },
  light: {
    bg: "#f3efff",
    surface: "#fffaff",
    raised: "#ffffff",
    soft: "#e9e2ff",
    text: "#21194d",
    muted: "#6c6491",
    line: "#d4caee",
    coral: "#ff7a8a",
    mint: "#6ff2c8",
    mintText: "#28734f",
    lilac: "#a99bff",
    error: "#a43e32",
    buttonText: "#25113f",
    glow: "rgba(169,155,255,0.20)",
    highlight: "rgba(111,242,200,0.16)",
    shadow: "#31206c",
  },
} as const;

type Palette = (typeof PALETTES)[Theme];
type AppStyles = ReturnType<typeof createStyles>;

function BrandText({ style, ...props }: TextProps) {
  const weight = StyleSheet.flatten(style as StyleProp<TextStyle>)?.fontWeight;
  const fontFamily =
    weight === "900" ? "Alexandria_900Black" :
    weight === "800" ? "Alexandria_800ExtraBold" :
    weight === "700" || weight === "bold" ? "Alexandria_700Bold" :
    weight === "600" ? "Alexandria_600SemiBold" :
    weight === "500" ? "Alexandria_500Medium" :
    "Alexandria_400Regular";
  return <Text {...props} style={[{ fontFamily }, style]} />;
}

function ActionButton({ title, onPress, styles, secondary = false, disabled = false }: {
  title: string;
  onPress: () => void;
  styles: AppStyles;
  secondary?: boolean;
  disabled?: boolean;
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
      <BrandText style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</BrandText>
    </Pressable>
  );
}

const ORBIT_PARTICLES: { left: string; top: string; coral?: boolean }[] = [
  { left: "14%", top: "34%", coral: true }, { left: "25%", top: "14%" },
  { left: "74%", top: "16%", coral: true }, { left: "88%", top: "42%" },
  { left: "78%", top: "78%", coral: true }, { left: "20%", top: "76%" },
  { left: "48%", top: "7%", coral: true }, { left: "52%", top: "91%" },
  { left: "5%", top: "57%", coral: true }, { left: "94%", top: "62%" },
  { left: "36%", top: "88%" }, { left: "65%", top: "5%", coral: true },
];

function CosmicOrb({ styles, language, reduceMotion }: {
  styles: AppStyles;
  language: Language;
  reduceMotion: boolean;
}) {
  const spinValue = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) {
      spinValue.setValue(0);
      return;
    }
    const spin = Animated.loop(Animated.timing(spinValue, {
      toValue: 1, duration: 28000, useNativeDriver: true,
    }));
    spin.start();
    return () => spin.stop();
  }, [spinValue, reduceMotion]);
  const spin = spinValue.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <View style={styles.orbStage} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.orbGlow} />
      <Animated.View style={[styles.orbOrbit, styles.orbOrbitCoral, { transform: [{ rotate: spin }, { rotateX: "68deg" }] }]} />
      <Animated.View style={[styles.orbOrbit, styles.orbOrbitMint, { transform: [{ rotate: spin }, { rotateY: "62deg" }] }]} />
      <View style={styles.orbSphere}>
        <View style={styles.orbHighlight} />
        <View style={styles.orbCore} />
      </View>
      {ORBIT_PARTICLES.map((particle, index) => (
        <View key={index} style={[
          styles.orbParticle,
          particle.coral ? styles.orbParticleCoral : styles.orbParticleMint,
          { left: particle.left, top: particle.top },
        ]} />
      ))}
      <BrandText style={styles.orbCaption}>{language === "ar" ? "النواة العصبية · متصلة" : "NEURAL CORE · ONLINE"}</BrandText>
    </View>
  );
}

function createStyles(c: Palette) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.bg },
    container: { flexGrow: 1, padding: 22, paddingTop: 26, gap: 22 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
    brandBlock: { flexDirection: "row", alignItems: "center", gap: 13 },
    headerActions: { flexDirection: "row", alignItems: "center", gap: 7 },
    headerAction: { paddingHorizontal: 10, paddingVertical: 9, borderRadius: 12, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, minHeight: 40, justifyContent: "center" },
    headerActionText: { color: c.text, fontSize: 11, fontWeight: "700" },
    mark: { width: 48, height: 48, borderRadius: 16, backgroundColor: c.soft, borderWidth: 1, borderColor: c.coral, alignItems: "center", justifyContent: "center" },
    markText: { color: c.coral, fontSize: 26, fontWeight: "900" },
    brand: { color: c.text, fontSize: 20, fontWeight: "900", letterSpacing: 4 },
    tagline: { color: c.muted, fontSize: 9, letterSpacing: 0.4, marginTop: 3 },
    dashboard: { gap: 10 },
    sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    sectionTitle: { color: c.text, fontSize: 18, fontWeight: "800" },
    livePill: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: c.soft, borderWidth: 1, borderColor: c.line },
    liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: c.mint },
    liveText: { color: c.mintText, fontSize: 11, fontWeight: "700" },
    updatedAt: { color: c.muted, fontSize: 11 },
    orbStage: { height: 226, width: "100%", alignItems: "center", justifyContent: "center", position: "relative", marginTop: -8, marginBottom: -10 },
    orbGlow: { position: "absolute", width: 184, height: 184, borderRadius: 100, backgroundColor: c.glow, shadowColor: c.lilac, shadowOpacity: 0.5, shadowRadius: 34, elevation: 8 },
    orbSphere: { width: 144, height: 144, borderRadius: 90, borderWidth: 1, borderColor: c.coral, alignItems: "center", justifyContent: "center", backgroundColor: c.surface, shadowColor: c.lilac, shadowOpacity: 0.35, shadowRadius: 24, elevation: 10, overflow: "hidden" },
    orbHighlight: { position: "absolute", width: 96, height: 96, borderRadius: 60, top: 8, left: 12, backgroundColor: c.highlight },
    orbCore: { width: 82, height: 82, borderRadius: 48, borderWidth: 1, borderColor: c.coral, backgroundColor: c.raised, shadowColor: c.coral, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8 },
    orbOrbit: { position: "absolute", borderWidth: 1, borderRadius: 999, backgroundColor: "transparent" },
    orbOrbitCoral: { width: 218, height: 90, borderColor: c.coral },
    orbOrbitMint: { width: 186, height: 124, borderColor: c.mint },
    orbParticle: { position: "absolute", width: 4, height: 4, borderRadius: 3 },
    orbParticleCoral: { backgroundColor: c.coral, shadowColor: c.coral, shadowOpacity: 0.8, shadowRadius: 8 },
    orbParticleMint: { backgroundColor: c.mint, shadowColor: c.mint, shadowOpacity: 0.8, shadowRadius: 8 },
    orbCaption: { position: "absolute", bottom: 2, color: c.muted, fontSize: 8, letterSpacing: 1.3, fontWeight: "800" },
    hero: { marginTop: 12, padding: 22, borderRadius: 24, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, gap: 14, shadowColor: c.shadow, shadowOpacity: 0.28, shadowRadius: 22, elevation: 6 },
    eyebrow: { color: c.coral, fontSize: 10, letterSpacing: 1.1, fontWeight: "800" },
    title: { color: c.text, fontSize: 29, fontWeight: "800", lineHeight: 42 },
    copy: { color: c.muted, fontSize: 14, lineHeight: 25 },
    spinner: { marginVertical: 14 },
    button: { backgroundColor: c.coral, paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14, alignItems: "center", marginTop: 5, minHeight: 48, justifyContent: "center" },
    secondaryButton: { backgroundColor: c.raised, borderWidth: 1, borderColor: c.line },
    buttonText: { color: c.buttonText, fontWeight: "800", fontSize: 14 },
    secondaryText: { color: c.text },
    pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
    disabled: { opacity: 0.5 },
    identity: { color: c.coral, fontWeight: "800", marginTop: 4 },
    expiry: { color: c.muted, fontSize: 11 },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    metric: { flexGrow: 1, flexBasis: "45%", minHeight: 104, borderRadius: 18, padding: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, justifyContent: "center", alignItems: "center", gap: 6 },
    metricValue: { color: c.coral, fontSize: 29, fontWeight: "900" },
    metricLabel: { color: c.muted, fontSize: 12 },
    error: { color: c.error, lineHeight: 22 },
    footer: { color: c.muted, fontSize: 10, lineHeight: 18, textAlign: "center", marginTop: "auto", paddingVertical: 16 },
  });
}

export default function HomeScreen() {
  const [fontsLoaded, fontError] = useFonts({
    Alexandria_400Regular,
    Alexandria_500Medium,
    Alexandria_600SemiBold,
    Alexandria_700Bold,
    Alexandria_800ExtraBold,
    Alexandria_900Black,
  });
  const [session, setSession] = useState<MobileSession | null>(null);
  const [counts, setCounts] = useState<Counts>(emptyCounts);
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<Theme>("dark");
  const [language, setLanguage] = useState<Language>("ar");
  const [reduceMotion, setReduceMotion] = useState(false);

  const palette = PALETTES[theme];
  const styles = useMemo(() => createStyles(palette), [theme]);
  const align = language === "ar" ? "right" : "left";
  const direction = language === "ar" ? "rtl" : "ltr";
  const copy = language === "ar" ? {
    tagline: "مساعدك الذكي · مساحة عملك",
    eyebrowGuest: "مساعدك الذكي الشخصي",
    eyebrowUser: "مساحة العمل الخاصة بي",
    titleGuest: "عقلك التنفيذي في جيبك",
    titleUser: "أهلاً بيك في زميلي",
    descriptionGuest: "ادخل بحساب GitHub لربط التطبيق بمساحة Zmili الحالية.",
    descriptionUser: "جلسة آمنة متصلة بمساحة العمل. بياناتك تفضل مرتبطة بحسابك.",
    login: "متابعة باستخدام GitHub",
    expiry: "الجلسة تنتهي:",
    refresh: "تحديث لوحة التحكم",
    refreshing: "جاري التحديث…",
    logout: "تسجيل الخروج وإلغاء الجلسة",
    overview: "نظرة عامة",
    connected: "متصل",
    waiting: "في انتظار تحميل البيانات",
    updated: "آخر تحديث:",
    runs: "تشغيلات الوكلاء",
    approvals: "الموافقات",
    memories: "الذاكرة",
    integrations: "التكاملات",
    partial: "بعض البيانات غير متاحة حاليًا. الأرقام المعروضة بعلامة — لم يتم تحميلها.",
    restoreError: "تعذر استعادة جلسة التطبيق.",
    loginError: "تعذر تسجيل الدخول.",
    logoutError: "تعذر إلغاء الجلسة على الخادم. الجلسة ما زالت محفوظة؛ حاول مرة أخرى.",
    footer: "جلسات الموبايل مستقلة وقابلة للإلغاء · لا يتم حفظ GitHub access token على الجهاز.",
    light: "فاتح",
    dark: "داكن",
    fontLoading: "جاري تجهيز زميلي…",
  } : {
    tagline: "Your AI teammate · Your workspace",
    eyebrowGuest: "YOUR PERSONAL AI TEAMMATE",
    eyebrowUser: "MY WORKSPACE",
    titleGuest: "Your executive brain, in your pocket",
    titleUser: "Welcome to Zmili",
    descriptionGuest: "Sign in with GitHub to connect this app to your existing Zmili workspace.",
    descriptionUser: "Your secure session is connected to your workspace. Your data stays tied to your account.",
    login: "Continue with GitHub",
    expiry: "Session expires:",
    refresh: "Refresh dashboard",
    refreshing: "Refreshing…",
    logout: "Sign out and revoke session",
    overview: "Overview",
    connected: "Connected",
    waiting: "Waiting for data",
    updated: "Last updated:",
    runs: "Agent runs",
    approvals: "Approvals",
    memories: "Memory",
    integrations: "Integrations",
    partial: "Some data is currently unavailable. Metrics shown as — were not loaded.",
    restoreError: "Could not restore the app session.",
    loginError: "Could not sign in.",
    logoutError: "Could not revoke the server session. It is still stored; please try again.",
    footer: "Mobile sessions are independent and revocable · GitHub access tokens are never stored on this device.",
    light: "Light",
    dark: "Dark",
    fontLoading: "Preparing Zmili…",
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      SecureStore.getItemAsync("zmili-theme"),
      SecureStore.getItemAsync("zmili-language"),
    ]).then(([savedTheme, savedLanguage]) => {
      if (!active) return;
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
      if (savedLanguage === "ar" || savedLanguage === "en") setLanguage(savedLanguage);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => active && setReduceMotion(value))
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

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
      if (failed.length) setError(copy.partial);
      setLastUpdated(new Date());
    } finally {
      setRefreshing(false);
    }
  }, [copy.partial]);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then(async (value) => {
        if (!active) return;
        setSession(value);
        if (value) await refresh();
      })
      .catch(() => active && setError(copy.restoreError))
      .finally(() => active && setBusy(false));
    return () => { active = false; };
  }, [refresh, copy.restoreError]);

  const login = async () => {
    setBusy(true);
    setError("");
    try {
      const value = await signInWithGitHub();
      setSession(value);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.loginError);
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
      setError(copy.logoutError);
    } finally {
      setBusy(false);
    }
  };

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    void SecureStore.setItemAsync("zmili-theme", next).catch(() => {});
  };
  const toggleLanguage = () => {
    const next: Language = language === "ar" ? "en" : "ar";
    setLanguage(next);
    void SecureStore.setItemAsync("zmili-language", next).catch(() => {});
  };

  if (!fontsLoaded && !fontError) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: palette.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={palette.coral} />
        <BrandText style={{ color: palette.muted, marginTop: 12, fontSize: 12 }}>{copy.fontLoading}</BrandText>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} backgroundColor={palette.bg} />
      <ScrollView
        contentContainerStyle={[styles.container, { direction }]}
        refreshControl={session ? <RefreshControl refreshing={refreshing} onRefresh={() => { void refresh(); }} tintColor={palette.coral} colors={[palette.coral]} /> : undefined}
      >
        <View style={[styles.header, { flexDirection: language === "ar" ? "row-reverse" : "row" }]}>
          <View style={[styles.brandBlock, { flexDirection: language === "ar" ? "row-reverse" : "row" }]}>
            <View style={styles.mark}><BrandText style={styles.markText}>Z</BrandText></View>
            <View>
              <BrandText style={styles.brand}>ZMILI</BrandText>
              <BrandText style={styles.tagline}>{copy.tagline}</BrandText>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={language === "ar" ? "Change language" : "تغيير اللغة"} onPress={toggleLanguage} style={styles.headerAction}>
              <BrandText style={styles.headerActionText}>{language === "ar" ? "English" : "العربية"}</BrandText>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={theme === "dark" ? copy.light : copy.dark} onPress={toggleTheme} style={styles.headerAction}>
              <BrandText style={styles.headerActionText}>{theme === "dark" ? copy.light : copy.dark}</BrandText>
            </Pressable>
          </View>
        </View>

        <CosmicOrb styles={styles} language={language} reduceMotion={reduceMotion} />

        <View style={styles.hero}>
          <BrandText style={[styles.eyebrow, { textAlign: align }]}>{session ? copy.eyebrowUser : copy.eyebrowGuest}</BrandText>
          <BrandText style={[styles.title, { textAlign: align }]}>{session ? copy.titleUser : copy.titleGuest}</BrandText>
          <BrandText style={[styles.copy, { textAlign: align }]}>
            {session ? copy.descriptionUser : copy.descriptionGuest}
          </BrandText>
          {busy ? <ActivityIndicator color={palette.coral} style={styles.spinner} /> : null}
          {!session && !busy ? <ActionButton title={copy.login} onPress={login} styles={styles} disabled={busy} /> : null}
          {session ? (
            <>
              <BrandText style={[styles.identity, { textAlign: align }]}>{session.user.name}</BrandText>
              <BrandText style={[styles.expiry, { textAlign: align }]}>{copy.expiry} {new Date(session.expires_at).toLocaleString(language === "ar" ? "ar-EG" : "en-US")}</BrandText>
              <ActionButton title={refreshing ? copy.refreshing : copy.refresh} onPress={() => { void refresh(); }} styles={styles} secondary disabled={refreshing || busy} />
              <ActionButton title={copy.logout} onPress={logout} styles={styles} secondary disabled={busy} />
            </>
          ) : null}
        </View>

        {session ? (
          <View style={styles.dashboard}>
            <View style={[styles.sectionHeader, { flexDirection: language === "ar" ? "row-reverse" : "row" }]}>
              <BrandText style={styles.sectionTitle}>{copy.overview}</BrandText>
              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <BrandText style={styles.liveText}>{copy.connected}</BrandText>
              </View>
            </View>
            <BrandText style={[styles.updatedAt, { textAlign: align }]}>
              {lastUpdated ? `${copy.updated} ${lastUpdated.toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" })}` : copy.waiting}
            </BrandText>
            <View style={styles.grid}>
              {([
                [copy.runs, counts.runs],
                [copy.approvals, counts.approvals],
                [copy.memories, counts.memories],
                [copy.integrations, counts.integrations],
              ] as const).map(([label, value]) => (
                <View key={label} style={styles.metric}>
                  <BrandText style={styles.metricValue}>{value === null ? "—" : value}</BrandText>
                  <BrandText style={styles.metricLabel}>{label}</BrandText>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {error ? <BrandText accessibilityRole="alert" style={[styles.error, { textAlign: align }]}>{error}</BrandText> : null}
        <BrandText style={styles.footer}>{copy.footer}</BrandText>
      </ScrollView>
    </SafeAreaView>
  );
}
