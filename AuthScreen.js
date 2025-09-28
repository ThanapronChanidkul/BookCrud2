import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export default function AuthScreen({ onAuthenticated }) {
  const [isSupported, setIsSupported] = useState(null);

  useEffect(() => {
    const checkDevice = async () => {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsSupported(compatible);
    };
    checkDevice();
  }, []);

  const handleAuth = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'ยืนยันตัวตนเพื่อเข้าใช้งาน',
      fallbackLabel: 'ใช้รหัสผ่าน'
    });

    if (result.success) {
      onAuthenticated();
    } else {
      Alert.alert('การยืนยันล้มเหลว', 'โปรดลองอีกครั้ง');
    }
  };

  if (isSupported === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!isSupported) {
    return (
      <View style={styles.container}>
        <Text>อุปกรณ์นี้ไม่รองรับการยืนยันตัวตน</Text>
        <Button title="เข้าสู่แอพ" onPress={onAuthenticated} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>กรุณายืนยันตัวตน</Text>
      <Button title="ยืนยันด้วยลายนิ้วมือ / Face ID" onPress={handleAuth} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, marginBottom: 20 }
});
