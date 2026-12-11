import React, { useState, useContext, useCallback } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';
import { AuthContext } from '../context/AuthContext';

export default function ProfileScreen() {
  const { userRole, updateUserCity, logout } = useContext(AuthContext);
  const isCompany = userRole?.toUpperCase() === 'COMPANY';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    brandName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    zip: '',
  });

  const loadProfile = async () => {
    setLoading(true);
    try {
      const endpoint = isCompany ? '/api/companies/me' : '/api/client/profile';
      const res = await apiClient.get(endpoint);
      setProfile(res.data);
      if (res.data?.city) {
        await updateUserCity(res.data.city);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [isCompany])
  );

  const handleSave = async () => {
    if (isCompany) return;
    setSaving(true);
    try {
      const res = await apiClient.put('/api/client/profile', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        city: profile.city,
        state: profile.state,
        country: profile.country,
        zip: profile.zip,
      });
      setProfile(res.data);
      await updateUserCity(res.data.city);
      Alert.alert('Saved', 'Your profile and default city have been updated!');
    } catch (err) {
      Alert.alert('Error', 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#636380" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <Ionicons
          name={isCompany ? 'storefront' : 'person-circle'}
          size={64}
          color="#636380"
        />
        <Text style={styles.displayName}>
          {isCompany ? profile.brandName : `${profile.firstName} ${profile.lastName}`}
        </Text>
        <Text style={styles.emailText}>{profile.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {isCompany ? 'Verified Bookstore Account' : 'Reader / Seller Account'}
          </Text>
        </View>
      </View>

      {/* Editable Form for Clients / Read-only Info for Companies */}
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Location & Contact Details</Text>

        {!isCompany && (
          <>
            <Text style={styles.label}>First Name</Text>
            <TextInput
              style={styles.input}
              value={profile.firstName}
              onChangeText={(v) => setProfile({ ...profile, firstName: v })}
            />

            <Text style={styles.label}>Last Name</Text>
            <TextInput
              style={styles.input}
              value={profile.lastName}
              onChangeText={(v) => setProfile({ ...profile, lastName: v })}
            />
          </>
        )}

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={[styles.input, isCompany && styles.disabledInput]}
          editable={!isCompany}
          keyboardType="phone-pad"
          value={profile.phone}
          onChangeText={(v) => setProfile({ ...profile, phone: v })}
        />

        {isCompany && (
          <>
            <Text style={styles.label}>Shop Address</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              editable={false}
              value={profile.address}
            />
          </>
        )}

        <Text style={styles.label}>Default City (Used for Local Search)</Text>
        <TextInput
          style={[styles.input, isCompany && styles.disabledInput]}
          editable={!isCompany}
          value={profile.city}
          onChangeText={(v) => setProfile({ ...profile, city: v })}
        />

        <Text style={styles.label}>State</Text>
        <TextInput
          style={[styles.input, isCompany && styles.disabledInput]}
          editable={!isCompany}
          value={profile.state}
          onChangeText={(v) => setProfile({ ...profile, state: v })}
        />

        <Text style={styles.label}>PIN / Zip Code</Text>
        <TextInput
          style={[styles.input, isCompany && styles.disabledInput]}
          editable={!isCompany}
          keyboardType="numeric"
          value={profile.zip}
          onChangeText={(v) => setProfile({ ...profile, zip: v })}
        />

        {!isCompany && (
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#F5F3EF" />
            ) : (
              <Text style={styles.saveText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color="#FFF" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { padding: 16, backgroundColor: '#F1F5F9', flexGrow: 1 },
  headerCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
    elevation: 1,
  },
  displayName: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', marginTop: 8 },
  emailText: { fontSize: 13, color: '#64748B', marginTop: 2 },
  roleBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 8,
  },
  roleText: { fontSize: 12, fontWeight: 'bold', color: '#636380' },
  formCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    color: '#0F172A',
  },
  disabledInput: { backgroundColor: '#F8FAFC', color: '#64748B' },
  saveBtn: {
    backgroundColor: '#636380',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  saveText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 15 },
  logoutBtn: {
    flexDirection: 'row',
    backgroundColor: '#5E2A2B',
    padding: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  logoutText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});
