"use client"

import type React from "react"
import { useEffect, useState } from "react"
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  Modal,
  FlatList,
  Image,
  ActivityIndicator,
} from "react-native"
import Ionicons from "react-native-vector-icons/Ionicons"
import { useNavigation } from "@react-navigation/native"
import firestore from "@react-native-firebase/firestore"
import mapAlternativesData from "../docs/map-alternatives-comparison.json"

interface CollectionPoint {
  info: string
  id: string
  name: string
  address: string
  phone?: string
  hours: string
  coordinates: {
    lat: number
    lng: number
  }
}

interface MapAlternative {
  id: string
  name: string
  urlTemplate: string
  icon: string
  color: string
  cost: string
  setup: string
  image?: string
}

const MapScreen: React.FC = () => {
  const navigation = useNavigation()
  const [selectedPoint, setSelectedPoint] = useState<CollectionPoint | null>(null)
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedMap, setSelectedMap] = useState<string | null>(null)
  const [collectionPoints, setCollectionPoints] = useState<CollectionPoint[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const mapAlternatives: MapAlternative[] = mapAlternativesData.options.map((item: any) => ({
    ...item,
    cost: item.cost ?? "",
  }))

  const fetchLocations = async (userLat: number, userLng: number) => {
    setIsLoading(true)
    try {
      const snapshot = await firestore().collection("locations").get()
      let data: CollectionPoint[] = []

      snapshot.forEach((doc) => {
        const point = doc.data()
        const id = doc.id

        if (
          point.coordinates &&
          typeof point.coordinates.lat === "number" &&
          typeof point.coordinates.lng === "number"
        ) {
          const newPoint: CollectionPoint = {
            ...(point as CollectionPoint),
            id,
          }
          data.push(newPoint)
        } else {
          console.warn(`❗Thiếu hoặc sai tọa độ ở document ${id}`)
        }
      })

      setCollectionPoints(data)
    } catch (error) {
      console.error("Lỗi khi lấy điểm thu gom:", error)
      Alert.alert("Lỗi", "Không thể tải danh sách điểm thu gom")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations(0, 0)
  }, [])

  const openMapDirectly = (mapApp: MapAlternative) => {
    if (collectionPoints.length === 0) {
      Alert.alert("Thông báo", "Không có điểm thu gom nào để hiển thị trên bản đồ.")
      return
    }
    const targetLat = collectionPoints[0]?.coordinates.lat || 10.762622
    const targetLng = collectionPoints[0]?.coordinates.lng || 106.660172

    const url = mapApp.urlTemplate
      .replace("{lat}", targetLat.toString())
      .replace("{lng}", targetLng.toString())

    Linking.openURL(url).catch(() => {
      Alert.alert("Lỗi", `Không thể mở ${mapApp.name}. Vui lòng đảm bảo ứng dụng đã được cài đặt.`)
    })
  }

  const openInMaps = (point: CollectionPoint) => {
    setSelectedPoint(point)
    setModalVisible(true)
  }

  const handleConfirm = () => {
    setModalVisible(false)
    if (!selectedMap || !selectedPoint) return

    const { lat, lng } = selectedPoint.coordinates
    const selected = mapAlternatives.find((item) => item.id === selectedMap)
    if (!selected) return

    const url = selected.urlTemplate.replace("{lat}", lat.toString()).replace("{lng}", lng.toString())

    Linking.openURL(url).catch(() => {
      Alert.alert("Lỗi", "Không thể mở ứng dụng bản đồ. Vui lòng đảm bảo ứng dụng đã được cài đặt.")
    })
  }

  const callPhone = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert("Lỗi", "Không thể thực hiện cuộc gọi.")
    })
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ✅ Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>ĐIỂM THU GOM PIN</Text>
          <Text style={styles.headerSubtitle}>Tìm điểm thu gom gần bạn nhất</Text>
        </View>

        {/* ✅ Map alternatives grid */}
        <View style={styles.mapAlternatives}>
          <Text style={styles.alternativesTitle}>📱 Xem trên bản đồ:</Text>
          <View style={styles.mapGrid}>
            {mapAlternatives.map((mapApp) => (
              <TouchableOpacity key={mapApp.id} style={styles.mapGridItem} onPress={() => openMapDirectly(mapApp)}>
                {mapApp.image ? (
                  <Image
                    source={{ uri: mapApp.image }}
                    style={{ width: 36, height: 36, marginBottom: 4, borderRadius: 8, backgroundColor: "#fff" }}
                    resizeMode="contain"
                  />
                ) : (
                  <Ionicons name={mapApp.icon as any} size={28} color={mapApp.color} />
                )}
                <Text style={styles.mapGridText}>{mapApp.name}</Text>
                <Text style={styles.mapGridSubtext}>{mapApp.cost}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ✅ Danh sách điểm thu gom */}
        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>📍 Địa điểm thu gom pin cũ</Text>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2e7d32" />
              <Text style={styles.loadingText}>Đang tải điểm thu gom...</Text>
            </View>
          ) : collectionPoints.length > 0 ? (
            <FlatList
              data={collectionPoints}
              keyExtractor={(item: { id: any }) => item.id}
              renderItem={({ item: point }: { item: CollectionPoint }) => (
                <TouchableOpacity
                  style={[styles.pointCard, selectedPoint?.id === point.id && styles.pointCardSelected]}
                  onPress={() => setSelectedPoint(point)}
                >
                  <View style={styles.pointHeader}>
                    <View style={styles.pointInfo}>
                      <Text style={styles.pointName}>{point.name || "Chưa xác định"}</Text>
                      <Text style={styles.pointDistance}>{" "}-------------------------------------------------------</Text>
                    </View>
                    <View style={styles.pointActions}>
                      <TouchableOpacity style={styles.actionButton} onPress={() => openInMaps(point)}>
                        <Ionicons name="map-outline" size={20} color="#2e7d32" />
                      </TouchableOpacity>
                      {point.phone && (
                        <TouchableOpacity style={styles.actionButton} onPress={() => callPhone(point.phone!)}>
                          <Ionicons name="call-outline" size={20} color="#2e7d32" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  <Text style={styles.pointAddress}>📍 {point.address || "Chưa xác định"}</Text>
                  <Text style={styles.pointHours}>🕒 {point.hours || "Chưa xác định"}</Text>
                  {point.phone && <Text style={styles.pointPhone}>📞 {point.phone || "Chưa xác định"}</Text>}

                  {selectedPoint?.id === point.id && (
                    <View style={styles.expandedInfo}>
                      <Text style={styles.expandedTitle}>Thông tin chi tiết:</Text>
                      <Text style={styles.expandedText}>{point.info || "Không có thông tin"}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              )}
              scrollEnabled={false} // FlatList bên trong ScrollView nên không tự cuộn
            />
          ) : (
            <Text style={styles.emptyListText}>Không tìm thấy điểm thu gom nào.</Text>
          )}
        </View>


        {/* ✅ Bottom info */}
        <View style={styles.bottomInfo}>
          <Text style={styles.bottomText}>💡 Mẹo: Nhấn vào điểm thu gom để xem thêm thông tin</Text>
          <Text style={styles.bottomSubtext}>Kéo xuống để xem thêm điểm thu gom khác</Text>
        </View>
      </ScrollView>

      {/* ✅ Modal chọn ứng dụng bản đồ */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Mở "{selectedPoint?.name}" trong:</Text>
            <FlatList
              data={mapAlternatives}
              keyExtractor={(item: { id: any }) => item.id}
              renderItem={({ item }: { item: MapAlternative }) => (
                <TouchableOpacity
                  style={[styles.modalOption, selectedMap === item.id && styles.modalOptionSelected]}
                  onPress={() => setSelectedMap(item.id)}
                >
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={{ width: 32, height: 32, marginRight: 12, borderRadius: 7, backgroundColor: "#fff" }}
                      resizeMode="contain"
                    />
                  ) : (
                    <Ionicons name={item.icon as any} size={24} color={item.color} />
                  )}
                  <View style={styles.modalOptionInfo}>
                    <Text style={styles.modalOptionText}>{item.name}</Text>
                    <Text style={styles.modalOptionSubtext}>
                      {/* {item.cost} • {item.setup} */}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleConfirm}
                disabled={!selectedMap || !selectedPoint}
              >
                <Text style={styles.confirmButtonText}>Xác nhận</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5E6",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: "#2e7d32",
    padding: 20,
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
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "white",
    textAlign: "center",
    marginTop: 5,
  },
  mapAlternatives: {
    backgroundColor: "white",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  alternativesTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2e7d32",
    marginBottom: 15,
    textAlign: "center",
  },
  mapGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  mapGridItem: {
    width: "48%",
    alignItems: "center",
    padding: 15,
    borderRadius: 12,
    backgroundColor: "#F8F9FA",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  mapGridText: {
    fontSize: 12,
    color: "#333",
    marginTop: 8,
    fontWeight: "600",
    textAlign: "center",
  },
  mapGridSubtext: {
    fontSize: 10,
    color: "#666",
    marginTop: 2,
    textAlign: "center",
  },
  listContainer: {
    paddingHorizontal: 15,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2e7d32",
    marginBottom: 15,
    textAlign: "center",
  },
  pointCard: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  pointCardSelected: {
    borderWidth: 2,
    borderColor: "#2e7d32",
  },
  pointHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  pointInfo: {
    flex: 1,
  },
  pointName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  pointDistance: {
    fontSize: 12,
    color: "#656565ff",
    fontWeight: "500",
  },
  pointActions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#F0F8F0",
  },
  pointAddress: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  pointHours: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  pointPhone: {
    fontSize: 14,
    color: "#2e7d32",
    fontWeight: "500",
  },
  expandedInfo: {
    marginTop: 15,
    padding: 15,
    backgroundColor: "#F8F9FA",
    borderRadius: 10,
  },
  expandedTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2e7d32",
    marginBottom: 8,
  },
  expandedText: {
    fontSize: 13,
    color: "#666",
    marginBottom: 3,
  },
  bottomInfo: {
    backgroundColor: "#E8F5E8",
    padding: 15,
    margin: 15,
    borderRadius: 10,
  },
  bottomText: {
    fontSize: 12,
    color: "#2e7d32",
    textAlign: "center",
    fontStyle: "italic",
  },
  bottomSubtext: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
    marginTop: 5,
    fontStyle: "italic",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    width: "90%",
    maxWidth: 350,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#2e7d32",
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 10,
    marginBottom: 10,
  },
  modalOptionSelected: {
    borderColor: "#2e7d32",
    backgroundColor: "#F0F8F0",
  },
  modalOptionText: {
    marginLeft: 15,
    fontSize: 16,
    color: "#333",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },
  confirmButton: {
    backgroundColor: "#2e7d32",
  },
  confirmButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  cancelButton: {
    backgroundColor: "#E0E0E0",
  },
  cancelButtonText: {
    color: "#666",
    fontWeight: "bold",
  },
  modalOptionInfo: {
    flex: 1,
    marginLeft: 15,
  },
  modalOptionSubtext: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyListText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 10,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  desc: {
    fontSize: 14,
    color: "#555",
    marginBottom: 4,
  },
  address: {
    fontSize: 13,
    color: "#888",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
})

export default MapScreen