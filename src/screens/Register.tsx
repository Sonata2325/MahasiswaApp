import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

type Props = {
  onShowLogin?: () => void;
};

export default function Register({ onShowLogin }: Props) {
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [jurusan, setJurusan] = useState('');
  const [angkatan, setAngkatan] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !nim || !jurusan || !angkatan || !email || !password) return Alert.alert('Isi semua field');
    if (!/^\d{6}$/.test(nim)) return Alert.alert('NIM harus 6 angka');
    if (!/^\d{4}$/.test(angkatan)) return Alert.alert('Angkatan harus 4 angka (tahun)');
    setLoading(true);
    try {
      const userCred = await auth().createUserWithEmailAndPassword(email.trim(), password);
      const uid = userCred.user.uid;
      await firestore().collection('mahasiswa').doc(uid).set({
        uid,
        name,
        nim,
        jurusan,
        angkatan: parseInt(angkatan, 10),
        email: email.trim(),
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
    } catch (e: any) {
      Alert.alert('Gagal daftar', e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>
      <TextInput placeholder="Nama" value={name} onChangeText={setName} style={styles.input} />
      <TextInput
        placeholder="NIM (6 angka)"
        keyboardType="number-pad"
        value={nim}
        onChangeText={setNim}
        style={styles.input}
      />
      <TextInput placeholder="Jurusan" value={jurusan} onChangeText={setJurusan} style={styles.input} />
      <TextInput
        placeholder="Angkatan (tahun)"
        keyboardType="number-pad"
        value={angkatan}
        onChangeText={setAngkatan}
        style={styles.input}
      />
      <TextInput
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
      <Button title={loading ? 'Loading...' : 'Daftar'} onPress={handleRegister} disabled={loading} />
      <View style={styles.row}>
        <Text>Sudah punya akun?</Text>
        <Text style={styles.link} onPress={onShowLogin}> Login</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 12, marginBottom: 12, borderRadius: 6 },
  row: { flexDirection: 'row', justifyContent: 'center', marginTop: 12 },
  link: { color: '#007AFF', marginLeft: 6 },
});
