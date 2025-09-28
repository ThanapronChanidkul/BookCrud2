import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, FlatList, AppState } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export default function App() {
  const [books, setBooks] = useState([
    { id: '1', title: 'React Native Basics', author: 'John Doe' },
    { id: '2', title: 'Python for Beginners', author: 'Jane Smith' },
  ]);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [authenticated, setAuthenticated] = useState(false);
  const appState = useRef(AppState.currentState);

  const authenticate = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert('ไม่พบฮาร์ดแวร์สำหรับยืนยันตัวตน');
        return;
      }

      const supported = await LocalAuthentication.supportedAuthenticationTypesAsync();
      if (supported.length === 0) {
        Alert.alert('อุปกรณ์นี้ไม่รองรับการยืนยันตัวตน');
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'กรุณายืนยันตัวตนเพื่อเข้าใช้งาน',
        fallbackLabel: 'ใช้รหัสผ่านอุปกรณ์',
      });

      setAuthenticated(result.success);
      if (!result.success) {
        Alert.alert('การยืนยันล้มเหลว', 'โปรดลองใหม่อีกครั้ง');
      }
    } catch (error) {
      Alert.alert('เกิดข้อผิดพลาด', error.message);
    }
  };

  useEffect(() => {
    authenticate();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        setAuthenticated(false);  
        authenticate();          
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, []);

  const handleSave = () => {
    if (!title || !author) {
      Alert.alert('กรุณากรอกข้อมูลให้ครบ');
      return;
    }
    if (editingId) {
      setBooks(books.map(book => book.id === editingId ? { ...book, title, author } : book));
      setEditingId(null);
    } else {
      const newBook = { id: Date.now().toString(), title, author };
      setBooks([...books, newBook]);
    }
    setTitle('');
    setAuthor('');
  };

  const handleEdit = (book) => {
    setTitle(book.title);
    setAuthor(book.author);
    setEditingId(book.id);
  };

  const handleDelete = (id) => {
    Alert.alert('ยืนยันการลบ', 'คุณต้องการลบหนังสือใช่หรือไม่?', [
      { text: 'ยกเลิก' },
      { text: 'ลบ', onPress: () => setBooks(books.filter(book => book.id !== id)) }
    ]);
  };

  if (!authenticated) {
    return (
      <View style={styles.lockContainer}>
        <Text style={styles.lockText}>🔒 กรุณายืนยันตัวตนเพื่อใช้งาน</Text>
        <TouchableOpacity style={styles.retryButton} onPress={authenticate}>
          <Text style={styles.retryButtonText}>ยืนยันอีกครั้ง</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={[{ key: 'header' }, ...books]}
      keyExtractor={(item, index) => item.id || item.key}
      renderItem={({ item }) => {
        if (item.key === 'header') {
          return (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>โปรไฟล์นักศึกษา</Text>
              </View>
              <View style={styles.profileSection}>
                <Image source={require('./assets/8888.jpg')} style={styles.profileImage} />
                <Text style={styles.name}>นายธนาพร ชนิดกุล</Text>
                <Text style={styles.text}>รหัส: 653450092-2</Text>
                <Text style={styles.text}>สาขา: CIS</Text>
                <Text style={styles.text}>หลักสูตร: วิทยาการคอมพิวเตอร์และสารสนเทศ</Text>
                <Text style={styles.text}>มหาวิทยาลัย: มหาวิทยาลัยขอนแก่น</Text>
              </View>

              <View style={styles.skillSection}>
                <Text style={styles.skillTitle}>💡 ความสามารถเพิ่มเติม</Text>
                <View style={styles.skillBox}>
                  <Text style={styles.skill}>HTML/CSS</Text>
                  <Text style={styles.skill}>Python</Text>
                  <Text style={styles.skill}>ตัดต่อวิดีโอ</Text>
                </View>
              </View>

              <View style={styles.bookSection}>
                <Text style={styles.sectionTitle}>📚 จัดการหนังสือ</Text>

                <TextInput
                  style={styles.input}
                  placeholder="ชื่อหนังสือ"
                  value={title}
                  onChangeText={setTitle}
                />
                <TextInput
                  style={styles.input}
                  placeholder="ชื่อผู้แต่ง"
                  value={author}
                  onChangeText={setAuthor}
                />

                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                  <Text style={styles.saveButtonText}>{editingId ? 'แก้ไขหนังสือ' : 'เพิ่มหนังสือ'}</Text>
                </TouchableOpacity>
              </View>
            </>
          );
        }

        return (
          <View style={styles.bookItem}>
            <View>
              <Text style={styles.bookTitle}>{item.title}</Text>
              <Text style={styles.bookAuthor}>{item.author}</Text>
            </View>
            <View style={styles.bookActions}>
              <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
                <Text style={styles.actionText}>แก้ไข</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
                <Text style={styles.actionText}>ลบ</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }}
      contentContainerStyle={{ paddingBottom: 20 }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8', paddingBottom: 20 },
  header: { backgroundColor: '#4facfe', padding: 30, alignItems: 'center', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  title: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  profileSection: { alignItems: 'center', padding: 20 },
  profileImage: { width: 140, height: 140, borderRadius: 70, marginBottom: 15, borderWidth: 4, borderColor: '#fff' },
  name: { fontSize: 22, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  text: { fontSize: 16, marginVertical: 2, color: '#555', textAlign: 'center' },
  skillSection: { padding: 20 },
  skillTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#444' },
  skillBox: { flexDirection: 'row', flexWrap: 'wrap' },
  skill: { backgroundColor: '#4facfe', color: '#fff', padding: 8, borderRadius: 20, margin: 5, fontSize: 14 },
  bookSection: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 10, marginBottom: 10, backgroundColor: '#fff' },
  saveButton: { backgroundColor: '#4facfe', padding: 12, borderRadius: 25, alignItems: 'center', marginBottom: 15 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  bookItem: { backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 5, elevation: 3 },
  bookTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  bookAuthor: { fontSize: 14, color: '#666' },
  bookActions: { flexDirection: 'row' },
  editButton: { backgroundColor: '#ffd700', padding: 8, borderRadius: 15, marginRight: 5 },
  deleteButton: { backgroundColor: '#ff4d4d', padding: 8, borderRadius: 15 },
  actionText: { color: '#fff', fontWeight: 'bold' },

  lockContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f4f8' },
  lockText: { fontSize: 20, marginBottom: 20, color: '#333', textAlign: 'center' },
  retryButton: { backgroundColor: '#4facfe', padding: 12, borderRadius: 25 },
  retryButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
