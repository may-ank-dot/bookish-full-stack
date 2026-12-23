import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';

export default function StoreCatalogScreen({ route, navigation }) {
  const { store } = route.params;
  const [books, setBooks] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadStoreBooks = async () => {
    setRefreshing(true);
    try {
      const res = await apiClient.get(`/api/books/company/${store.id}`);
      // Only show books still in stock
      setBooks(res.data.filter((b) => b.stock > 0));
    } catch (err) {
      console.error('Error loading store catalog:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStoreBooks();
  }, [store.id]);

  return (
    <View style={styles.container}>
      {/* Store Banner */}
      <View style={styles.banner}>
        <Text style={styles.storeName}>{store.brandName}</Text>
        <Text style={styles.storeAddress}>
          📍 {store.address || `${store.city} (${store.zip})`}
        </Text>

        <View style={styles.bannerActions}>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() => Linking.openURL(`tel:${store.phone}`)}
          >
            <Ionicons name="call" size={16} color="#F5F3EF" />
            <Text style={styles.btnText}>Call Store</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Available Catalog ({books.length})</Text>

      <FlatList
        data={books}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadStoreBooks} />}
        ListEmptyComponent={
          <Text style={styles.empty}>This bookstore hasn't added any books yet.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('BookDetails', { book: item })}
          >
            <Image
              source={{ uri: item.imageUrls?.[0] || 'https://placehold.co' }}
              style={styles.image}
            />
            <View style={styles.info}>
              <Text style={styles.bookTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.author} numberOfLines={1}>by {item.author}</Text>
              <Text style={styles.category}>{item.category}</Text>
              <Text style={styles.price}>₹{item.price}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9', padding: 12 },
  banner: { backgroundColor: '#F5F3EF', padding: 14, borderRadius: 12, marginBottom: 12, elevation: 1 },
  storeName: { fontSize: 20, fontWeight: 'bold', color: '#0F172A' },
  storeAddress: { fontSize: 13, color: '#475569', marginTop: 4 },
  bannerActions: { flexDirection: 'row', marginTop: 12 },
  callBtn: {
    flexDirection: 'row',
    backgroundColor: '#636380',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
    gap: 6,
  },
  btnText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 13 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#1E293B', marginBottom: 8 },
  card: { flexDirection: 'row', backgroundColor: '#F5F3EF', borderRadius: 10, padding: 10, marginBottom: 10 },
  image: { width: 70, height: 100, borderRadius: 6, backgroundColor: '#E2E8F0' },
  info: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  bookTitle: { fontSize: 15, fontWeight: 'bold', color: '#0F172A' },
  author: { fontSize: 13, color: '#64748B' },
  category: { fontSize: 11, color: '#636380', fontWeight: '600' },
  price: { fontSize: 16, fontWeight: 'bold', color: '#636380' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
});
