"use client";

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Alert,
  Dimensions,
} from "react-native";
import {
  useRoute,
  useNavigation,
  RouteProp,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import Ionicons from "react-native-vector-icons/Ionicons";
import PostItem from "../components/PostItem";
import type { RootStackParamList } from "../@types/types";

const screenWidth = Dimensions.get("window").width;

// 📌 Type cho route & navigation
type UserProfileRouteProp = RouteProp<RootStackParamList, "UserProfile">;
type UserProfileNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "UserProfile"
>;

const UserProfileScreen = () => {
  const route = useRoute<UserProfileRouteProp>();
  const navigation = useNavigation<UserProfileNavigationProp>();
  const { userId } = route.params || {};
  const currentUser = auth().currentUser;

  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);

  // Separator component moved outside useEffect
  const Separator = () => (
    <View style={styles.separator} />
  );

  useEffect(() => {
    if (!userId) {
      Alert.alert("Lỗi", "Không tìm thấy thông tin người dùng");
      navigation.goBack();
      return;
    }

    const unsubscribeUser = firestore()
      .collection("users")
      .doc(userId)
      .onSnapshot((doc) => {
        if (doc.exists()) {
          setUserData(doc.data());
        }
      });

    const unsubscribePosts = firestore()
      .collection("posts")
      .where("userId", "==", userId)
      .orderBy("createdAt", "desc")
      .onSnapshot((snapshot) => {
        const postList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPosts(postList);
        setLoading(false);
      });

    return () => {
      unsubscribeUser();
      unsubscribePosts();
    };
  }, [userId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={{ marginTop: 10, color: "#555" }}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <FlatList
      ListHeaderComponent={
        <View>
          {/* Ảnh bìa */}
          <View style={styles.coverContainer}>
            <View style={styles.header}>
            {/* <Image
              source={{
                uri:
                  userData?.coverURL ||
                  "https://via.placeholder.com/400x200",
              }}
              style={styles.coverImage}
            /> */}
            </View>
            {/* Nút quay lại */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <Image
                source={
                  userData?.avatarURL
                  ? { uri: userData.avatarURL } : require("../assets/images/avt.png")}
                style={styles.avatar}
              />
            </View>
          </View>

          {/* Thông tin */}
          <View style={styles.infoContainer}>
            <Text style={styles.name}>
              {userData?.name || "Người dùng"}
            </Text>
            <Text style={styles.title}>{userData?.title || "Người Dùng Mới"}</Text>
            {userData?.role && (
              <Text style={styles.role}>{userData.role}</Text>
            )}
            {userData?.email && (
              <Text style={styles.email}>{userData.email}</Text>
            )}

            <Separator />

                        {/* Nút Kết bạn & Theo dõi */}
            <View style={styles.actionButtonsRow}>
            <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: "#2E7D32" }]}
                onPress={() => Alert.alert("Kết bạn", "Đã gửi yêu cầu kết bạn")}
            >
                <Text style={styles.actionButtonText}>Kết bạn</Text>
            </TouchableOpacity>

           <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: "#53a9dbff" }]}
              onPress={() =>
                navigation.navigate("ChatScreen", {
                  userId,
                  userName: userData?.name || "Người dùng",
                  userAvatar: userData?.avatarURL,
                })
              }
            >
                <Text style={styles.actionButtonText}>Nhắn tin</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#FFA000" }]}
                onPress={() => Alert.alert("Theo dõi", "Đã theo dõi người này")}
            >
                <Text style={styles.actionButtonText}>Theo dõi</Text>
            </TouchableOpacity>
            </View>

            <Separator />

            {/* Thống kê */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>
                  {userData?.maxPoints || 0}
                </Text>
                <Text style={styles.statLabel}>Điểm Cao Nhất</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>
                  {userData?.followers?.length || 0}
                </Text>
                <Text style={styles.statLabel}>Người Theo Dõi</Text>
              </View>
            </View>

            {/* Nút chỉnh sửa */}
            {/* {currentUser?.uid === userId && (
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate("ProfileScreen")}
              >
                <Ionicons name="pencil" size={18} color="#fff" />
                <Text style={styles.editButtonText}>Chỉnh sửa hồ sơ</Text>
              </TouchableOpacity>
            )} */}
          </View>

            <Separator />

          {/* Tiêu đề bài viết */}
          <View style={styles.sectionHeader}>
            <Ionicons
              name="document-text-outline"
              size={18}
              color="#2E7D32"
            />
            <Text style={styles.sectionTitle}>Bài viết</Text>
          </View>
        </View>
      }
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <PostItem
          id={item.id}
          userId={item.userId}
          name={item.name}
          content={item.content}
          createdAt={item.createdAt}
          likes={item.likes?.length || 0}
          likedBy={item.likedBy || []}
          comments={item.comments || []}
          caption={item.caption}
          imageURL={item.image}
        />
      )}
      ListEmptyComponent={
        <View style={{ alignItems: "center", marginTop: 20 }}>
          <Text style={{ color: "#888" }}>Chưa có bài viết nào</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#2e7d32",
    padding: 10,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    height: 120,
  },
  coverContainer: {
    position: "relative",
    backgroundColor: "#ccc",
  },
  separator: {
  height: 1,
  width: "90%",
  backgroundColor: "#ccc",
  alignSelf: "center",
  marginVertical: 10,
  borderRadius: 1,
},
  coverImage: {
    width: screenWidth,
    height: 180,
  },
  backButton: {
    position: "absolute",
    top: 15,
    left: 15,
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 6,
    borderRadius: 20,
  },
  avatarContainer: {
    position: "absolute",
    bottom: -60,
    marginBottom: 10,       // nâng lên/ xuống tuỳ vị trí
    left: 145,         // điều chỉnh vị trí trái/phải
    width: 120,        // tăng kích thước
    height: 120,       // tăng kích thước
    borderRadius: 60,  // = width/2 để thành hình tròn
    borderWidth: 3,
    borderColor: "#fff",
    overflow: "hidden",
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 50,
    resizeMode: "cover",
  },
  infoContainer: {
    marginTop: 60,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  name: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#333",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2e7d32",
  },
  role: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  email: {
    fontSize: 13,
    color: "#888",
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    marginTop: 12,
    width: "100%",
  },
  statBox: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2E7D32",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2E7D32",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 14,
  },
  editButtonText: {
    color: "#fff",
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "bold",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2E7D32",
    marginLeft: 6,
  },
  actionButtonsRow: {
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  marginVertical: 10,
  gap: 15,
},
actionButton: {
  paddingVertical: 8,
  paddingHorizontal: 20,
  borderRadius: 20,
},
actionButtonText: {
  color: "#fff",
  fontWeight: "bold",
  fontSize: 14,
},
});

export default UserProfileScreen;
