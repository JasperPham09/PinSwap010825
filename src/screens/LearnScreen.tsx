import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';

type ProfileStackParamList = {
  Profile: undefined;
  TheoryScreen: undefined;
  ExerciseScreen: undefined;
};

export default function LearnScreen() {
  const navigation = useNavigation<StackNavigationProp<ProfileStackParamList>>();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.cardRow}>
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('TheoryScreen')}>
            <Entypo name="book" size={48} color="#4a6f43" style={styles.cardIcon1} />
            <Text style={styles.text2}>LÝ THUYẾT</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ExerciseScreen')}>
            <Entypo name="clipboard" size={44} color="#4a6f43" style={styles.cardIcon2} />
            <Text style={styles.text1}>BÀI TẬP</Text>
          </TouchableOpacity>
        </View>          
        <View style={styles.infoBox}>
          <View style={styles.infoHeader}>
            <Ionicons name="information-circle" size={24} color="#4a6f43" />
            <Text style={styles.infoTitle}>  Giới thiệu về pin điện</Text>
          </View>
          <Text style={styles.infoText}>
            Trong thế giới hiện đại, pin đã trở thành một phần không thể thiếu trong cuộc sống hàng ngày. Từ chiếc điều khiển tivi, điện thoại thông minh, đồng hồ đeo tay, cho đến xe điện hay vệ tinh ngoài không gian – tất cả đều cần pin để hoạt động.{"\n\n"}
            Với khả năng lưu trữ và cung cấp năng lượng, pin cho phép các thiết bị điện tử hoạt động mà không cần cắm trực tiếp vào nguồn điện, giúp con người linh hoạt và tiện lợi hơn trong sinh hoạt cũng như công việc.{"\n\n"}
            Tuy nhiên, đằng sau sự tiện lợi đó là cả một câu chuyện thú vị về cấu tạo, nguyên lý hoạt động và tác động môi trường của pin. Để hiểu rõ hơn về cách mà một viên pin nhỏ có thể thắp sáng một bóng đèn hay vận hành cả một thiết bị, chúng ta cần tìm hiểu đến khái niệm pin điện – một loại nguồn điện hóa học được ứng dụng rộng rãi.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#edf2cc',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  card: {
    backgroundColor: '#d4f1e3',
    borderRadius: 16,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    width: 150,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
    info: {
    backgroundColor: 'white',
    marginTop: 20,
    borderRadius: 16,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    width: 375,
    height: 500,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    fontSize: 17,
  },
  cardIcon1: {
    marginTop: 0,
    marginBottom: 4,
  },
  cardIcon2: {
    marginBottom: 16,
  },
  Icon: {
    marginBottom: 155,
  },
  text1: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: 'bold',
    color: '#355c2a',
    textAlign: 'center',
    letterSpacing: 1,
  },
    text2: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: 'bold',
    color: '#355c2a',
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: 10,
  },
  infoBox: {
  backgroundColor: '#f9fbe7',
  borderRadius: 12,
  padding: 16,
  shadowColor: '#000',
  shadowOpacity: 0.1,
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 4,
  elevation: 3,
  marginBottom: 20,
  marginTop: 18,
},
infoHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 8,
},
infoTitle: {
  fontSize: 16,
  fontWeight: 'bold',
  color: '#4a6f43',
},
infoText: {
  fontSize: 14,
  lineHeight: 22,
  color: '#333',
  textAlign: 'justify',
},
});