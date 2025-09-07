"use client";

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import firestore, { FirebaseFirestoreTypes } from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import { useRoute, useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../@types/types";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "ChatScreen">;

type RouteParams = {
  ChatScreen: {
    userId: string;
  };
};

interface Message {
  id: string;
  text: string;
  senderId: string;
  receiverId: string;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

const ChatScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<NavigationProp>();
  const { userId } = route.params;
  const currentUser = auth().currentUser;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    // Lấy thông tin người bạn đang chat
    const unsubUser = firestore()
      .collection("users")
      .doc(userId)
      .onSnapshot((doc) => {
        setUserInfo(doc.data());
      });

    // Lấy tin nhắn
    const unsubMessages = firestore()
      .collection("chats")
      .doc(getChatId(currentUser?.uid, userId))
      .collection("messages")
      .orderBy("createdAt", "asc")
      .onSnapshot((snapshot) => {
        const list: Message[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Message, "id">),
        }));
        setMessages(list);
      });

    return () => {
      unsubUser();
      unsubMessages();
    };
  }, [userId]);

  const getChatId = (uid1: string | undefined, uid2: string) => {
    return uid1 && uid2 ? [uid1, uid2].sort().join("_") : "";
  };

  const sendMessage = async () => {
    if (!input.trim() || !currentUser) return;

    await firestore()
      .collection("chats")
      .doc(getChatId(currentUser.uid, userId))
      .collection("messages")
      .add({
        text: input,
        senderId: currentUser.uid,
        receiverId: userId,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

    setInput("");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Image
          source={userInfo?.avatarURL ? { uri: userInfo?.avatarURL} : require("../assets/images/avt.png")}
          style={styles.avatar}
        />
        <TouchableOpacity onPress={() => navigation.navigate("UserProfile", { userId: userId })}>
            <Text style={styles.username}>{userInfo?.name || "Ẩn danh"}</Text>
        </TouchableOpacity>
      </View>

      {/* Danh sách tin nhắn */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.message,
              item.senderId === currentUser?.uid
                ? styles.myMessage
                : styles.theirMessage,
            ]}
          >
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        )}
        contentContainerStyle={{ padding: 10 }}
      />

      {/* Ô nhập chat */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Nhập tin nhắn..."
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendButton}>
          <Ionicons name="send" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4CAF50",
    padding: 12,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, marginHorizontal: 8 },
  username: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  message: {
    padding: 10,
    borderRadius: 10,
    marginVertical: 4,
    maxWidth: "70%",
  },
  myMessage: {
    backgroundColor: "#DCF8C6",
    alignSelf: "flex-end",
  },
  theirMessage: {
    backgroundColor: "#fff",
    alignSelf: "flex-start",
  },
  messageText: { fontSize: 15 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    padding: 10,
    backgroundColor: "#f1f1f1",
    borderRadius: 20,
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 20,
  },
});

export default ChatScreen;
