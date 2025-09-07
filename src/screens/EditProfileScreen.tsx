import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Button,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Text,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'react-native-image-picker';
// import { uploadAvatarToSupabase } from '../utils/supabaseHelper';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { useNavigation } from '@react-navigation/native';
import Ionicon from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { supabase } from '../utils/supabaseClient';
import { uploadAvatarAndSaveUrl } from '../utils/uploadImageToSupabase';


export default function EditProfileScreen() {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [email, setEmail] = useState('');
  const [imageUri, setImageUri] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const user = auth().currentUser;

    useEffect(() => {
    if (user) {
        firestore()
        .collection('users')
        .doc(user.uid)
        .get()
        .then(doc => {
            const data = doc.data();
            if (data) {
            setName(data.name || '');
            setBio(data.bio || '');
            setEmail(data.email || user.email || '');
            setImageUri(data.avatarURL || ''); // ⬅️ Dùng field avatarURL mới
            }
        });
    }
    }, []);


  const pickImage = () => {
    ImagePicker.launchImageLibrary({ mediaType: 'photo' }, (response) => {
      if (response.assets?.length) {
        const uri = response.assets[0].uri;
        console.log("📸 Image URI:", imageUri);
        console.log("🧪 typeof URI:", typeof imageUri);
        if (uri) setImageUri(uri);
      }
    });
  };    

  const handleSave = async () => {
  if (!user) return;
  setLoading(true);

  let avatarUrl = imageUri;

  // Chỉ upload nếu là ảnh local
  if (imageUri && !imageUri.includes("supabase.co")) {
    const url = await uploadAvatarAndSaveUrl(imageUri, user.uid);
        if (url) {
        setImageUri(url); // để hiển thị lại ảnh mới
    }
  }

  // Cập nhật email nếu thay đổi (và dùng mật khẩu)
  if (email !== user.email && user.providerData[0]?.providerId === "password") {
    try {
      await user.updateEmail(email);
    } catch (err: any) {
      console.error("Lỗi update email:", err);
      Alert.alert("Lỗi", "Bạn cần đăng nhập lại để thay đổi email.");
      setLoading(false);
      return;
    }
  }

  // Cập nhật Firestore
  try {
    await firestore().collection("users").doc(user.uid).update({
      name,
      bio,
      email,
      avatar: avatarUrl,
      avatarURL: avatarUrl,
      updatedAt: new Date(),
    });

    Alert.alert("Thành công", "Thông tin đã được cập nhật!");
    navigation.goBack();
  } catch (err) {
    console.error("Lỗi Firestore:", err);
    Alert.alert("Lỗi", "Không thể cập nhật hồ sơ.");
  }

  setLoading(false);
};

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logoText}>
            <Text style={{ color: "white" }}>Chỉnh Sửa </Text>
            <Text style={{ color: "#F6E952" }}>Hồ Sơ</Text>
        </Text>
      </View>
      <TouchableOpacity onPress={pickImage}>
        <Image
            source={{
                uri: imageUri || 'https://i.pinimg.com/736x/8f/1c/a2/8f1ca2029e2efceebd22fa05cca423d7.jpg', // ảnh mặc định nếu không có ảnh người dùng
            }}
            style={styles.avatar}
        />
        <Text style={styles.editText}>    Chỉnh sửa ảnh</Text>
      </TouchableOpacity>

    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        placeholder="Tên người dùng"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#888"
      />
    </View>

    <View style={styles.inputWrapper}>
    <TextInput
        style={styles.inputbio}
        placeholder="Mô tả"
        value={bio}
        onChangeText={setBio}
        placeholderTextColor="#888"
        maxLength={50}
        scrollEnabled={true}
        multiline={false}
        textAlignVertical="center"
    />
    <Text style={styles.counter}>{bio.length}/50</Text>
    </View>

    {/* <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#888"
      />
    </View> */}

    <View style={styles.inputWrapper}>
        <Text style={styles.inputbio}>{email}</Text>
    </View>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveButtonText}><FontAwesome name="save" size={16} color="#fff" />  Lưu thay đổi</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.saveButton}
        onPress={navigation.goBack}
        disabled={loading}
      >
        <Text style={styles.saveButtonText}><FontAwesome name="reply" size={16} color="#fff" />  Quay lại</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    flexGrow: 1,
  },
inputWrapper: {
  flexDirection: 'row',
  alignItems: 'center',
  borderBottomWidth: 1,
  borderColor: '#ccc',
  marginBottom: 20,
  paddingVertical: 3,
},
inputbio: {
  flex: 1,
  fontSize: 16,
  paddingVertical: 8,
  paddingHorizontal: 22,
  marginRight: -80,
  overflow: 'hidden',
},
counter: {
  fontSize: 12,
  color: '#888',    
  marginRight: 15,
  width: 50,
  textAlign: 'right',
  marginTop: -32,
},
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#2e7d32',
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
  editText: {
    color: '#2e7d32',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  input: {
    // width: '100%',
    // borderColor: '#2e7d32',
    // borderWidth: 1,
    // borderRadius: 12,
    // paddingHorizontal: 16,
    // paddingVertical: 12,
    // marginBottom: 16,
    // fontSize: 16,
    // color: '#000',
    // backgroundColor: '#F5F5F5',
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 22,
  },
  saveButton: {
    backgroundColor: '#2e7d32',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 25,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
