import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  Image, TextInput, StatusBar, Modal, Alert, ScrollView, KeyboardAvoidingView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as DocumentPicker from 'expo-document-picker';
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../src/config/Firebase"; 
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- INTERFACE TYPE ---
interface JobOffer {
  id: string;
  title: string;
  company: string;
  loc: string;
  col: string;
  desc: string;
  likes: number;
  isLiked: boolean;
  isSaved: boolean;
  commentsList: string[];
  secteurId: string;
}

const translations: any = {
  fr: {
    title: "Offres", searchPlaceholder: "Rechercher...",
    login: "Se connecter", apply: "Postuler", description: "Description",
    uploadCV: "Importer mon CV PDF", sendApp: "Envoyer ma candidature",
    cancel: "Annuler", success: "Succès", sent: "Candidature envoyée !",
    empty: "Aucune offre trouvée", commentPlace: "Votre commentaire...",
    send: "Envoyer", close: "Fermer",
    home: "Accueil", job: "Offres", sect: "Secteurs", prof: "Profil", sett: "Paramet",
    locA: "Alger", locO: "Oran", locHM: "Hassi Messaoud", locB: "Béjaïa", locC: "Constantine", locS: "Sétif"
  },
  ar: {
    title: "العروض", searchPlaceholder: "بحث...",
    login: "تسجيل الدخول", apply: "تقديم", description: "الوصف",
    uploadCV: "تحميل السيرة الذاتية PDF", sendApp: "إرسال الطلب",
    cancel: "إلغاء", success: "تم بنجاح", sent: "تم إرسال طلبك!",
    empty: "لا توجد عروض", commentPlace: "أضف تعليقك...",
    send: "إرسال", close: "إغلاق",
    home: "الرئيسية", job: "وظائف", sect: "قطاعات", prof: "ملف", sett: "إعدادات",
    locA: "الجزائر", locO: "وهران", locHM: "حاسي مسعود", locB: "بجاية", locC: "قسنطينة", locS: "سطيف"
  }
};

export default function Offres() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<any>(null);
  const [langue, setLangue] = useState<'fr' | 'ar'>('fr');
  const [applyModal, setApplyModal] = useState(false);
  const [commentModal, setCommentModal] = useState(false);
  const [activeJob, setActiveJob] = useState<JobOffer | null>(null);
  const [selectedCV, setSelectedCV] = useState<any>(null);
  const [tempComment, setTempComment] = useState("");

  const t = translations[langue];

  const getInitialData = (): JobOffer[] => [
    { id: "1", title: langue === 'fr' ? "Ingénieur Forage" : "مهندس حفر", company: "Sonatrach", loc: t.locHM, col: "#F59E0B", desc: "Expertise hydrocarbures.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "energy" },
    { id: "2", title: langue === 'fr' ? "Développeur Mobile" : "مطور تطبيقات", company: "Yassir", loc: t.locA, col: "#3B82F6", desc: "Super App services.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "tech" },
    { id: "3", title: langue === 'fr' ? "Chef de Production" : "رئيس إنتاج", company: "Cevital", loc: t.locB, col: "#84CC16", desc: "Industrie agroalimentaire.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "agro" },
    { id: "4", title: langue === 'fr' ? "Ingénieur Radio" : "مهندس راديو", company: "Djezzy", loc: t.locA, col: "#EF4444", desc: "Réseau mobile 4G/5G.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "tech" },
    { id: "5", title: langue === 'fr' ? "Comptable Senior" : "محاسب رئيسي", company: "Condor", loc: t.locS, col: "#1E293B", desc: "Gestion financière.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "finance" },
    { id: "6", title: langue === 'fr' ? "Technicien Naftal" : "تقني نفطال", company: "Naftal", loc: t.locO, col: "#FACC15", desc: "Distribution carburant.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "energy" },
    { id: "7", title: langue === 'fr' ? "Architecte" : "مهندس معماري", company: "Cosider", loc: t.locA, col: "#64748B", desc: "BTP et Construction.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "btp" },
    { id: "8", title: langue === 'fr' ? "Pharmacien" : "صيدلي", company: "Biopharm", loc: t.locA, col: "#10B981", desc: "Production médicaments.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "sante" },
    { id: "9", title: langue === 'fr' ? "Analyste Data" : "محلل بيانات", company: "Ooredoo", loc: t.locA, col: "#E11D48", desc: "Télécommunications.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "tech" },
    { id: "10", title: langue === 'fr' ? "Manager Industriel" : "مدير صناعي", company: "Tosyali", loc: t.locO, col: "#0369A1", desc: "Secteur sidérurgique.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "industrie" },
    { id: "11", title: langue === 'fr' ? "Logistique" : "لوجستيك", company: "Jumia", loc: t.locA, col: "#F97316", desc: "E-commerce Algérie.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "transport" },
    { id: "12", title: langue === 'fr' ? "Électricien" : "كهربائي", company: "Sonelgaz", loc: t.locC, col: "#D97706", desc: "Énergie électrique.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "energy" },
    { id: "13", title: langue === 'fr' ? "Banquier" : "مصرفي", company: "CPA Bank", loc: t.locO, col: "#4338CA", desc: "Services bancaires.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "finance" },
    { id: "14", title: langue === 'fr' ? "Ingénieur Civil" : "مهندس مدني", company: "Sapta", loc: t.locC, col: "#475569", desc: "Travaux publics.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "btp" },
    { id: "15", title: langue === 'fr' ? "Délégué Médical" : "مندوب طبي", company: "Saidal", loc: t.locA, col: "#059669", desc: "Secteur pharmaceutique.", likes: 0, isLiked: false, isSaved: false, commentsList: [], secteurId: "sante" },
  ];

  const [jobs, setJobs] = useState<JobOffer[]>(getInitialData());

  useEffect(() => {
    const chargerLangue = async () => {
      const savedLang = await AsyncStorage.getItem('user_lang');
      if (savedLang === 'ar' || savedLang === 'fr') setLangue(savedLang as 'fr' | 'ar');
    };
    chargerLangue();
  }, []);

  useEffect(() => {
    const all = getInitialData();
    if (params.filter) {
      setJobs(all.filter(j => j.title.toLowerCase().includes((params.filter as string).toLowerCase()) || j.secteurId === params.secteurId));
    } else {
      setJobs(all);
    }
  }, [langue, params.filter]);

  useEffect(() => { onAuthStateChanged(auth, (u) => setUser(u)); }, []);

  const toggleLike = (id: string) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, isLiked: !j.isLiked, likes: j.isLiked ? j.likes - 1 : j.likes + 1 } : j));
  };

  const toggleSave = (id: string) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, isSaved: !j.isSaved } : j));
  };

  const addComment = () => {
    if (tempComment.trim() && activeJob) {
      setJobs(prev => prev.map(j => j.id === activeJob.id ? { ...j, commentsList: [...j.commentsList, tempComment] } : j));
      setTempComment(""); setCommentModal(false);
    }
  };

  const deleteComment = (jobId: string, index: number) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, commentsList: j.commentsList.filter((_, i) => i !== index) } : j));
  };

  const pickCV = async () => {
    let result = await DocumentPicker.getDocumentAsync({ type: "application/pdf" });
    if (!result.canceled) setSelectedCV(result.assets[0]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER BLANC - HAUTEUR AUGMENTÉE */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={require("../../assets/images/logo_JobRadar.png")} style={styles.logo} />
          <Text style={styles.headerTitle}>JobRadar</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.notifBtn}><Ionicons name="notifications-outline" size={24} color="#0A2540" /><View style={styles.redDot} /></TouchableOpacity>
          {user ? (
            <TouchableOpacity style={styles.profileBtn} onPress={() => router.push("/(tabs)/Profil")}>
              <Text style={styles.profileInitial}>{user.email?.substring(0, 2).toUpperCase()}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.loginBtn} onPress={() => router.push("/(tabs)/Profil")}>
              <Text style={styles.loginText}>{t.login}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.body}>
        <View style={[styles.searchBar, { flexDirection: langue === 'ar' ? 'row-reverse' : 'row' }]}>
          <Ionicons name="search" size={18} color="#94A3B8" />
          <TextInput 
            style={[styles.searchInput, { textAlign: langue === 'ar' ? 'right' : 'left' }]} 
            placeholder={t.searchPlaceholder} placeholderTextColor="#94A3B8" 
            value={search} onChangeText={(txt) => {
              setSearch(txt);
              setJobs(getInitialData().filter(j => j.company.toLowerCase().includes(txt.toLowerCase()) || j.title.toLowerCase().includes(txt.toLowerCase())));
            }} 
          />
        </View>

        <FlatList
          data={jobs}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={[styles.cardHeader, { flexDirection: langue === 'ar' ? 'row-reverse' : 'row' }]}>
                <View style={[styles.logoBox, { backgroundColor: item.col + '20' }]}><Text style={{ color: item.col, fontWeight: 'bold' }}>{item.company[0]}</Text></View>
                <View style={{ flex: 1, marginHorizontal: 12 }}>
                  <Text style={[styles.jobTitle, { color: item.col, textAlign: langue === 'ar' ? 'right' : 'left' }]}>{item.title}</Text>
                  <Text style={[styles.compName, { textAlign: langue === 'ar' ? 'right' : 'left' }]}>{item.company} • {item.loc}</Text>
                </View>
                <TouchableOpacity onPress={() => toggleSave(item.id)}>
                   <Ionicons name={item.isSaved ? "bookmark" : "bookmark-outline"} size={22} color={item.isSaved ? item.col : "#94A3B8"} />
                </TouchableOpacity>
              </View>

              <View style={[styles.socialBar, { flexDirection: langue === 'ar' ? 'row-reverse' : 'row' }]}>
                <View style={styles.socialLeft}>
                  <TouchableOpacity style={styles.socialBtn} onPress={() => toggleLike(item.id)}>
                    <Ionicons name={item.isLiked ? "heart" : "heart-outline"} size={20} color={item.isLiked ? "#EF4444" : "#64748B"} />
                    <Text style={styles.socialCount}>{item.likes}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialBtn} onPress={() => { setActiveJob(item); setCommentModal(true); }}>
                    <Ionicons name="chatbubble-outline" size={19} color="#64748B" />
                    <Text style={styles.socialCount}>{item.commentsList.length}</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={[styles.applyBtn, { backgroundColor: item.col }]} onPress={() => { setActiveJob(item); setApplyModal(true); }}>
                  <Text style={styles.applyBtnText}>{t.apply}</Text>
                </TouchableOpacity>
              </View>

              {item.commentsList.map((comm, idx) => (
                <View key={idx} style={[styles.commentRow, { flexDirection: langue === 'ar' ? 'row-reverse' : 'row' }]}>
                  <Text style={{fontSize:11, color:'#475569', flex:1, textAlign: langue === 'ar' ? 'right' : 'left'}}>💬 {comm}</Text>
                  <TouchableOpacity onPress={() => deleteComment(item.id, idx)}><Ionicons name="trash-outline" size={14} color="#EF4444" /></TouchableOpacity>
                </View>
              ))}
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyTxt}>{t.empty}</Text>}
          contentContainerStyle={{ paddingBottom: 130 }}
        />
      </View>

      <Modal visible={commentModal} transparent animationType="fade">
        <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
          <View style={styles.commentPop}>
            <TextInput style={[styles.inputPop, { textAlign: langue === 'ar' ? 'right' : 'left' }]} placeholder={t.commentPlace} value={tempComment} onChangeText={setTempComment} />
            <TouchableOpacity onPress={addComment} style={[styles.sendBtn, {backgroundColor: activeJob?.col || "#3B82F6"}]}><Text style={{color:'#FFF'}}>{t.send}</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setCommentModal(false)}><Text style={{marginTop:10, color:'#94A3B8'}}>{t.close}</Text></TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={applyModal} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modalContent}>
            {activeJob && (
              <ScrollView>
                <View style={[styles.modalTop, { backgroundColor: activeJob.col }]}><Text style={styles.modalTitle}>{activeJob.company}</Text></View>
                <View style={{ padding: 20 }}>
                  <Text style={[styles.sectionTitle, { textAlign: langue === 'ar' ? 'right' : 'left' }]}>{t.description}</Text>
                  <Text style={[styles.descTxt, { textAlign: langue === 'ar' ? 'right' : 'left' }]}>{activeJob.desc}</Text>
                  <TouchableOpacity style={styles.cvZone} onPress={pickCV}>
                    <Ionicons name="document-outline" size={30} color={selectedCV ? "#10B981" : "#94A3B8"} />
                    <Text style={{ color: selectedCV ? "#10B981" : "#94A3B8", marginTop: 10 }}>{selectedCV ? selectedCV.name : t.uploadCV}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.sendBtn, { backgroundColor: activeJob.col, marginTop: 20 }]} onPress={() => {Alert.alert(t.success, t.sent); setApplyModal(false);}}>
                    <Text style={{color:'#FFF', fontWeight:'bold', textAlign:'center'}}>{t.sendApp}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.closeBtn} onPress={() => setApplyModal(false)}><Text>{t.cancel}</Text></TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <View style={styles.iphoneMenu}>
        {[{id:'Accueil', n:t.home, i:'home-outline'}, {id:'Offres', n:t.job, i:'briefcase'}, {id:'Secteurs', n:t.sect, i:'grid-outline'}, {id:'Profil', n:t.prof, i:'person-outline'}, {id:'Paramet', n:t.sett, i:'settings-outline'}].map((m) => (
          <TouchableOpacity key={m.id} style={styles.menuItem} onPress={() => router.push(`/(tabs)/${m.id}` as any)}>
            <Ionicons name={m.i as any} size={22} color={m.id === 'Offres' ? "#0A2540" : "#94A3B8"} />
            <Text style={[styles.menuTxt, {color: m.id === 'Offres' ? "#0A2540" : "#94A3B8"}]}>{m.n}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A2540" },
  // MODIFIÉ : paddingVertical augmenté pour une partie blanche plus généreuse
  header: { backgroundColor: "#FFF", flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 45, paddingBottom: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  logo: { width: 32, height: 32 },
  headerTitle: { fontSize: 18, fontWeight: "900", color: "#0A2540", marginLeft: 10 },
  headerRight: { flexDirection: "row", alignItems: "center" },
  notifBtn: { marginRight: 18 },
  redDot: { position: 'absolute', top: 0, right: 0, width: 8, height: 8, backgroundColor: 'red', borderRadius: 4, borderWidth: 1.5, borderColor: '#FFF' },
  loginBtn: { backgroundColor: "#0A2540", paddingHorizontal: 18, paddingVertical: 10, borderRadius: 22 },
  loginText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },
  profileBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#3B82F6", justifyContent: "center", alignItems: "center" },
  profileInitial: { color: "#FFF", fontWeight: "bold" },
  body: { flex: 1, paddingHorizontal: 15 },
  searchBar: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 12, paddingHorizontal: 12, height: 44, marginVertical: 15 },
  searchInput: { flex: 1, color: "#FFF", marginHorizontal: 8, fontSize: 13 },
  card: { backgroundColor: "#FFF", borderRadius: 18, padding: 15, marginBottom: 12 },
  cardHeader: { alignItems: "center" },
  logoBox: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  jobTitle: { fontSize: 15, fontWeight: "bold" },
  compName: { fontSize: 12, color: "#64748B" },
  socialBar: { flexDirection: 'row', justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  socialLeft: { flexDirection: 'row' },
  socialBtn: { flexDirection: "row", alignItems: "center", marginRight: 15 },
  socialCount: { marginLeft: 5, color: "#64748B", fontSize: 12 },
  applyBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  applyBtnText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },
  commentRow: { backgroundColor: "#F8FAFC", padding: 10, borderRadius: 10, marginTop: 6, alignItems: 'center' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  commentPop: { width: '85%', backgroundColor: '#FFF', borderRadius: 20, padding: 25, alignItems: 'center' },
  inputPop: { width: '100%', backgroundColor: '#F1F5F9', borderRadius: 12, padding: 12, marginBottom: 15 },
  sendBtn: { paddingVertical: 12, borderRadius: 10, paddingHorizontal: 25 },
  modalContent: { width: '92%', backgroundColor: "#FFF", borderRadius: 25, overflow: 'hidden', maxHeight: '85%' },
  modalTop: { padding: 20, alignItems: 'center' },
  modalTitle: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  sectionTitle: { fontWeight: 'bold', fontSize: 14, marginTop: 18, color: '#0A2540' },
  descTxt: { color: "#64748B", fontSize: 13, lineHeight: 20, marginTop: 8 },
  cvZone: { borderStyle: 'dashed', borderWidth: 2, borderColor: "#CBD5E1", borderRadius: 12, padding: 25, alignItems: 'center', marginTop: 12 },
  closeBtn: { alignItems: 'center', padding: 20 },
  iphoneMenu: { position: 'absolute', bottom: 25, alignSelf: 'center', flexDirection: 'row', backgroundColor: '#FFF', width: '94%', borderRadius: 28, paddingVertical: 12, elevation: 12 },
  menuItem: { flex: 1, alignItems: 'center' },
  menuTxt: { fontSize: 9, marginTop: 4, fontWeight: "bold" },
  emptyTxt: { color: '#FFF', textAlign: 'center', marginTop: 30, opacity: 0.5 }
});