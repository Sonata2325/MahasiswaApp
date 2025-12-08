import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../App';

type Mahasiswa = {
  uid: string;
  name?: string;
  email?: string;
  nim?: string;
  jurusan?: string;
  angkatan?: number;
};

export default function Home() {
  const { user } = useAuth();
  const [list, setList] = useState<Mahasiswa[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('mahasiswa')
      .orderBy('createdAt', 'desc')
      .onSnapshot(qs => {
        const items: Mahasiswa[] = [];
        qs.forEach(doc => items.push({ uid: doc.id, ...(doc.data() as any) }));
        setList(items);
        setLoading(false);
      }, err => {
        console.warn('fetch mahasiswa err', err);
        setLoading(false);
      });

    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    try {
      await auth().signOut();
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Halaman Utama</Text>
        <Text>Anda login sebagai: {user?.email}</Text>
        <Button title="Logout" onPress={handleLogout} />
      </View>

      <View style={styles.listContainer}>
        {loading ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={list}
            keyExtractor={item => item.uid}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <Text style={styles.name}>{item.name || '—'}</Text>
                <Text style={styles.email}>Email: {item.email}</Text>
                <Text style={styles.email}>NIM: {item.nim || '—'}</Text>
                <Text style={styles.email}>Jurusan: {item.jurusan || '—'}</Text>
                <Text style={styles.email}>Angkatan: {item.angkatan ?? '—'}</Text>
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1, borderColor: '#eee' },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  listContainer: { flex: 1, padding: 16 },
  item: { padding: 12, borderBottomWidth: 1, borderColor: '#f0f0f0' },
  name: { fontSize: 16, fontWeight: '500' },
  email: { color: '#666' },
});
