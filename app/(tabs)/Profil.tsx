import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, Image, TouchableOpacity, StatusBar,
  ScrollView, TextInput, Alert, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Google from "expo-auth-session/providers/google";
import * as Facebook from "expo-auth-session/providers/facebook";
import * as WebBrowser from "expo-web-browser";
import * as ImagePicker from 'expo-image-picker';

// Firebase
import { auth, db } from "../../src/config/Firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithCredential
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

WebBrowser.maybeCompleteAuthSession();

// Typage strict pour le routeur Expo
type TabRoute = "/(tabs)/Accueil" | "/(tabs)/Offres" | "/(tabs)/Secteurs" | "/(tabs)/Profil" | "/(tabs)/Paramet" | "/(tabs)/ResetPassword";

export default function Profil() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSignup, setIsSignup] = useState(false);

  // États Formulaire Inscription Étendu
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [phone, setPhone] = useState("");
  const [ville, setVille] = useState("");
  const [specialite, setSpecialite] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // --- AUTH SOCIAUX ---
  const [reqG, resG, promptG] = Google.useIdTokenAuthRequest({
    clientId: "316351575310-ll318tqge0duhj9vue2benmo1rheovt1.apps.googleusercontent.com",
  });
  const [reqF, resF, promptF] = Facebook.useAuthRequest({
    clientId: "1528884458333667",
  });

  useEffect(() => {
    if (resG?.type === "success") {
      const credential = GoogleAuthProvider.credential(resG.params.id_token);
      signInWithCredential(auth, credential);
    }
    if (resF?.type === "success") {
      const credential = FacebookAuthProvider.credential(resF.params.access_token);
      signInWithCredential(auth, credential);
    }
  }, [resG, resF]);

  // --- SURVEILLANCE AUTH ---
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        const snap = await getDoc(doc(db, "users", authUser.uid));
        if (snap.exists()) {
          setUser({ ...snap.data(), uid: authUser.uid });
        } else {
          setUser(authUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const getInitials = () => {
    if (user?.prenom && user?.nom) {
      return (user.prenom[0] + user.nom[0]).toUpperCase();
    }
    return user?.email?.substring(0, 2).toUpperCase() || "??";
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.7,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const handleAuth = async () => {
    if (!email || !password) return Alert.alert("Erreur", "Remplissez les champs.");
    try {
      if (isSignup) {
        if (password !== confirmPassword) return Alert.alert("Erreur", "Mots de passe différents.");
        const res = await createUserWithEmailAndPassword(auth, email, password);
        const userData = {
          nom, prenom, email, phone, ville,
          role: specialite || "Candidat",
          photoURL: profileImage,
          location: ville ? `${ville}, Algérie` : "Algérie",
          stats: { applications: 0, views: 0, saved: 0 }
        };
        await setDoc(doc(db, "users", res.user.uid), userData);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (e: any) { Alert.alert("Erreur", "Identifiants incorrects."); }
  };

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" color="#20B2AA" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={require("../../assets/images/logo_JobRadar.png")} style={styles.logoHeader} />
          <Text style={styles.headerText}>JobRadar</Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.notifButton}>
            <Ionicons name="notifications-outline" size={26} color="#0A2540" />
            <View style={styles.notifBadge} />
          </TouchableOpacity>

          {user ? (
            <TouchableOpacity style={styles.headerCircle}>
              {user.photoURL ? (
                <Image source={{ uri: user.photoURL }} style={styles.fullImg} />
              ) : (
                <View style={styles.initialsCircle}><Text style={styles.initialsTxtHeader}>{getInitials()}</Text></View>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.connectButton} onPress={() => setIsSignup(false)}>
              <Text style={styles.connectButtonText}>Connexion</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
        {user ? (
          /* PROFIL CONNECTÉ */
          <>
            <View style={styles.profileCard}>
              <View style={styles.avatarContainer}>
                <View style={styles.avatarPlaceholder}>
                   {user.photoURL ? (
                     <Image source={{uri: user.photoURL}} style={styles.fullImg} />
                   ) : (
                     <Text style={styles.largeInitials}>{getInitials()}</Text>
                   )}
                </View>
                <TouchableOpacity style={styles.editBadge} onPress={pickImage}><Ionicons name="camera" size={16} color="#FFF" /></TouchableOpacity>
              </View>
              <Text style={styles.userName}>{user.prenom} {user.nom}</Text>
              <Text style={styles.userRole}>{user.role}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location" size={14} color="#20B2AA" />
                <Text style={styles.userLocation}> {user.location}</Text>
              </View>
              <View style={styles.statsRow}>
                <View style={styles.statItem}><Text style={styles.statNumber}>{user.stats?.applications || 0}</Text><Text style={styles.statLabel}>Postulés</Text></View>
                <View style={[styles.statItem, styles.statBorder]}><Text style={styles.statNumber}>{user.stats?.views || 0}</Text><Text style={styles.statLabel}>Vues</Text></View>
                <View style={styles.statItem}><Text style={styles.statNumber}>{user.stats?.saved || 0}</Text><Text style={styles.statLabel}>Enregistrés</Text></View>
              </View>
            </View>

            <View style={styles.optionsContainer}>
              {[
                { icon: "document-text-outline", label: "Mon CV / Portfolio" },
                { icon: "briefcase-outline", label: "Mes Candidatures" },
                { icon: "shield-checkmark-outline", label: "Compte & Sécurité" },
                { icon: "log-out-outline", label: "Se déconnecter", color: "#FF4B4B", action: () => signOut(auth) },
              ].map((opt, i) => (
                <TouchableOpacity key={i} style={styles.optionRow} onPress={opt.action}>
                  <View style={styles.optionLeft}>
                    <Ionicons name={opt.icon as any} size={22} color={opt.color || "#FFF"} />
                    <Text style={[styles.optionLabel, opt.color && {color: opt.color}]}>{opt.label}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#AAA" />
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          /* INTERFACE INSCRIPTION / CONNEXION */
          <View style={styles.authContainer}>
            <Text style={styles.authTitle}>{isSignup ? "Créer un profil" : "Bienvenue"}</Text>
            <View style={styles.form}>
              {isSignup && (
                <>
                  <View style={styles.row}>
                    <TextInput placeholder="Prénom" placeholderTextColor="#94A3B8" style={[styles.input, {flex:1, marginRight:10}]} onChangeText={setPrenom} />
                    <TextInput placeholder="Nom" placeholderTextColor="#94A3B8" style={[styles.input, {flex:1}]} onChangeText={setNom} />
                  </View>
                  <TextInput placeholder="Spécialité" placeholderTextColor="#94A3B8" style={styles.input} onChangeText={setSpecialite} />
                  <TextInput placeholder="Ville" placeholderTextColor="#94A3B8" style={styles.input} onChangeText={setVille} />
                  <TextInput placeholder="Téléphone" placeholderTextColor="#94A3B8" style={styles.input} keyboardType="phone-pad" onChangeText={setPhone} />
                </>
              )}
              <TextInput placeholder="Email" placeholderTextColor="#94A3B8" style={styles.input} autoCapitalize="none" onChangeText={setEmail} />
              <TextInput placeholder="Mot de passe" placeholderTextColor="#94A3B8" style={styles.input} secureTextEntry onChangeText={setPassword} />
              
              {/* LIEN MOT DE PASSE OUBLIÉ (Uniquement en mode connexion) */}
              {!isSignup && (
                <TouchableOpacity onPress={() => router.push("/(tabs)/ResetPassword")} style={styles.forgotPass}>
                  <Text style={styles.forgotPassText}>Mot de passe oublié ?</Text>
                </TouchableOpacity>
              )}

              {isSignup && <TextInput placeholder="Confirmer" placeholderTextColor="#94A3B8" style={styles.input} secureTextEntry onChangeText={setConfirmPassword} />}
              
              <TouchableOpacity style={styles.mainBtn} onPress={handleAuth}>
                <Text style={styles.mainBtnText}>{isSignup ? "S'inscrire" : "Connexion"}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider}><View style={styles.line}/><Text style={{color:'#94A3B8', marginHorizontal:10}}>OU</Text><View style={styles.line}/></View>

            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialBtn} onPress={() => promptG()}>
                <Image source={{uri: 'https://cdn-icons-png.flaticon.com/512/2991/2991148.png'}} style={styles.socialIcon} />
                <Text style={styles.socialBtnText}>Google</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialBtn} onPress={() => promptF()}>
                <Ionicons name="logo-facebook" size={20} color="#1877F2" />
                <Text style={styles.socialBtnText}>Facebook</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => setIsSignup(!isSignup)} style={styles.switchAuth}>
              <Text style={{color:'#94A3B8'}}>{isSignup ? "Déjà un compte ?" : "Nouveau ?"} <Text style={{color:'#20B2AA', fontWeight:'bold'}}>Cliquez ici</Text></Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* NAVIGATION BASSE */}
      <View style={styles.menuContainer}>
        <View style={styles.menu}>
          {[
            { id: 'Accueil', label: 'Accueil', icon: 'home', route: "/(tabs)/Accueil" as TabRoute },
            { id: 'Offres', label: 'Offres', icon: 'briefcase', route: "/(tabs)/Offres" as TabRoute },
            { id: 'Secteurs', label: 'Secteurs', icon: 'list', route: "/(tabs)/Secteurs" as TabRoute },
            { id: 'Profil', label: 'Profil', icon: 'person', route: "/(tabs)/Profil" as TabRoute },
            { id: 'Paramet', label: 'Paramètres', icon: 'settings', route: "/(tabs)/Paramet" as TabRoute },
          ].map((item) => (
            <TouchableOpacity key={item.id} style={styles.menuItem} onPress={() => router.push(item.route)}>
              <Ionicons 
                name={item.id === 'Profil' ? "person" : `${item.icon}-outline` as any} 
                size={24} color="#0A2540" 
              />
              <Text style={[styles.menuText, item.id === 'Profil' && { fontWeight: "800" }]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A2540" },
  loading: { flex: 1, backgroundColor: "#0A2540", justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 15, paddingTop: 50, paddingBottom: 20,
    backgroundColor: "#ffffff", borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 8,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  headerRight: { flexDirection: "row", alignItems: "center" },
  logoHeader: { width: 40, height: 40, borderRadius: 10 },
  headerText: { color: "#0A2540", fontSize: 18, fontWeight: "800", marginLeft: 8 },
  notifButton: { marginRight: 15, position: 'relative' },
  notifBadge: { position: 'absolute', right: 2, top: 2, width: 10, height: 10, backgroundColor: '#FF4B4B', borderRadius: 5, borderWidth: 1.5, borderColor: 'white' },
  headerCircle: { width: 38, height: 38, borderRadius: 19, overflow: 'hidden', borderWidth: 1, borderColor: '#EEE' },
  initialsCircle: { flex: 1, backgroundColor: '#20B2AA', justifyContent: 'center', alignItems: 'center' },
  initialsTxtHeader: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  fullImg: { width: '100%', height: '100%' },
  connectButton: { backgroundColor: "#0A2540", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 15 },
  connectButtonText: { color: "#ffffff", fontSize: 12, fontWeight: "bold" },

  authContainer: { padding: 25, marginTop: 10 },
  authTitle: { color: '#FFF', fontSize: 26, fontWeight: '800', marginBottom: 20 },
  form: { gap: 10 },
  row: { flexDirection: 'row' },
  input: { backgroundColor: 'rgba(255,255,255,0.08)', height: 50, borderRadius: 12, paddingHorizontal: 15, color: '#FFF', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  forgotPass: { alignSelf: 'flex-end', marginTop: -5 },
  forgotPassText: { color: '#20B2AA', fontSize: 13, fontWeight: '600' },
  mainBtn: { backgroundColor: '#20B2AA', height: 52, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  mainBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  socialRow: { flexDirection: 'row', justifyContent: 'space-between' },
  socialBtn: { flex: 0.48, height: 50, backgroundColor: '#FFF', borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  socialIcon: { width: 18, height: 18, marginRight: 8 },
  socialBtnText: { color: '#0A2540', fontWeight: 'bold', fontSize: 13 },
  switchAuth: { marginTop: 20, alignItems: 'center' },

  profileCard: { alignItems: 'center', marginTop: 30, marginHorizontal: 20, padding: 25, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 30, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  avatarContainer: { position: 'relative', marginBottom: 15 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, overflow: 'hidden', backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  largeInitials: { fontSize: 38, fontWeight: 'bold', color: '#0A2540' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#20B2AA', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#0A2540' },
  userName: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  userRole: { color: '#20B2AA', fontSize: 14, marginTop: 5, fontWeight: '600' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  userLocation: { color: '#BBB', fontSize: 12 },
  statsRow: { flexDirection: 'row', marginTop: 25, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.1)' },
  statItem: { flex: 1, alignItems: 'center' },
  statBorder: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  statNumber: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  statLabel: { color: '#AAA', fontSize: 10, marginTop: 4, textTransform: 'uppercase' },
  optionsContainer: { marginTop: 20, paddingHorizontal: 20 },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: 18, borderRadius: 20, marginBottom: 10 },
  optionLeft: { flexDirection: 'row', alignItems: 'center' },
  optionLabel: { color: '#FFF', fontSize: 14, marginLeft: 15, fontWeight: '600' },
  menuContainer: { position: "absolute", bottom: 20, width: "100%", alignItems: "center" },
  menu: { flexDirection: "row", justifyContent: "space-around", backgroundColor: "#FFFFFF", width: "94%", borderRadius: 20, paddingVertical: 10, elevation: 10 },
  menuItem: { alignItems: "center" },
  menuText: { color: "#0A2540", fontSize: 8.5, marginTop: 2, fontWeight: "600" },
});