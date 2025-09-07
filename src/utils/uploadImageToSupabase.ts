import RNFS from 'react-native-fs';
import { decode } from 'base64-arraybuffer';
import { supabase } from './supabaseClient';
import firestore from '@react-native-firebase/firestore';

/**
 * Tải ảnh từ local lên Supabase Storage và lưu URL vào Firestore
 * @param uri Đường dẫn ảnh local (ví dụ: file:///...)
 * @param userId ID người dùng trong Firestore
 * @returns public URL hoặc null nếu lỗi
 */
export const uploadAvatarAndSaveUrl = async (uri: string, userId: string): Promise<string | null> => {
  try {
    // Xử lý đường dẫn và tên file
    const path = uri.replace('file://', '');
    const fileExt = path.split('.').pop() || 'jpg';
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    // Đọc file dưới dạng base64
    const base64 = await RNFS.readFile(path, 'base64');

    // Giải mã base64 thành buffer
    const fileBuffer = decode(base64);

    // Upload lên Supabase Storage
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, fileBuffer, {
        contentType: `image/${fileExt}`,
        upsert: true,
      });

    if (error || !data?.path) {
      console.error('❌ Upload lỗi:', error?.message);
      return null;
    }

    // Lấy đường dẫn công khai
    const { data: publicUrlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(data.path);

    const publicUrl = publicUrlData?.publicUrl;
    if (!publicUrl) {
      console.error('❌ Không lấy được public URL');
      return null;
    }

    // Cập nhật avatar URL vào Firestore
    await firestore().collection('users').doc(userId).update({
      avatarURL: publicUrl,
    });

    console.log('✅ Upload avatar thành công:', publicUrl);
    return publicUrl;

  } catch (e: any) {
    console.error('❌ Lỗi upload hoặc cập nhật Firestore:', e.message);
    return null;
  }
};
