import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';

export default function StoresScreen({ navigation }) {
  const { userCity } = useContext(AuthContext);
  const [city, setCity] = useState(userCity || '');
  const [stores, setStores] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStores = async (targetCity = city) => {
  if (!targetCity || !targetCity.trim()) return;
  setRefreshing(true);
  try {
    const res = await apiClient.get('/api/companies', {
      params: { city: targetCity.trim() },
    });
    setStores(res.data);
  } catch (err) {
    console.error('Error fetching local stores:', err);
  } finally {
    setRefreshing(false);
  }
  };

  useEffect(() => {
  if (userCity) {
    setCity(userCity);
    fetchStores(userCity);
  }
  }, [userCity]);

  return (
    <View style={styles.container}>
      {/* Area Search Bar */}
      <View style={styles.searchCard}>
        <Ionicons name="location" size={18} color="#636380" />
        <TextInput
          style={styles.cityInput}
          placeholder="Search bookstores by city..."
          value={city}
          onChangeText={setCity}
          onSubmitEditing={() => fetchStores()}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={() => fetchStores()}>
          <Text style={styles.searchBtnText}>Find</Text>
        </TouchableOpacity>
      </View>

      {/* Bookstores List */}
      <FlatList
        data={stores}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchStores()} />}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="storefront-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyText}>
              No registered bookstores found in {city || 'this area'}.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.storeHeader}>
              <View style={styles.iconBox}>
                <Ionicons name="storefront" size={26} color="#636380" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.brandName}>{item.brandName}</Text>
                <Text style={styles.verifiedTag}>✔ Verified Local Bookstore</Text>
              </View>
            </View>

            <Text style={styles.address}>
              📍 {item.address ? `${item.address}, ` : ''}
              {item.city} ({item.zip})
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.catalogBtn}
                onPress={() => navigation.navigate('StoreCatalog', { store: item })}
              >
                <Ionicons name="book-outline" size={16} color="#F5F3EF" />
                <Text style={styles.btnText}>View Books</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => Linking.openURL(`tel:${item.phone}`)}
              >
                <Ionicons name="call-outline" size={16} color="#636380" />
                <Text style={styles.callText}>Call Store</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9', padding: 12 },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  cityInput: { flex: 1, marginLeft: 8, fontWeight: '600', color: '#0F172A' },
  searchBtn: { backgroundColor: '#636380', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  searchBtnText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 13 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 10, elevation: 1 },
  storeHeader: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: { fontSize: 17, fontWeight: 'bold', color: '#0F172A' },
  verifiedTag: { fontSize: 12, color: '#636380', fontWeight: '600', marginTop: 2 },
  address: { fontSize: 13, color: '#475569', marginTop: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  catalogBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#636380',
    padding: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  btnText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 13 },
  callText: { color: '#636380', fontWeight: 'bold', fontSize: 13 },
  emptyBox: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#64748B', marginTop: 10, fontSize: 14, textAlign: 'center' },
});
