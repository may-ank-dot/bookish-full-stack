import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';

export default function RegisterScreen() {
  const { registerClient, registerCompany } = useContext(AuthContext);
  const [accountType, setAccountType] = useState('CLIENT'); // 'CLIENT' | 'COMPANY'
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    brandName: '',
    address: '',
    email: '',
    password: '',
    phone: '',
    city: 'Ghaziabad',
    state: 'Uttar Pradesh',
    country: 'India',
    zip: '',
  });

  const updateField = (key, value) => setForm({ ...form, [key]: value });

  const handleRegister = async () => {
    if (!form.email || !form.password || !form.phone || !form.city || !form.zip) {
      return Alert.alert('Missing Fields', 'Please fill in all required fields.');
    }

    setLoading(true);
    try {
      if (accountType === 'CLIENT') {
        if (!form.firstName || !form.lastName) {
          setLoading(false);
          return Alert.alert('Missing Fields', 'Please enter your first and last name.');
        }
        await registerClient({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: form.country.trim(),
          zip: form.zip.trim(),
        });
      } else {
        if (!form.brandName || !form.address) {
          setLoading(false);
          return Alert.alert('Missing Fields', 'Please enter your bookstore name and shop address.');
        }
        await registerCompany({
          brandName: form.brandName.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: form.country.trim(),
          zip: form.zip.trim(),
        });
      }
    } catch (error) {
      const msg =
        typeof error.response?.data === 'string'
          ? error.response.data
          : 'Registration failed. Please check your details.';
      Alert.alert('Registration Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      {/* Account Type Switcher */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, accountType === 'CLIENT' && styles.toggleActive]}
          onPress={() => setAccountType('CLIENT')}
        >
          <Text style={accountType === 'CLIENT' ? styles.toggleTextActive : styles.toggleText}>
            Reader / Student
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.toggleBtn, accountType === 'COMPANY' && styles.toggleActive]}
          onPress={() => setAccountType('COMPANY')}
        >
          <Text style={accountType === 'COMPANY' ? styles.toggleTextActive : styles.toggleText}>
            Local Bookstore
          </Text>
        </TouchableOpacity>
      </View>

      {accountType === 'CLIENT' ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="First Name *"
            value={form.firstName}
            onChangeText={(v) => updateField('firstName', v)}
          />
          <TextInput
            style={styles.input}
            placeholder="Last Name *"
            value={form.lastName}
            onChangeText={(v) => updateField('lastName', v)}
          />
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Bookstore / Brand Name *"
            value={form.brandName}
            onChangeText={(v) => updateField('brandName', v)}
          />
          <TextInput
            style={styles.input}
            placeholder="Full Shop Address *"
            value={form.address}
            onChangeText={(v) => updateField('address', v)}
          />
        </>
      )}

      <TextInput
        style={styles.input}
        placeholder="Email *"
        autoCapitalize="none"
        keyboardType="email-address"
        value={form.email}
        onChangeText={(v) => updateField('email', v)}
      />
      <TextInput
        style={styles.input}
        placeholder="Password *"
        secureTextEntry
        value={form.password}
        onChangeText={(v) => updateField('password', v)}
      />
      <TextInput
        style={styles.input}
        placeholder={accountType === 'COMPANY' ? 'Store Contact Number *' : 'Phone Number *'}
        keyboardType="phone-pad"
        value={form.phone}
        onChangeText={(v) => updateField('phone', v)}
      />
      <TextInput
        style={styles.input}
        placeholder="City *"
        value={form.city}
        onChangeText={(v) => updateField('city', v)}
      />
      <TextInput
        style={styles.input}
        placeholder="State"
        value={form.state}
        onChangeText={(v) => updateField('state', v)}
      />
      <TextInput
        style={styles.input}
        placeholder="PIN / Zip Code *"
        keyboardType="numeric"
        value={form.zip}
        onChangeText={(v) => updateField('zip', v)}
      />

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#F5F3EF" />
        ) : (
          <Text style={styles.buttonText}>
            {accountType === 'COMPANY' ? 'Register Bookstore' : 'Register Account'}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: '#F5F3EF', flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: '#0F172A' },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
  },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  toggleActive: { backgroundColor: '#F5F3EF', elevation: 1 },
  toggleText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  toggleTextActive: { fontSize: 13, fontWeight: 'bold', color: '#636380' },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, marginBottom: 12 },
  button: { backgroundColor: '#636380', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 16 },
});
