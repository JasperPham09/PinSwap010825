import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";

// Dữ liệu giả lập thư đến
const MOCK_MESSAGES = [
  {
    id: "1",
    senderName: "Admin PinSwap",
    avatarURL: "https://i.imgur.com/4ZQZ4Zy.png",
    title: "Chào mừng bạn đến với PinSwap!",
    message: "Hãy bắt đầu hành trình bảo vệ môi trường cùng chúng tôi.",
    time: "Hôm nay",
  },
  {
    id: "2",
    senderName: "Ngọc Mai",
    avatarURL: "https://i.imgur.com/4ZQZ4Zy.png",
    title: "Lời mời kết bạn",
    message: "Ngọc Mai đã gửi cho bạn một lời mời kết bạn.",
    time: "1 giờ trước",
  },
  {
    id: "3",
    senderName: "Trung Kiên",
    avatarURL: "https://i.imgur.com/4ZQZ4Zy.png",
    title: "Yêu cầu đổi quà",
    message: "Bạn có thể xác nhận yêu cầu đổi quà từ Trung Kiên.",
    time: "2 ngày trước",
  },
];

const InboxScreen = () => {
  const navigation = useNavigation();
  const [messages, setMessages] = useState(MOCK_MESSAGES);

  const renderItem = ({ item }: { item: typeof MOCK_MESSAGES[0] }) => (
    <View style={styles.messageItem}>
      <Image source={{ uri: item.avatarURL }} style={styles.avatar} />
      <View style={{ flex: 1 }}>
        <Text style={styles.sender}>{item.senderName}</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#2e7d32" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hộp thư đến</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Danh sách thư */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Chưa có thư nào được gửi đến.</Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E8F5E9",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2e7d32",
  },
  messageItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "flex-start",
    elevation: 2,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
    marginTop: 4,
  },
  sender: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#2e7d32",
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
  },
  message: {
    fontSize: 14,
    color: "#333",
    marginTop: 2,
  },
  time: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    marginTop: 30,
    fontSize: 15,
  },
});

export default InboxScreen;
