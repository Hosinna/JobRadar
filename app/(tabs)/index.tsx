import { Ionicons } from '@expo/vector-icons';
import React, { useState } from "react";
import { Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
// IMPORTATION AJOUTÉE
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SelectionLangue() {
  const router = useRouter();
  const [langueChoisie, setLangueChoisie] = useState<string | null>(null);

  // FONCTION AJOUTÉE POUR SAUVEGARDER ET NAVIGUER
  const confirmerEtNaviguer = async () => {
    if (langueChoisie) {
      try {
        await AsyncStorage.setItem('user_lang', langueChoisie);
        router.push("/(tabs)/Accueil");
      } catch (error) {
        console.error("Erreur de sauvegarde :", error);
        // Au cas où le stockage échoue, on navigue quand même
        router.push("/(tabs)/Accueil");
      }
    }
  };

  const getButtonText = () => {
    if (langueChoisie === 'ar') return "استمرار";
    if (langueChoisie === 'en') return "Continue";
    return "Continuer";
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* PARTIE HAUTE (Blanche) */}
      <View style={styles.topSection}>
        <Image
          source={require("../../assets/images/logo_JobRadar.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.description}>
          {langueChoisie === 'ar' ? "رادارك الذكي لرصد فرص العمل" : 
           langueChoisie === 'en' ? "Your intelligent radar for spotting job opportunities" :
           "Votre radar intelligent pour repérer les opportunités d'emploi"}
        </Text>
      </View>

      {/* PARTIE BASSE (Bleue) */}
      <View style={styles.bottomSection}>
        {!langueChoisie ? (
          <View style={styles.fullWidth}>
            <Text style={styles.titleSelection}>Sélectionnez votre langue</Text>
            
            <View style={styles.langContainer}>
              <TouchableOpacity style={styles.minimalButton} onPress={() => setLangueChoisie('fr')}>
                <Text style={styles.minimalButtonText}>Français</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.minimalButton} onPress={() => setLangueChoisie('en')}>
                <Text style={styles.minimalButtonText}>English</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.minimalButton} onPress={() => setLangueChoisie('ar')}>
                <Text style={styles.minimalButtonText}>العربية</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.confirmWrapper}>
            <View style={styles.textGroup}>
              <Text style={styles.readyTitleSmall}>
                {langueChoisie === 'ar' ? "مستعد لاكتشاف" : "Prêt à découvrir"}
              </Text>
              <Text style={styles.readyTitleSmall}>
                {langueChoisie === 'ar' ? "وظيفتك القادمة ؟" : "votre prochain job ?"}
              </Text>
            </View>

            <TouchableOpacity 
              style={styles.whiteBtnSmall}
              onPress={confirmerEtNaviguer} // FONCTION MODIFIÉE ICI
            >
              <Text style={styles.whiteBtnTextSmall}>{getButtonText()}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A2540" },
  
  topSection: {
    flex: 0.5, 
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 80, 
    borderBottomRightRadius: 80,
    paddingHorizontal: 40,
  },
  logo: { 
    width: 170, 
    height: 170, 
    marginBottom: 10 
  },
  description: {
    fontSize: 16,
    color: "#0A2540",
    textAlign: "center",
    lineHeight: 22,
    fontWeight: "600",
  },

  bottomSection: {
    flex: 0.5,
    paddingHorizontal: 50,
    justifyContent: "center",
  },
  fullWidth: { width: "100%" },
  titleSelection: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 25,
  },
  langContainer: { gap: 10 },
  minimalButton: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  minimalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  confirmWrapper: {
    flex: 0.7,
    justifyContent: "center",
    alignItems: "center",
    gap: 40,
  },
  textGroup: { 
    alignItems: "center",
    width: '100%',
  },
  readyTitleSmall: { 
    fontSize: 25, 
    color: "#FFFFFF", 
    fontWeight: "800", 
    textAlign: 'center',
    lineHeight: 28,
  },
  
  whiteBtnSmall: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    borderRadius: 12,
    width: "85%",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  whiteBtnTextSmall: {
    color: "#0A2540",
    fontSize: 17,
    fontWeight: "800",
  },
});