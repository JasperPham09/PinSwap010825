"use client"
// File: src/screens/LoginScreen.tsx
import type React from "react"
import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ActivityIndicator, Image } from "react-native"
import auth from '@react-native-firebase/auth';
import { db } from "../services/firebaseConfigApp"
import firestore from '@react-native-firebase/firestore'
import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"
import type { RootStackParamList } from "../@types/types"
import FirebaseStatus from "../components/FirebaseStatus"
import Ionicons from "react-native-vector-icons/Ionicons";

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [firebaseReady, setFirebaseReady] = useState(false)
  const navigation = useNavigation<LoginScreenNavigationProp>()

  const handleLogin = async () => {
    if (!firebaseReady) {
      Alert.alert("Lỗi", "Firebase chưa sẵn sàng. Vui lòng kiểm tra cấu hình!")
      return
    }

    if (!email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ email và mật khẩu!")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      Alert.alert("Lỗi", "Email không đúng định dạng!")
      return
    }

    setLoading(true)
    try {
      console.log("🔐 Attempting login...")
      await auth().signInWithEmailAndPassword(email, password);
      Alert.alert("Thành công", "Đăng nhập thành công!")
    } catch (error: any) {
      console.error("❌ Login error:", error)

      let errorMessage = "Đăng nhập thất bại!"

      if (error?.code) {
        switch (error.code) {
          case "auth/user-not-found":
            errorMessage = "Email không tồn tại!"
            break
          case "auth/wrong-password":
            errorMessage = "Sai mật khẩu!"
            break
          case "auth/invalid-email":
            errorMessage = "Email không hợp lệ!"
            break
          case "auth/too-many-requests":
            errorMessage = "Quá nhiều lần thử. Vui lòng thử lại sau!"
            break
          case "auth/network-request-failed":
            errorMessage = "Lỗi kết nối mạng!"
            break
          case "auth/invalid-credential":
            errorMessage = "Thông tin đăng nhập không hợp lệ!"
            break
          default:
            errorMessage = error.message || "Đăng nhập thất bại!"
        }
      }

      Alert.alert("Lỗi", errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logoText}>
          <Text style={{ color: "#F6E952" }}>PIN</Text>
          <Text style={{ color: "white" }}>SWAP</Text>
        </Text>
        <Text style={styles.subtitle}>Vì Một Hành Tinh Xanh</Text>

        {/* ✅ Firebase Status Component */}
        <FirebaseStatus onStatusChange={setFirebaseReady} />
      </View>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={(text) => setEmail(text.trim())}
        keyboardType="email-address"
        autoCapitalize="none"
        style={[styles.input, !firebaseReady && styles.inputDisabled]}
        editable={!loading && firebaseReady}
        placeholderTextColor="#999"
      />

      <TextInput
        placeholder="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={[styles.input, !firebaseReady && styles.inputDisabled]}
        editable={!loading && firebaseReady}
        placeholderTextColor="#999"
      />

      <TouchableOpacity
        style={[styles.loginButton, (loading || !firebaseReady) && styles.loginButtonDisabled]}
        onPress={handleLogin}
        disabled={loading || !firebaseReady}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.loginButtonText}>{firebaseReady ? "ĐĂNG NHẬP" : "HỆ THỐNG CHƯA SẴN SÀNG"}</Text>
        )}
      </TouchableOpacity>

      {!firebaseReady && (
        <View style={styles.helpContainer}>
          <Text style={styles.helpTitle}>LỖI HỆ THỐNG</Text>
          <Text style={styles.helpText}>Hệ thống PinSwap hiện tại đang gặp trục trặc. Vui lòng đăng nhập lại sau!</Text>
        </View>
      )}
      
      <Text style={styles.bottomText}>
        <Text style={{fontWeight: 'bold', fontSize: 15}}>
          or
        </Text>
      </Text>

      <View style={{marginLeft: 100, marginTop: 12, flexDirection: 'row', paddingHorizontal: 37, gap: 18}}>
      <TouchableOpacity
        // onPress={handleLogin}
        disabled={loading || !firebaseReady}
      >
        <Ionicons name="logo-facebook" size={35} color="#3b5998" />
      </TouchableOpacity>

      <TouchableOpacity
        // onPress={handleLogin}
        disabled={loading || !firebaseReady}
      >
        <Image source={require("../assets/images/google-logo.png")} style={styles.googlelogo}/>
      </TouchableOpacity>
      </View>

      <Text style={styles.bottomText}>
        Bạn chưa có tài khoản?{" "}
        <Text
          style={[styles.registerLink, !firebaseReady && styles.linkDisabled]}
          onPress={() => !loading && firebaseReady && navigation.navigate("Register")}
        >
          Vui lòng Đăng ký
        </Text>
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5E6",
    padding: 24,
  },
  header: {
    backgroundColor: "#2e7d32",
    borderBottomRightRadius: 50,
    borderBottomLeftRadius: 50,
    padding: 40,
    paddingBottom: 50,
    alignItems: "center",
    marginBottom: 50,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  logoText: {
    fontSize: 32,
    fontWeight: "bold",
  },
  subtitle: {
    marginTop: 10,
    color: "#F6E952",
    fontSize: 14,
    fontWeight: "500",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#2e7d32",
    borderRadius: 10,
    padding: 14,
    marginTop: 24,
    paddingHorizontal: 20,
    fontSize: 16,
  },
  inputDisabled: {
    backgroundColor: "#f5f5f5",
    borderColor: "#ccc",
    color: "#999",
  },
  loginButton: {
    backgroundColor: "#2e7d32",
    padding: 15,
    borderRadius: 20,
    marginTop: 30,
    alignItems: "center",
    minHeight: 50,
    justifyContent: "center",
  },
  loginButtonDisabled: {
    backgroundColor: "#8FA888",
  },
  loginButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  helpContainer: {
    backgroundColor: "#FFF3CD",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#FF9800",
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#856404",
    marginBottom: 5,
  },
  helpText: {
    fontSize: 12,
    color: "#856404",
    marginBottom: 2,
  },
  bottomText: {
    marginTop: 20,
    textAlign: "center",
    fontSize: 14,
    color: "#333",
  },
  registerLink: {
    fontWeight: "bold",
    textDecorationLine: "underline",
    color: "#2e7d32",
  },
  linkDisabled: {
    color: "#999",
    textDecorationLine: "none",
  },
  googlelogo: {
    width: 38,
    height: 38,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: "#fff",
  },
})

export default LoginScreen
