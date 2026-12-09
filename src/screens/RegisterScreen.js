import React, { useState, useContext } from 'react';
import { Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { AuthContext } from '../context/AuthContext';

export default function RegisterScreen() {
  const { registerClient } = useContext(AuthContext);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    city: 'Muzaffarpur',
    state: 'Bihar',
    country: 'India',
    zip: '',
  });

  const updateField = (key, value) => setForm({ ...form, [key]: value });

  const handleRegister = async () => {
    try {
      await registerClient(form);
    } catch (error) {
      Alert.alert('Registration Failed', error.response?.data || 'Please check all required fields.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput style={styles.input} placeholder="First Name" value={form.firstName} onChangeText={(v) => updateField('firstName', v)} />
      <TextInput style={styles.input} placeholder="Last Name" value={form.lastName} onChangeText={(v) => updateField('lastName', v)} />
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={(v) => updateField('email', v)} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={form.password} onChangeText={(v) => updateField('password', v)} />
      <TextInput style={styles.input} placeholder="Phone" keyboardType="phone-pad" value={form.phone} onChangeText={(v) => updateField('phone', v)} />
      <TextInput style={styles.input} placeholder="City" value={form.city} onChangeText={(v) => updateField('city', v)} />
      <TextInput style={styles.input} placeholder="Zip / PIN Code" keyboardType="numeric" value={form.zip} onChangeText={(v) => updateField('zip', v)} />

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: '#fff', flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, marginBottom: 12 },
  button: { backgroundColor: '#2563EB', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});