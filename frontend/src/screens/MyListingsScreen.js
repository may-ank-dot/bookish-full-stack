import React, { useState, useContext, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';
import { AuthContext } from '../context/AuthContext';

export default function MyListingsScreen() {
  const { userRole, logout } = useContext(AuthContext);
  const isCompany = userRole?.toUpperCase() === 'COMPANY';

  const [activeTab, setActiveTab] = useState('BOOKS'); // 'BOOKS' | 'RECEIVED' | 'SENT'
  const [listings, setListings] = useState([]);
  const [receivedInquiries, setReceivedInquiries] = useState([]);
  const [sentInquiries, setSentInquiries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    setRefreshing(true);
    try {
      const booksRes = await apiClient.get('/api/books/my-listings');
      setListings(booksRes.data);

      if (!isCompany) {
        const [receivedRes, sentRes] = await Promise.all([
          apiClient.get('/api/inquiries/received'),
          apiClient.get('/api/inquiries/sent'),
        ]);
        setReceivedInquiries(receivedRes.data);
        setSentInquiries(sentRes.data);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [isCompany])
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

  const handleCallSeller = (phone) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`);
  };

  const handleWhatsAppSeller = (item) => {
    if (!item.sellerPhone) return;
    const cleanPhone = item.sellerPhone.replace(/\D/g, '');
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const text = encodeURIComponent(
      `Hi ${item.sellerName}, thanks for accepting my request on Bookiss for "${item.bookTitle}" (₹${item.bookPrice})! When and where can we meet to pick it up?`
    );
    Linking.openURL(`https://wa.me{formattedPhone}?text=${text}`);
  };

  const pendingReceivedCount = receivedInquiries.filter((i) => i.status === 'PENDING').length;

  const renderStatusBadge = (status) => (
    <Text
      style={[
        styles.reqBadge,
        status === 'ACCEPTED'
          ? styles.badgeAccepted
          : status === 'REJECTED'
          ? styles.badgeRejected
          : styles.badgePending,
      ]}
    >
      {status}
    </Text>
  );

  return (
    <View style={styles.container}>
      {/* Top Account Bar */}
      <View style={styles.topBar}>
        <Text style={styles.headerTitle}>My Activity</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={18} color="#FFF" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* 3-Tab Segmented Switcher */}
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
          style={[styles.tabBtn, activeTab === 'RECEIVED' && styles.tabActive]}
          onPress={() => setActiveTab('RECEIVED')}
        >
          <Text style={activeTab === 'RECEIVED' ? styles.tabTextActive : styles.tabText}>
            Received {pendingReceivedCount > 0 ? `(${pendingReceivedCount})` : ''}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'SENT' && styles.tabActive]}
          onPress={() => setActiveTab('SENT')}
        >
          <Text style={activeTab === 'SENT' ? styles.tabTextActive : styles.tabText}>
            Sent ({sentInquiries.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* TAB 1: MY LISTED BOOKS */}
      {activeTab === 'BOOKS' && (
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
                    <Ionicons name="checkmark-done" size={16} color="#F5F3EF" />
                    <Text style={styles.btnText}>Mark Sold</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.delBtn} onPress={() => deleteBook(item.id)}>
                  <Ionicons name="trash-outline" size={16} color="#F5F3EF" />
                  <Text style={styles.btnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* TAB 2: INCOMING BUY REQUESTS (AS SELLER) */}
           {/* TAB 3: SENT BUY REQUESTS (AS BUYER) */}
      {activeTab === 'SENT' && (
        <FlatList
          data={sentInquiries}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} />}
          ListEmptyComponent={
            <Text style={styles.empty}>You haven't sent any buy requests yet.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.bookRef} numberOfLines={1}>
                  📖 {item.bookTitle} (₹{item.bookPrice})
                </Text>
                {renderStatusBadge(item.status)}
              </View>

              <Text style={styles.buyerInfo}>
                Seller: <Text style={{ fontWeight: 'bold' }}>{item.sellerName}</Text>
                {item.sellerCity ? ` • ${item.sellerCity}` : ''}
              </Text>

              {item.status === 'ACCEPTED' && item.sellerPhone ? (
                <View style={styles.unlockedBox}>
                  <Text style={styles.unlockedTitle}>
                    🎉 Seller accepted! Contact to coordinate pickup:
                  </Text>
                  <Text style={styles.phoneText}>📞 {item.sellerPhone}</Text>

                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.callBtn}
                      onPress={() => handleCallSeller(item.sellerPhone)}
                    >
                      <Ionicons name="call" size={16} color="#F5F3EF" />
                      <Text style={styles.btnText}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.acceptBtn}
                      onPress={() => handleWhatsAppSeller(item)}
                    >
                      <Ionicons name="logo-whatsapp" size={16} color="#F5F3EF" />
                      <Text style={styles.btnText}>WhatsApp</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : item.status === 'PENDING' ? (
                <Text style={styles.pendingNote}>
                  🔒 Seller's contact number will unlock once they accept your request.
                </Text>
              ) : (
                <Text style={styles.rejectedNote}>
                  This request was declined by the seller.
                </Text>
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
  logoutBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#5E2A2B', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
  logoutText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  tabRow: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 10, padding: 4, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#F5F3EF', elevation: 1 },
  tabText: { color: '#475569', fontWeight: '600', fontSize: 12 },
  tabTextActive: { color: '#636380', fontWeight: 'bold', fontSize: 12 },
  card: { backgroundColor: '#F5F3EF', padding: 14, borderRadius: 12, marginBottom: 10, elevation: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', flex: 1, marginRight: 8 },
  price: { fontSize: 16, fontWeight: 'bold', color: '#636380' },
  status: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  avail: { color: '#636380' },
  sold: { color: '#94A3B8' },
  bookRef: { fontSize: 14, fontWeight: 'bold', color: '#1E293B', flex: 1, marginRight: 8 },
  reqBadge: { fontSize: 10, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
  badgePending: { backgroundColor: '#FEF3C7', color: '#B45309' },
  badgeAccepted: { backgroundColor: '#DCFCE7', color: '#15803D' },
  badgeRejected: { backgroundColor: '#FEE2E2', color: '#B91C1C' },
  buyerInfo: { fontSize: 13, color: '#475569', marginTop: 6 },
  msgBox: { backgroundColor: '#F8FAFC', padding: 10, borderRadius: 8, marginTop: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  msgText: { fontSize: 13, color: '#334155', fontStyle: 'italic' },
  unlockedBox: { backgroundColor: '#F0FDF4', padding: 10, borderRadius: 8, marginTop: 10, borderWidth: 1, borderColor: '#BBF7D0' },
  unlockedTitle: { fontSize: 12, fontWeight: '600', color: '#166534' },
  phoneText: { fontSize: 15, fontWeight: 'bold', color: '#0F172A', marginTop: 4 },
  pendingNote: { fontSize: 12, color: '#64748B', marginTop: 8, fontStyle: 'italic' },
  rejectedNote: { fontSize: 12, color: '#DC2626', marginTop: 8 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  soldBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#F59E0B', padding: 9, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 5 },
  callBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#636380', padding: 9, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 5 },
  acceptBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#636380', padding: 9, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 5 },
  delBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#DC2626', padding: 9, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 5 },
  btnText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 13 },
  empty: { textAlign: 'center', marginTop: 50, color: '#64748B', fontSize: 14 },
});
