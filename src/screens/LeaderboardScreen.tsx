"use client"

import React, { useEffect, useState } from "react"
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image } from "react-native"
import { db } from "../services/firebaseConfigApp"
import { collection, getDocs, orderBy, query } from "@react-native-firebase/firestore"
import { useNavigation } from "@react-navigation/native"
import { ScrollView } from "react-native-gesture-handler"

interface LeaderboardUser {
  id: string
  rank: number
  name?: string
  title?: string
  points: number
  avatarURL?: string
}

const LeaderboardScreen: React.FC = () => {
  const navigation = useNavigation()
  const getTitleFromPoints = (maxPoints: number): string => {
  if (maxPoints > 600) return 'Tướng Quân Xanh';
  if (maxPoints > 350) return 'Thủ Lĩnh Môi Trường';
  if (maxPoints > 200) return 'Đội Trưởng Tái Chế';
  if (maxPoints > 125) return 'Bình Nhí Thu Gom';
  if (maxPoints > 75) return 'Tân Binh Xanh';
  return 'Người Dùng Mới';
};
  const [top3, setTop3] = useState<LeaderboardUser[]>([])
  const [others, setOthers] = useState<LeaderboardUser[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  
  const fetchLeaderboard = async () => {
    try {
      const usersCollection = collection(db, "users")
      const usersQuery = query(usersCollection, orderBy("maxPoints", "desc"))
      const snapshot = await getDocs(usersQuery)

      const users = snapshot.docs.map((doc: { data: () => any; id: any }, index: number) => {
      const data = doc.data()
      const maxPoints = data.maxPoints || 0
      return {
        id: doc.id,
        rank: index + 1,
        name: data.name,
        points: maxPoints,
        title: getTitleFromPoints(maxPoints),
        avatarURL: data.avatarURL || "",
      } as LeaderboardUser
    })

      setTop3(users.slice(0, 3))
      setOthers(users.slice(3))
    } catch (err) {
      console.error("Lỗi khi tải bảng xếp hạng:", err)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      await fetchLeaderboard()
      setLoading(false)
    }

    loadData()
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchLeaderboard()
    setRefreshing(false)
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#4C7744" />
        <Text style={styles.loadingText}>Đang tải bảng xếp hạng...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>BẢNG XẾP HẠNG</Text>
      </View>
      {/* Top 3 */}
      <View style={styles.top3Podium}>
        {/* Second Place */}
        {top3[1] && (
          <View style={[styles.podiumItem, styles.secondPlace]}>  
            <Text style={styles.rankLabel}>🥈</Text>
            {top3[1].avatarURL ? (
              <Image source={{ uri: top3[1].avatarURL }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder} />
            )}
            <Text style={styles.name}>{top3[1].name || "Ẩn danh"}</Text>
            <Text style={styles.tittle}>{top3[1].title}</Text>
            <Text style={styles.score}>{top3[1].points} điểm</Text>
          </View>
        )}

        {/* First Place */}
        {top3[0] && (
          <View style={[styles.podiumItem, styles.firstPlace]}>
            <Text style={styles.rankLabel}>🥇</Text>
            {top3[0].avatarURL ? (
              <Image source={{ uri: top3[0].avatarURL }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder} />
            )}
            <Text style={styles.name}>{top3[0].name || "Ẩn danh"}</Text>
            <Text style={styles.tittle}>{top3[0].title}</Text>
            <Text style={styles.score}>{top3[0].points} điểm</Text>
          </View>
        )}

        {/* Third Place */}
        {top3[2] && (
          <View style={[styles.podiumItem, styles.thirdPlace]}>
            <Text style={styles.rankLabel}>🥉</Text>
            {top3[2].avatarURL ? (
              <Image source={{ uri: top3[2].avatarURL }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder} />
            )}
            <Text style={styles.name}>{top3[2].name || "Ẩn danh"}</Text>
            <Text style={styles.tittle}>{top3[2].title}</Text>
            <Text style={styles.score}>{top3[2].points} điểm</Text>
          </View>
        )}
      </View>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, styles.rankColumn]}>Hạng</Text>
        <Text style={[styles.headerCell, styles.nameColumn]}>Tên</Text>
        <Text style={[styles.headerCell, styles.titleColumn]}>Chức danh</Text>
        <Text style={[styles.headerCell, styles.pointsColumn]}>Điểm</Text>
      </View>

      {/* List Users */}
      <FlatList
        data={others}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={[styles.cell, styles.rankColumn]}>{item.rank}</Text>
            <Text style={[styles.cell, styles.nameColumn]} numberOfLines={1}>
              {item.name || "Ẩn danh"}
            </Text>
            <Text style={[styles.cell, styles.titleColumn]} numberOfLines={1}>
              {item.title || "Người dùng"}
            </Text>
            <Text style={[styles.cell, styles.pointsColumn]}>{item.points}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có dữ liệu xếp hạng</Text>
          </View>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5E6",
    padding: 12,
  },
  header: {
    backgroundColor: "#2e7d32",
    padding: 10,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 35,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    width: "100%",
    marginTop: -15,
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 20,
    color: "white",
    letterSpacing: 1,
  },
    tittle: {
    fontSize: 12,
    textAlign: "center",
    // marginVertical: 20,
    color: "#000000ff",
    // letterSpacing: 1,
  },
  top3Podium: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 14,
    marginTop: 18,
    alignItems: "flex-end",
  },
  podiumItem: {
    alignItems: "center",
    width: 120,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  firstPlace: {
    transform: [{ translateY: -35 }],
    backgroundColor: "#fff9c4",
    borderWidth: 2,
    borderColor: "#ffd700",
  },
  secondPlace: {
    transform: [{ translateY: -20 }],
    backgroundColor: "#e3f2fd",
    borderWidth: 2,
    borderColor: "#c0c0c0",
  },
  thirdPlace: {
    transform: [{ translateY: -10 }],
    backgroundColor: "#fbe9e7",
    borderWidth: 2,
    borderColor: "#cd7f32",
  },
  rankLabel: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 6,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#fff",
    marginVertical: 6,
  },
  avatarImage: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    marginVertical: 6,
    borderWidth: 3,
    borderColor: "#fff",
  },
  name: {
    color: "#333",
    fontWeight: "bold",
    fontSize: 12,
    textAlign: "center",
  },
  score: {
    color: "#333",
    fontWeight: "bold",
    marginTop: 4,
    fontSize: 11,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2e7d32",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 5,
  },
  headerCell: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,  
    marginVertical: 3,
    borderRadius: 8,
    backgroundColor: "#fff",
    elevation: 3,
    shadowRadius: 20,
    shadowOpacity: 0.9,
  },
  cell: {
    textAlign: "center",
    fontSize: 14,
    color: "#333",
  },
  rankColumn: {
    flex: 1,
  },
  nameColumn: {
    flex: 2,
    fontSize: 12,
  },
  titleColumn: {
    flex: 2,
    fontSize: 12,
  },
  pointsColumn: {
    flex: 1.5,
  },
  emptyContainer: {
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
})

export default LeaderboardScreen
