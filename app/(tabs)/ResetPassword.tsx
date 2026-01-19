import React, { useState } from "react";
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  StatusBar, Alert, ActivityIndicator, Image, KeyboardAvoidingView, Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { auth } from "../../src/config/Firebase";
import { sendPasswordResetEmail } from "firebase/auth";

export default function ResetPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email) {
      return Alert.alert("Attention", "Veuillez saisir votre adresse email.");
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert(
        "Succès",
        "Un lien de réinitialisation a été envoyé à votre adresse email.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error: any) {
      console.log(error.code);
      let errorMessage = "Une erreur est survenue.";
      if (error.code === "auth/user-not-found") {
        errorMessage = "Aucun utilisateur trouvé avec cet email.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Adresse email non valide.";
      }
      Alert.alert("Erreur", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0A2540" />
      
      {/* BOUTON RETOUR */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={28} color="#FFF" />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-open-outline" size={50} color="#20B2AA" />
          </View>
        </View>

        <Text style={styles.title}>Mot de passe oublié ?</Text>
        <Text style={styles.subtitle}>
          Entrez votre email ci-dessous pour recevoir un lien de réinitialisation.
        </Text>

        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color="#94A3B8" style={styles.inputIcon} />
          <TextInput
            placeholder="Votre adresse email"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <TouchableOpacity 
          style={styles.mainBtn} 
          onPress={handleReset}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.mainBtnText}>Envoyer le lien</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>Retour à la connexion</Text>
        </TouchableOpacity>
      </View>

      {/* DÉCO BAS DE PAGE */}
      <View style={styles.footerInfo}>
        <Image 
          source={require("../../assets/images/logo_JobRadar.png")} 
          style={styles.footerLogo} 
        />
        <Text style={styles.footerText}>Sécurité JobRadar</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A2540",
  },
  backButton: {
    marginTop: 50,
    marginLeft: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -50,
  },
  iconContainer: {
    marginBottom: 30,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(32, 178, 170, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(32, 178, 170, 0.3)",
  },
  title: {
    color: "#FFF",
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 40,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    paddingHorizontal: 15,
    height: 60,
    width: "100%",
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: "#FFF",
    fontSize: 16,
  },
  mainBtn: {
    backgroundColor: "#20B2AA",
    height: 55,
    borderRadius: 15,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#20B2AA",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  mainBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  cancelBtn: {
    marginTop: 20,
    padding: 10,
  },
  cancelBtnText: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "600",
  },
  footerInfo: {
    alignItems: "center",
    marginBottom: 40,
  },
  footerLogo: {
    width: 30,
    height: 30,
    opacity: 0.5,
    marginBottom: 5,
  },
  footerText: {
    color: "rgba(148, 163, 184, 0.5)",
    fontSize: 12,
    fontWeight: "500",
  },
});