import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import {
  View, Text, TextInput, FlatList, Image, TouchableOpacity,
  StyleSheet, ScrollView, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';

const CATEGORIES = ['All', 'Fiction', 'Engineering', 'Competitive Exams', 'School', 'Business'];
const CONDITIONS = [
  { label: 'All Books', value: null },
  { label: 'Brand New', value: 'NEW' },
  { label: 'Second Hand', value: 'SECOND_HAND' },
];

export default function HomeScreen({ navigation }) {
  const { userCity } = useContext(AuthContext);
  const [city, setCity] = useState(userCity || '');
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCondition, setSelectedCondition] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBooks = async (overrideCity) => {
    const activeCity = typeof overrideCity === 'string' ? overrideCity : city;
    setRefreshing(true);
    try {
      const params = {};
      if (activeCity && activeCity.trim()) params.city = activeCity.trim();
      if (title.trim()) params.title = title.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedCondition) params.condition = selectedCondition;

      const res = await apiClient.get('/api/books', { params });
      setBooks(res.data);
    } catch (err) {
      console.error('Error fetching books:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (userCity) {
      setCity(userCity);
      fetchBooks(userCity);
    }
  }, [userCity]);

  useEffect(() => {
    fetchBooks(city || userCity);
  }, [selectedCategory, selectedCondition]);

  return (
    <View style={styles.container}>
      {/* Top Location & Search Header */}
      <View style={styles.headerCard}>
        <View style={styles.locationRow}>
          <Ionicons name="location" size={18} color="#636380" />
          <TextInput
            style={styles.cityInput}
            placeholder="Enter City (e.g., Muzaffarpur)"
            value={city}
            onChangeText={setCity}
            onSubmitEditing={() => fetchBooks()}
          />
          <TouchableOpacity style={styles.applyBtn} onPress={() => fetchBooks()}>
            <Text style={styles.applyText}>Apply</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by book title..."
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={fetchBooks}
          />
          {title.length > 0 && (
            <TouchableOpacity onPress={() => { setTitle(''); fetchBooks(); }}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Condition Segmented Filter */}
      <View style={styles.segmentRow}>
        {CONDITIONS.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.segmentBtn, selectedCondition === item.value && styles.segmentActive]}
            onPress={() => setSelectedCondition(item.value)}
          >
            <Text style={selectedCondition === item.value ? styles.segmentTextActive : styles.segmentText}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Category Chips */}
      <View style={{ height: 42 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, selectedCategory === cat && styles.chipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={selectedCategory === cat ? styles.chipTextActive : styles.chipText}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Book List */}
      <FlatList
        data={books}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchBooks()} />}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="book-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyText}>No books found in {city || 'this area'}.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('BookDetails', { book: item })}
          >
           <Image
             source={{ uri: item.imageUrls?.[0] || 'https://placehold.co' }}

             style={styles.image}
           />
            <View style={styles.info}>
              <View>
                <Text style={styles.bookTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.author} numberOfLines={1}>by {item.author}</Text>
              </View>

              <View style={styles.metaRow}>
                <Text style={[styles.tag, item.bookCondition === 'SECOND_HAND' ? styles.tagUsed : styles.tagNew]}>
                  {item.bookCondition === 'SECOND_HAND' ? 'Second Hand' : 'Brand New'}
                </Text>
                <Text style={styles.catLabel}>{item.category}</Text>
              </View>

              <View style={styles.bottomRow}>
                <Text style={styles.price}>₹{item.price}</Text>
                <Text style={styles.seller} numberOfLines={1}>
                  {item.sellerType === 'COMPANY' ? '🏪 ' : '👤 '}{item.sellerName}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingTop: 10 },
  headerCard: { backgroundColor: '#FFF', padding: 10, borderRadius: 12, marginBottom: 10, elevation: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: '#636380', paddingBottom: 8, marginBottom: 8 },
  cityInput: { flex: 1, marginLeft: 6, fontWeight: '600', color: '#0F172A' },
  applyBtn: { backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 6 },
  applyText: { color: '#636380', fontWeight: 'bold', fontSize: 12 },
  searchRow: { flexDirection: 'row', alignItems: 'center' },
  searchInput: { flex: 1, marginLeft: 8, color: '#0F172A' },
  segmentRow: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 8, padding: 3, marginBottom: 10 },
  segmentBtn: { flex: 1, paddingVertical: 6, alignItems: 'center', borderRadius: 6 },
  segmentActive: { backgroundColor: '#F5F3EF' },
  segmentText: { fontSize: 12, color: '#475569', fontWeight: '600' },
  segmentTextActive: { fontSize: 12, color: '#636380', fontWeight: 'bold' },
  chip: { paddingHorizontal: 14, paddingVertical: 6, backgroundColor: '#F5F3EF', borderRadius: 20, marginRight: 8, height: 32, justifyContent: 'center' },
  chipActive: { backgroundColor: '#636380' },
  chipText: { color: '#475569', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#F5F3EF', fontSize: 12, fontWeight: 'bold' },
  card: { flexDirection: 'row', backgroundColor: '#F5F3EF', borderRadius: 12, padding: 10, marginBottom: 10, elevation: 1 },
  image: { width: 82, height: 112, borderRadius: 8, backgroundColor: '#E2E8F0' },
  info: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  bookTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A' },
  author: { fontSize: 13, color: '#64748B', marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { fontSize: 10, fontWeight: 'bold', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  tagUsed: { backgroundColor: '#FEF3C7', color: '#B45309' },
  tagNew: { backgroundColor: '#DBEAFE', color: '#1D4ED8' },
  catLabel: { fontSize: 11, color: '#64748B' },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 17, fontWeight: 'bold', color: '#636380' },
  seller: { fontSize: 11, color: '#475569', maxWidth: 130 },
  emptyBox: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#64748B', marginTop: 10, fontSize: 15 },
});
