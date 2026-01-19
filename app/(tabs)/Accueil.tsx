import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import MapView, { Marker } from "react-native-maps";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
// IMPORTATION AJOUTÉE POUR LA LANGUE
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- TYPES POUR TYPESCRIPT ---
type TranslationType = {
  search: string; login: string; home: string; job: string; 
  sect: string; prof: string; sett: string; wilaya: string; currentPos: string;
};

// --- DICTIONNAIRE DE TRADUCTION ---
const translations: Record<'fr' | 'ar', TranslationType> = {
  fr: { 
    search: "Poste ou mot-clé", login: "Se connecter", home: "Accueil", 
    job: "Offres", sect: "Secteurs", prof: "Profil", sett: "Paramètres",
    wilaya: "Wilaya sélectionnée", currentPos: "📍 Ma position actuelle" 
  },
  ar: { 
    search: "منصب عمل أو كلمة مفتاحية", login: "تسجيل الدخول", home: "الرئيسية", 
    job: "وظائف", sect: "قطاعات", prof: "ملف", sett: "إعدادات",
    wilaya: "الولاية المختارة", currentPos: "📍 موقعي الحالي" 
  },
};

// --- LISTE DES 58 WILAYAS ---
const algeriaWilayas = [
  { id: "00", name: "Ma position" },
  { id: "01", name: "Adrar", lat: 27.874, lng: -0.285 }, { id: "02", name: "Chlef", lat: 36.165, lng: 1.331 },
  { id: "03", name: "Laghouat", lat: 33.807, lng: 2.875 }, { id: "04", name: "Oum El Bouaghi", lat: 35.875, lng: 7.113 },
  { id: "05", name: "Batna", lat: 35.555, lng: 6.173 }, { id: "06", name: "Béjaïa", lat: 36.750, lng: 5.056 },
  { id: "07", name: "Biskra", lat: 34.850, lng: 5.733 }, { id: "08", name: "Béchar", lat: 31.616, lng: -2.216 },
  { id: "09", name: "Blida", lat: 36.475, lng: 2.825 }, { id: "10", name: "Bouira", lat: 36.374, lng: 3.899 },
  { id: "11", name: "Tamanrasset", lat: 22.785, lng: 5.522 }, { id: "12", name: "Tébessa", lat: 35.404, lng: 8.124 },
  { id: "13", name: "Tlemcen", lat: 34.880, lng: -1.316 }, { id: "14", name: "Tiaret", lat: 35.370, lng: 1.321 },
  { id: "15", name: "Tizi Ouzou", lat: 36.716, lng: 4.050 }, { id: "16", name: "Alger", lat: 36.753, lng: 3.058 },
  { id: "17", name: "Djelfa", lat: 34.674, lng: 3.259 }, { id: "18", name: "Jijel", lat: 36.817, lng: 5.766 },
  { id: "19", name: "Sétif", lat: 36.191, lng: 5.413 }, { id: "20", name: "Saïda", lat: 34.830, lng: 0.150 },
  { id: "21", name: "Skikda", lat: 36.879, lng: 6.906 }, { id: "22", name: "Sidi Bel Abbès", lat: 35.202, lng: -0.629 },
  { id: "23", name: "Annaba", lat: 36.900, lng: 7.766 }, { id: "24", name: "Guelma", lat: 36.466, lng: 7.433 },
  { id: "25", name: "Constantine", lat: 36.365, lng: 6.614 }, { id: "26", name: "Médéa", lat: 36.264, lng: 2.753 },
  { id: "27", name: "Mostaganem", lat: 35.933, lng: 0.089 }, { id: "28", name: "M'Sila", lat: 35.707, lng: 4.541 },
  { id: "29", name: "Mascara", lat: 35.396, lng: 0.140 }, { id: "30", name: "Ouargla", lat: 31.950, lng: 5.326 },
  { id: "31", name: "Oran", lat: 35.697, lng: -0.630 }, { id: "32", name: "El Bayadh", lat: 33.683, lng: 1.016 },
  { id: "33", name: "Illizi", lat: 26.483, lng: 8.466 }, { id: "34", name: "Bordj Bou Arreridj", lat: 36.083, lng: 4.767 },
  { id: "35", name: "Boumerdès", lat: 36.770, lng: 3.480 }, { id: "36", name: "El Tarf", lat: 36.767, lng: 8.317 },
  { id: "37", name: "Tindouf", lat: 27.685, lng: -8.130 }, { id: "38", name: "Tissemsilt", lat: 35.607, lng: 1.810 },
  { id: "39", name: "El Oued", lat: 33.367, lng: 6.867 }, { id: "40", name: "Khenchela", lat: 35.433, lng: 7.133 },
  { id: "41", name: "Souk Ahras", lat: 36.286, lng: 7.951 }, { id: "42", name: "Tipaza", lat: 36.589, lng: 2.447 },
  { id: "43", name: "Mila", lat: 36.450, lng: 6.266 }, { id: "44", name: "Aïn Defla", lat: 36.266, lng: 1.954 },
  { id: "45", name: "Naâma", lat: 33.266, lng: -0.266 }, { id: "46", name: "Aïn Témouchent", lat: 35.296, lng: -1.144 },
  { id: "47", name: "Ghardaïa", lat: 32.490, lng: 3.670 }, { id: "48", name: "Relizane", lat: 35.736, lng: 0.555 },
  { id: "49", name: "El M'Ghair", lat: 33.948, lng: 5.923 }, { id: "50", name: "El Meniaa", lat: 30.584, lng: 2.864 },
  { id: "51", name: "Ouled Djellal", lat: 34.423, lng: 5.066 }, { id: "52", name: "Bordj Baji Mokhtar", lat: 21.328, lng: 0.954 },
  { id: "53", name: "Béni Abbès", lat: 30.133, lng: -2.166 }, { id: "54", name: "Timimoun", lat: 29.263, lng: 0.231 },
  { id: "55", name: "Touggourt", lat: 33.100, lng: 6.066 }, { id: "56", name: "Djanet", lat: 24.555, lng: 9.485 },
  { id: "57", name: "In Salah", lat: 27.194, lng: 2.481 }, { id: "58", name: "In Guezzam", lat: 19.574, lng: 5.769 },
];

export default function Accueil() {
  const router = useRouter();
  const [langue, setLangue] = useState<'fr' | 'ar'>('fr'); 
  const [selectedCity, setSelectedCity] = useState("Alger");
  const [region, setRegion] = useState({
    latitude: 36.753,
    longitude: 3.058,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });

  const t = translations[langue];

  // --- EFFET POUR CHARGER LA LANGUE ET LA LOCALISATION ---
  useEffect(() => {
    const initApp = async () => {
      // 1. Charger la langue sauvegardée
      const savedLang = await AsyncStorage.getItem('user_lang');
      if (savedLang === 'ar' || savedLang === 'fr') {
        setLangue(savedLang as 'fr' | 'ar');
      }
      // 2. Activer la localisation
      activerLocalisation();
    };
    initApp();
  }, []);

  const activerLocalisation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    setRegion({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
    setSelectedCity("Ma position");
  };

  const handleCityChange = (cityName: string) => {
    if (cityName === "Ma position") {
      activerLocalisation();
    } else {
      setSelectedCity(cityName);
      const cityData = algeriaWilayas.find((v) => v.name === cityName);
      if (cityData && 'lat' in cityData) {
        setRegion({
          latitude: cityData.lat as number,
          longitude: cityData.lng as number,
          latitudeDelta: 0.3,
          longitudeDelta: 0.3,
        });
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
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
            <TouchableOpacity style={styles.connectButton} onPress={() => router.push("/Profil")}>
              <Text style={styles.connectButtonText}>{t.login}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* RECHERCHE */}
        <View style={styles.searchSection}>
          <TextInput
            style={[styles.inputSearch, { textAlign: langue === 'ar' ? 'right' : 'left' }]}
            placeholder={t.search}
            placeholderTextColor="#999"
          />
          
          <View style={styles.pickerContainer}>
            <Text style={[styles.pickerLabel, { textAlign: langue === 'ar' ? 'right' : 'left' }]}>
              {t.wilaya}
            </Text>
            <Picker
              selectedValue={selectedCity}
              onValueChange={(val) => handleCityChange(val)}
              style={styles.picker}
            >
              {algeriaWilayas.map((v) => (
                <Picker.Item 
                  key={v.id} 
                  label={v.id === "00" ? t.currentPos : `${v.id} - ${v.name}`} 
                  value={v.name} 
                  color={v.id === "00" ? "#007AFF" : "#000"} 
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* MAP */}
        <View style={styles.mapWrapper}>
          <MapView style={styles.map} region={region} showsUserLocation={true}>
            <Marker coordinate={{ latitude: region.latitude, longitude: region.longitude }} />
          </MapView>
        </View>
      </ScrollView>

      {/* NAV BAR */}
      {/* NAV BAR */}
      <View style={styles.navBarContainer}>
        <View style={styles.navBar}>
          {/* Accueil */}
          <TouchableOpacity style={styles.navItem} onPress={() => router.push("/Accueil")}>
            <Ionicons name="home" size={24} color="#0A2540" />
            <Text style={styles.navText}>{t.home}</Text>
          </TouchableOpacity>

          {/* Offres */}
          <TouchableOpacity style={styles.navItem} onPress={() => router.push("/Offres")}>
            <Ionicons name="briefcase-outline" size={24} color="#0A2540" />
            <Text style={styles.navText}>{t.job}</Text>
          </TouchableOpacity>

          {/* Secteurs (Ajouté) */}
          <TouchableOpacity style={styles.navItem} onPress={() => router.push("/Secteurs")}>
            <Ionicons name="list-outline" size={24} color="#0A2540" />
            <Text style={styles.navText}>{t.sect}</Text>
          </TouchableOpacity>

          {/* Profil */}
          <TouchableOpacity style={styles.navItem} onPress={() => router.push("/Profil")}>
            <Ionicons name="person-outline" size={24} color="#0A2540" />
            <Text style={styles.navText}>{t.prof}</Text>
          </TouchableOpacity>

          {/* Paramètres (Ajouté) */}
          <TouchableOpacity style={styles.navItem} onPress={() => router.push("/Paramet")}>
            <Ionicons name="settings-outline" size={24} color="#0A2540" />
            <Text style={styles.navText}>{t.sett}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A2540" },
  scrollContent: { paddingBottom: 130 },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: "#FFF", paddingTop: 45, paddingBottom: 15, paddingHorizontal: 15,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  headerRight: { flexDirection: "row", alignItems: "center" },
  logoHeader: { width: 42, height: 42, resizeMode: 'contain' }, 
  headerText: { color: "#0A2540", fontSize: 19, fontWeight: "900", marginLeft: 8 },
  notifButton: { marginRight: 15, position: 'relative' },
  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 0,
    width: 10,
    height: 10,
    backgroundColor: '#FF3B30',
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  connectButton: { backgroundColor: "#0A2540", paddingHorizontal: 18, paddingVertical: 11, borderRadius: 22 },
  connectButtonText: { color: "#FFF", fontWeight: "bold", fontSize: 13 },
  searchSection: { paddingHorizontal: 20, marginTop: 15 },
  inputSearch: { backgroundColor: "#FFF", height: 50, borderRadius: 15, paddingHorizontal: 20, fontSize: 15, marginBottom: 12 },
  pickerContainer: { backgroundColor: "#FFF", borderRadius: 15, height: 85, justifyContent: "center", paddingHorizontal: 10 },
  pickerLabel: { fontSize: 11, color: "#666", marginLeft: 15, fontWeight: "600" },
  picker: { width: "100%" },
  mapWrapper: { width: "92%", height: 380, alignSelf: "center", marginTop: 15, borderRadius: 35, overflow: "hidden", borderWidth: 2, borderColor: "white" },
  map: { flex: 1 },
  navBarContainer: { position: "absolute", bottom: 25, width: "100%", alignItems: "center" },
  navBar: { flexDirection: "row", backgroundColor: "#FFF", width: "94%", paddingVertical: 12, borderRadius: 25, justifyContent: "space-around", elevation: 10 },
  navItem: { alignItems: "center" },
  navText: { fontSize: 9, color: "#0A2540", marginTop: 4, fontWeight: "700" },
});