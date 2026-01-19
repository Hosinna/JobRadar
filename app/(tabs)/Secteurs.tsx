import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, Image, TouchableOpacity, StatusBar,
  ScrollView, FlatList, Dimensions, Modal
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get("window");

const translations: any = {
  fr: {
    login: "Se connecter", secteursTitle: "Secteurs d'activité", secteursSubtitle: "Explorez les opportunités par domaine",
    tech: "Technologie", tech_sub: ["Développeur", "Data Science", "Réseaux"],
    energy: "Énergie", energy_sub: ["Pétrole & Gaz", "Solaire", "Électricité"],
    health: "Santé", health_sub: ["Médecine", "Infirmier", "Pharmacie"],
    btp: "BTP", btp_sub: ["Génie Civil", "Architecture", "Chantier"],
    agro: "Agroalimentaire", agro_sub: ["Production", "Qualité", "Agriculture"],
    logistics: "Logistique", logistics_sub: ["Transport", "Stockage", "Import/Export"],
    finance: "Finance", finance_sub: ["Banque", "Comptabilité", "Assurance"],
    tourism: "Tourisme", tourism_sub: ["Hôtellerie", "Restauration", "Voyage"],
    cancel: "Annuler", home: "Accueil", job: "Offres", sect: "Secteurs", prof: "Profil", sett: "Paramet", discover: "Découvrir"
  },
  ar: {
    login: "تسجيل الدخول", secteursTitle: "قطاعات النشاط", secteursSubtitle: "استكشف الفرص حسب المجال",
    tech: "تكنولوجيا", tech_sub: ["مطور", "علم البيانات", "شبكات"],
    energy: "طاقة", energy_sub: ["نفط وغاز", "طاقة شمسية", "كهرباء"],
    health: "صحة", health_sub: ["طب", "تمريض", "صيدلة"],
    btp: "بناء", btp_sub: ["هندسة مدنية", "هندسة معمارية", "أشغال"],
    agro: "صناعة غذائية", agro_sub: ["إنتاج", "جودة", "فلاحة"],
    logistics: "لوجستيك", logistics_sub: ["نقل", "تخزين", "استيراد وتصدير"],
    finance: "مالية", finance_sub: ["بنك", "محاسبة", "تأمين"],
    tourism: "سياحة", tourism_sub: ["فندقة", "إطعام", "سفر"],
    cancel: "إلغاء", home: "الرئيسية", job: "وظائف", sect: "قطاعات", prof: "ملف", sett: "إعدادات", discover: "اكتشف"
  }
};

export default function Secteurs() {
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSecteur, setSelectedSecteur] = useState<any>(null);
  const [langue, setLangue] = useState<'fr' | 'ar'>('fr');

  useEffect(() => {
    const chargerLangue = async () => {
      const savedLang = await AsyncStorage.getItem('user_lang');
      if (savedLang === 'ar' || savedLang === 'fr') {
        setLangue(savedLang as 'fr' | 'ar');
      }
    };
    chargerLangue();
  }, []);

  const t = translations[langue];

  const SECTEURS_CONFIG = [
    { id: "tech", name: t.tech, sub: t.tech_sub, icon: "desktop-outline", color: "#3B82F6" },
    { id: "energy", name: t.energy, sub: t.energy_sub, icon: "flame-outline", color: "#F59E0B" },
    { id: "health", name: t.health, sub: t.health_sub, icon: "heart-outline", color: "#10B981" },
    { id: "btp", name: t.btp, sub: t.btp_sub, icon: "business-outline", color: "#6B7280" },
    { id: "agro", name: t.agro, sub: t.agro_sub, icon: "leaf-outline", color: "#84CC16" },
    { id: "logistics", name: t.logistics, sub: t.logistics_sub, icon: "bus-outline", color: "#6366F1" },
    { id: "finance", name: t.finance, sub: t.finance_sub, icon: "wallet-outline", color: "#A855F7" },
    { id: "tourism", name: t.tourism, sub: t.tourism_sub, icon: "airplane-outline", color: "#EF4444" },
  ];

  const renderCard = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.7} 
      onPress={() => { setSelectedSecteur(item); setModalVisible(true); }}
    >
      <View style={[styles.iconCircle, { backgroundColor: item.color + '15' }]}>
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
      <View style={styles.badgeCount}>
        <Text style={[styles.cardCount, { color: item.color }]}>{t.discover}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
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
          <TouchableOpacity style={styles.connectButton} onPress={() => router.push("/(tabs)/Profil")}>
            <Text style={styles.connectButtonText}>{t.login}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
        <View style={styles.pageInfo}>
          <Text style={[styles.pageTitle, { textAlign: langue === 'ar' ? 'right' : 'left' }]}>{t.secteursTitle}</Text>
          <Text style={[styles.pageSubtitle, { textAlign: langue === 'ar' ? 'right' : 'left' }]}>{t.secteursSubtitle}</Text>
        </View>

        <FlatList 
          data={SECTEURS_CONFIG} 
          renderItem={renderCard} 
          keyExtractor={(item) => item.id} 
          numColumns={2} 
          scrollEnabled={false} 
          columnWrapperStyle={styles.row} 
        />
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedSecteur && (
              <>
                <View style={[styles.modalHeader, { backgroundColor: selectedSecteur.color }]}>
                  <Ionicons name={selectedSecteur.icon} size={40} color="#FFF" />
                  <Text style={styles.modalTitle}>{selectedSecteur.name}</Text>
                </View>
                <View style={styles.subList}>
                  {selectedSecteur.sub.map((subName: string, i: number) => (
                    <TouchableOpacity 
                      key={i} 
                      style={[styles.subButton, { borderColor: selectedSecteur.color + '30' }]} 
                      onPress={() => {
                        setModalVisible(false);
                        // ENVOI DU SECTEUR ET DU SOUS-SECTEUR
                        router.push({
                          pathname: "/(tabs)/Offres",
                          params: { 
                            filter: subName,
                            secteurId: selectedSecteur.id 
                          } 
                        });
                      }}
                    >
                      <Text style={[styles.subButtonText, { color: selectedSecteur.color }]}>{subName}</Text>
                      <Ionicons name="chevron-forward" size={16} color={selectedSecteur.color} />
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.closeBtnTxt}>{t.cancel}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <View style={styles.menuContainer}>
        <View style={styles.menu}>
          {[
            { id: 'Accueil', label: t.home, icon: 'home-outline' },
            { id: 'Offres', label: t.job, icon: 'briefcase-outline' },
            { id: 'Secteurs', label: t.sect, icon: 'grid' },
            { id: 'Profil', label: t.prof, icon: 'person-outline' },
            { id: 'Paramet', label: t.sett, icon: 'settings-outline' },
          ].map((item) => {
            const isActive = item.id === 'Secteurs';
            return (
              <TouchableOpacity 
                key={item.id} 
                style={styles.menuItem} 
                onPress={() => router.push(`/(tabs)/${item.id}` as any)}
              >
                <Ionicons name={item.icon as any} size={22} color={isActive ? "#0A2540" : "#94A3B8"} />
                <Text style={[styles.menuText, { color: isActive ? "#0A2540" : "#94A3B8", fontWeight: isActive ? "900" : "600" }]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A2540" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: "#FFF", 
    paddingTop: 40, // RÉDUIT
    paddingBottom: 10, // RÉDUIT
    paddingHorizontal: 15,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 5
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  headerRight: { flexDirection: "row", alignItems: "center" },
  logoHeader: { width: 38, height: 38, resizeMode: 'contain' },
  headerText: { color: "#0A2540", fontSize: 18, fontWeight: "900", marginLeft: 8 },
  notifButton: { marginRight: 12, position: 'relative' },
  notifBadge: {
    position: 'absolute', top: 2, right: 0, width: 9, height: 9,
    backgroundColor: '#FF3B30', borderRadius: 5, borderWidth: 1.5, borderColor: '#FFF'
  },
  connectButton: { backgroundColor: "#0A2540", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22 },
  connectButtonText: { color: "#FFF", fontWeight: "bold", fontSize: 13 },
  pageInfo: { marginHorizontal: 25, marginTop: 25, marginBottom: 15 },
  pageTitle: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  pageSubtitle: { color: "#BBB", fontSize: 13, marginTop: 4 },
  row: { justifyContent: 'space-between', paddingHorizontal: 18 },
  card: { 
    backgroundColor: "#FFF", width: width * 0.41, borderRadius: 20, padding: 15, 
    marginBottom: 12, alignItems: "center", elevation: 3
  },
  iconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  cardName: { color: "#0A2540", fontSize: 11, fontWeight: "bold", textAlign: "center" },
  badgeCount: { marginTop: 6, backgroundColor: "#F1F5F9", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  cardCount: { fontSize: 8, fontWeight: "800" },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#FFF', width: '85%', borderRadius: 25, overflow: 'hidden' },
  modalHeader: { padding: 25, alignItems: 'center' },
  modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginTop: 10 },
  subList: { padding: 15 },
  subButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  subButtonText: { fontWeight: '700', fontSize: 13 },
  closeBtn: { paddingBottom: 15, alignItems: 'center' },
  closeBtnTxt: { color: '#94A3B8', fontWeight: 'bold' },
  menuContainer: { position: "absolute", bottom: 25, width: "100%", alignItems: "center" },
  menu: { 
    flexDirection: "row", justifyContent: "space-around", alignItems: 'center', 
    backgroundColor: "#FFF", width: "94%", borderRadius: 25, paddingVertical: 12, elevation: 12 
  },
  menuItem: { alignItems: "center", flex: 1 },
  menuText: { fontSize: 9, marginTop: 4 },
});