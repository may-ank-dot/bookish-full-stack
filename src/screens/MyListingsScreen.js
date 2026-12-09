import React, { useState, useContext, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';
import { AuthContext } from '../context/AuthContext';

export default function MyListingsScreen() {
  const { logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('BOOKS'); // 'BOOKS' or 'REQUESTS'
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    setRefreshing(true);
    try {
      const [booksRes, inquiriesRes] = await Promise.all([
        apiClient.get('/api/books/my-listings'),
        apiClient.get('/api/inquiries/received'),
      ]);
      setListings(booksRes.data);
      setInquiries(inquiriesRes.data);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const markAsSold = async (id) => {
    try {
      await apiClient.patch(`/api/books/${id}/sold`);
      loadData();
    } catch (err) {
      Alert.alert('Error', 'Could not update book status');
    }
  };

  const deleteBook = (id) => {
    Alert.alert('Delete Book', 'Are you sure you want to remove this listing?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.delete(`/api/books/${id}`);
            loadData();
          } catch (err) {
            Alert.alert('Error', 'Could not delete book');
          }
        },
      },
    ]);
  };

  const handleInquiryResponse = async (inquiryId, status) => {
    try {
      await apiClient.patch(`/api/inquiries/${inquiryId}/status`, { status });
      loadData();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Could not update request');
    }
  };

  const pendingCount = inquiries.filter((i) => i.status === 'PENDING').length;

  return (
    <View style={styles.container}>
      {/* Top Account Bar */}
      <View style={styles.topBar}>
        <Text style={styles.headerTitle}>Seller Dashboard</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={18} color="#DC2626" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Segmented Tab Switcher */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'BOOKS' && styles.tabActive]}
          onPress={() => setActiveTab('BOOKS')}
        >
          <Text style={activeTab === 'BOOKS' ? styles.tabTextActive : styles.tabText}>
            My Books ({listings.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'REQUESTS' && styles.tabActive]}
          onPress={() => setActiveTab('REQUESTS')}
        >
          <Text style={activeTab === 'REQUESTS' ? styles.tabTextActive : styles.tabText}>
            Buy Requests {pendingCount > 0 ? `(${pendingCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab 1: My Listed Books */}
      {activeTab === 'BOOKS' ? (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} />}
          ListEmptyComponent={
            <Text style={styles.empty}>You haven't listed any books yet.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.price}>₹{item.price}</Text>
              </View>

              <Text style={[styles.status, item.stock > 0 ? styles.avail : styles.sold]}>
                {item.stock > 0 ? '● Available for Sale' : '● Marked as Sold'}
              </Text>

              <View style={styles.actions}>
                {item.stock > 0 && (
                  <TouchableOpacity style={styles.soldBtn} onPress={() => markAsSold(item.id)}>
                    <Ionicons name="checkmark-done" size={16} color="#fff" />
                    <Text style={styles.btnText}>Mark Sold</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.delBtn} onPress={() => deleteBook(item.id)}>
                  <Ionicons name="trash-outline" size={16} color="#fff" />
                  <Text style={styles.btnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      ) : (
        /* Tab 2: Incoming Buy Requests */
        <FlatList
          data={inquiries}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} />}
          ListEmptyComponent={
            <Text style={styles.empty}>No buy requests received yet.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.bookRef} numberOfLines={1}>
                  📖 {item.bookTitle} (₹{item.bookPrice})
                </Text>
                <Text
                  style={[
                    styles.reqBadge,
                    item.status === 'ACCEPTED'
                      ? styles.badgeAccepted
                      : item.status === 'REJECTED'
                      ? styles.badgeRejected
                      : styles.badgePending,
                  ]}
                >
                  {item.status}
                </Text>
              </View>

              <Text style={styles.buyerInfo}>
                From: <Text style={{ fontWeight: 'bold' }}>{item.buyerName}</Text>
                {item.buyerCity ? ` • ${item.buyerCity}` : ''}
              </Text>

              <View style={styles.msgBox}>
                <Text style={styles.msgText}>"{item.message}"</Text>
              </View>

              {item.status === 'PENDING' && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.acceptBtn}
                    onPress={() => handleInquiryResponse(item.id, 'ACCEPTED')}
                  >
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.btnText}>Accept Request</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.delBtn}
                    onPress={() => handleInquiryResponse(item.id, 'REJECTED')}
                  >
                    <Ionicons name="close" size={16} color="#fff" />
                    <Text style={styles.btnText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 14, backgroundColor: '#F1F5F9' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#0F172A' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEE2E2', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
  logoutText: { color: '#DC2626', fontWeight: 'bold', fontSize: 13 },
  tabRow: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 10, padding: 4, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#fff', elevation: 1 },
  tabText: { color: '#475569', fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: '#2563EB', fontWeight: 'bold', fontSize: 13 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, marginBottom: 10, elevation: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', flex: 1, marginRight: 8 },
  price: { fontSize: 16, fontWeight: 'bold', color: '#16A34A' },
  status: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  avail: { color: '#16A34A' },
  sold: { color: '#94A3B8' },
  bookRef: { fontSize: 14, fontWeight: 'bold', color: '#1E293B', flex: 1, marginRight: 8 },
  reqBadge: { fontSize: 10, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
  badgePending: { backgroundColor: '#FEF3C7', color: '#B45309' },
  badgeAccepted: { backgroundColor: '#DCFCE7', color: '#15803D' },
  badgeRejected: { backgroundColor: '#FEE2E2', color: '#B91C1C' },
  buyerInfo: { fontSize: 13, color: '#475569', marginTop: 6 },
  msgBox: { backgroundColor: '#F8FAFC', padding: 10, borderRadius: 8, marginTop: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  msgText: { fontSize: 13, color: '#334155', fontStyle: 'italic' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  soldBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#F59E0B', padding: 9, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 5 },
  acceptBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#16A34A', padding: 9, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 5 },
  delBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#DC2626', padding: 9, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 5 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  empty: { textAlign: 'center', marginTop: 50, color: '#64748B', fontSize: 14 },
});