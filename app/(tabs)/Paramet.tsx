import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, Image, TouchableOpacity, StatusBar,
  ScrollView, Switch, Alert, ActivityIndicator, Platform, Modal, Dimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { auth, db } from "../../src/config/Firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

// --- GESTION GLOBALE SIMPLIFIÉE DE LA LANGUE ---
// Dans une vraie app, on utiliserait Context API ou Redux. 
// Ici on simule l'export pour que l'index puisse le lire.
export let globalLanguage: "Français" | "English" | "Arabe" = "Français";

const { height } = Dimensions.get("window");

const translations: any = {
  Français: {
    title: "Paramètres", compte: "Compte", edit: "Modifier le profil", notif: "Notifications",
    password: "Mot de passe", pref: "Préférences", dark: "Mode Sombre", lang: "Langue",
    support: "Support & Légal", help: "Centre d'aide", policy: "Confidentialité", 
    about: "À propos", logout: "Déconnexion", connect: "Se connecter"
  },
  English: {
    title: "Settings", compte: "Account", edit: "Edit Profile", notif: "Notifications",
    password: "Password", pref: "Preferences", dark: "Dark Mode", lang: "Language",
    support: "Support & Legal", help: "Help Center", policy: "Privacy", 
    about: "About", logout: "Sign Out", connect: "Sign In"
  },
  Arabe: {
    title: "الإعدادات", compte: "الحساب", edit: "تعديل الملف الشخصي", notif: "التنبيهات",
    password: "كلمة المرور", pref: "التفضيلات", dark: "الوضع الليلي", lang: "اللغة",
    support: "الدعم والقانون", help: "مركز المساعدة", policy: "الخصوصية", 
    about: "حول جوب رادار", logout: "تسجيل الخروج", connect: "تسجيل الدخول"
  }
};

export default function Parametres() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notifsEnabled, setNotifsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [langue, setLangue] = useState(globalLanguage);
  const [showLangModal, setShowLangModal] = useState(false);
  const [supportModal, setSupportModal] = useState<{ visible: boolean, type: string }>({ visible: false, type: "" });

  const t = translations[langue];

  // --- COULEURS ---
  const colors = {
    bg: darkMode ? "#0F172A" : "#F8FAFC",
    card: darkMode ? "#1E293B" : "#FFFFFF",
    text: darkMode ? "#F8FAFC" : "#0A2540",
    subText: darkMode ? "#94A3B8" : "#64748B",
    border: darkMode ? "#334155" : "#E2E8F0",
    navy: "#0A2540",
    white: "#FFFFFF", // Toujours blanc pour Header/Menu
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        const snap = await getDoc(doc(db, "users", authUser.uid));
        setUser(snap.exists() ? { ...snap.data(), uid: authUser.uid } : authUser);
      } else { setUser(null); }
      setLoading(false);
    });
    return unsub;
  }, []);

  // Fonction pour changer la langue globalement
  const changeLanguage = (newLang: any) => {
    setLangue(newLang);
    globalLanguage = newLang; // Met à jour la variable partagée
    setShowLangModal(false);
  };

  const handleLogout = () => {
    Alert.alert(t.logout, "Voulez-vous vraiment quitter ?", [
      { text: "Non", style: "cancel" },
      { text: "Oui", onPress: () => signOut(auth) }
    ]);
  };

  if (loading) return <View style={[styles.loading, { backgroundColor: colors.navy }]}><ActivityIndicator size="large" color="#FFF" /></View>;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* StatusBar forcée en dark-content car le header reste blanc */}
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* --- HEADER (FIXE EN BLANC) --- */}
      <View style={[styles.headerWhite, { backgroundColor: "#FFFFFF", borderBottomColor: "#E2E8F0" }]}>
        <View style={styles.headerLeft}>
          <Image source={require("../../assets/images/logo_JobRadar.png")} style={styles.logoHeader} />
          <Text style={[styles.headerText, { color: colors.navy }]}>{t.title}</Text>
        </View>
        <View style={styles.headerRight}>
          {user ? (
            <TouchableOpacity style={[styles.headerCircle, { borderColor: colors.navy }]} onPress={() => router.push("/(tabs)/Profil")}>
              {user.photoURL ? <Image source={{ uri: user.photoURL }} style={styles.fullImg} /> : 
              <View style={[styles.initialsCircle, { backgroundColor: colors.navy }]}><Text style={styles.initialsTxtHeader}>{(user.prenom?.[0] || "?").toUpperCase()}</Text></View>}
              {notifsEnabled && <View style={styles.redDot} />}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.connectButton, { backgroundColor: colors.navy }]} onPress={() => router.push("/(tabs)/Profil")}>
              <Text style={styles.connectButtonText}>{t.connect}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.sectionTitle, { color: colors.navy }]}>{t.compte}</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <SettingItem colors={colors} icon="person-outline" label={t.edit} onPress={() => router.push("/(tabs)/Profil")} />
          <SettingItem colors={colors} icon="notifications-outline" label={t.notif} hasSwitch value={notifsEnabled} onValueChange={setNotifsEnabled} />
          <SettingItem colors={colors} icon="lock-closed-outline" label={t.password} onPress={() => router.push("/(tabs)/ResetPassword")} />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.navy }]}>{t.pref}</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <SettingItem colors={colors} icon="moon-outline" label={t.dark} hasSwitch value={darkMode} onValueChange={setDarkMode} />
          <SettingItem colors={colors} icon="language-outline" label={t.lang} rightText={langue} onPress={() => setShowLangModal(true)} />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.navy }]}>{t.support}</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <SettingItem colors={colors} icon="help-circle-outline" label={t.help} onPress={() => setSupportModal({ visible: true, type: "help" })} />
          <SettingItem colors={colors} icon="shield-checkmark-outline" label={t.policy} onPress={() => setSupportModal({ visible: true, type: "policy" })} />
        </View>

        {user && (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#FF4B4B" />
            <Text style={styles.logoutText}>{t.logout}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* --- MENU BAS (FIXE EN BLANC) --- */}
      <View style={styles.menuContainer}>
        <View style={[styles.menu, { backgroundColor: "#FFFFFF" }]}>
          {[
            { id: 'Accueil', icon: 'home-outline', route: "/(tabs)/Accueil" },
            { id: 'Offres', icon: 'briefcase-outline', route: "/(tabs)/Offres" },
            { id: 'Secteurs', icon: 'list-outline', route: "/(tabs)/Secteurs" },
            { id: 'Profil', icon: 'person-outline', route: "/(tabs)/Profil" },
            { id: 'Paramet', icon: 'settings', route: "/(tabs)/Paramet" },
          ].map((item) => (
            <TouchableOpacity key={item.id} style={styles.menuItem} onPress={() => router.push(item.route as any)}>
              <Ionicons 
                name={item.id === 'Paramet' ? 'settings' : item.icon as any} 
                size={22} 
                color={item.id === 'Paramet' ? colors.navy : "#64748B"} 
              />
              <Text style={[styles.menuText, { color: item.id === 'Paramet' ? colors.navy : "#64748B", fontWeight: item.id === 'Paramet' ? 'bold' : '500' }]}>
                {item.id === 'Paramet' ? "Paramet" : item.id}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* --- MODALE LANGUE --- */}
      <Modal visible={showLangModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            {["Français", "English", "Arabe"].map((l) => (
              <TouchableOpacity key={l} style={styles.langOption} onPress={() => changeLanguage(l)}>
                <Text style={[styles.langText, { color: colors.navy, fontWeight: langue === l ? "bold" : "normal" }]}>{l}</Text>
                {langue === l && <Ionicons name="checkmark-circle" size={20} color={colors.navy} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* MODALE SUPPORT (Design Marine) */}
      <Modal visible={supportModal.visible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
            <View style={[styles.supportBox, { backgroundColor: colors.card }]}>
                <View style={styles.modalLine} />
                <Text style={[styles.modalTitle, { color: colors.navy }]}>{supportModal.type === "help" ? t.help : t.policy}</Text>
                <View style={{ paddingVertical: 20 }}>
                    <DetailItem icon={supportModal.type === "help" ? "mail" : "shield"} title={supportModal.type === "help" ? "Email" : "Sécurité"} desc={supportModal.type === "help" ? "support@jobradar.dz" : "Cryptage AES-256"} colors={colors} />
                </View>
                <TouchableOpacity style={[styles.closeBtn, { backgroundColor: colors.navy }]} onPress={() => setSupportModal({ visible: false, type: "" })}>
                    <Text style={{ color: "#FFF", fontWeight: 'bold' }}>Fermer</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>
    </View>
  );
}

// --- SOUS-COMPOSANTS ---
function SettingItem({ icon, label, onPress, hasSwitch, value, onValueChange, rightText, colors }: any) {
  return (
    <TouchableOpacity style={[styles.item, { borderBottomColor: colors.border }]} onPress={onPress} disabled={hasSwitch}>
      <View style={styles.itemLeft}>
        <Ionicons name={icon} size={22} color={colors.navy} />
        <Text style={[styles.itemLabel, { color: colors.text }]}>{label}</Text>
      </View>
      {hasSwitch ? (
        <Switch value={value} onValueChange={onValueChange} trackColor={{ false: "#CBD5E1", true: colors.navy }} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {rightText && <Text style={[styles.rightText, { color: colors.subText }]}>{rightText}</Text>}
          <Ionicons name="chevron-forward" size={18} color={colors.subText} />
        </View>
      )}
    </TouchableOpacity>
  );
}

function DetailItem({ icon, title, desc, colors }: any) {
    return (
      <View style={styles.detailRow}>
        <Ionicons name={icon} size={24} color={colors.navy} />
        <View style={{ marginLeft: 15 }}>
          <Text style={{ color: colors.navy, fontWeight: 'bold' }}>{title}</Text>
          <Text style={{ color: colors.subText, fontSize: 13 }}>{desc}</Text>
        </View>
      </View>
    );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerWhite: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 5, borderBottomWidth: 1 },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  logoHeader: { width: 35, height: 35, borderRadius: 8 },
  headerText: { fontSize: 20, fontWeight: "900", marginLeft: 10 },
  headerRight: { position: 'relative' },
  headerCircle: { width: 38, height: 38, borderRadius: 19, overflow: 'hidden', borderWidth: 2 },
  redDot: { position: 'absolute', top: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: '#FF4B4B', borderWidth: 1.5, borderColor: '#FFF' },
  initialsCircle: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  initialsTxtHeader: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  fullImg: { width: '100%', height: '100%' },
  connectButton: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12 },
  connectButtonText: { color: "#FFF", fontSize: 12, fontWeight: "bold" },
  scrollContent: { padding: 20, paddingBottom: 150 },
  sectionTitle: { fontSize: 11, fontWeight: "bold", textTransform: "uppercase", marginBottom: 10, marginLeft: 5, letterSpacing: 1 },
  card: { borderRadius: 22, paddingVertical: 5, marginBottom: 25, elevation: 3 },
  item: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 15, paddingHorizontal: 15, borderBottomWidth: 1 },
  itemLeft: { flexDirection: "row", alignItems: "center" },
  itemLabel: { fontSize: 15, marginLeft: 15, fontWeight: "500" },
  rightText: { fontSize: 13, marginRight: 10 },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", padding: 15, borderRadius: 20, borderWidth: 1, borderColor: "#FF4B4B", marginTop: 10 },
  logoutText: { color: "#FF4B4B", fontWeight: "bold", marginLeft: 10 },
  menuContainer: { position: "absolute", bottom: 25, width: "100%", alignItems: "center" },
  menu: { flexDirection: "row", justifyContent: "space-around", width: "92%", borderRadius: 25, paddingVertical: 12, elevation: 15 },
  menuItem: { alignItems: "center", flex: 1 },
  menuText: { fontSize: 9, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', borderRadius: 25, padding: 15 },
  langOption: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, paddingHorizontal: 15 },
  langText: { fontSize: 16 },
  supportBox: { width: '90%', borderRadius: 30, padding: 25 },
  modalLine: { width: 40, height: 4, backgroundColor: '#DDD', borderRadius: 10, alignSelf: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  closeBtn: { padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 10 }
});