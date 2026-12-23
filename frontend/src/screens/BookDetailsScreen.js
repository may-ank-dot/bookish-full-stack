import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';

export default function BookDetailsScreen({ route }) {
  const { book } = route.params;
  const [sending, setSending] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  const handleCall = () => {
    if (!book.sellerPhone) {
      return Alert.alert('Unavailable', 'Seller phone number not provided.');
    }
    Linking.openURL(`tel:${book.sellerPhone}`);
  };

  const handleWhatsApp = async () => {
    if (!book.sellerPhone) {
      return Alert.alert('Unavailable', 'Seller phone number not provided.');
    }
    const cleanPhone = book.sellerPhone.replace(/\D/g, '');
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const message = encodeURIComponent(
      `Hi ${book.sellerName}, I saw your book "${book.title}" on Bookiss for ₹${book.price}. Is it still available?`
    );

    const appUrl = `whatsapp://send?phone=${formattedPhone}&text=${message}`;
    const webUrl = `https://wa.me{formattedPhone}?text=${message}`;

    const supported = await Linking.canOpenURL(appUrl);
    await Linking.openURL(supported ? appUrl : webUrl);
  };

  const handleSendInquiry = async () => {
    if (sending || requestSent) return;

    setSending(true);
    try {
      await apiClient.post(`/api/inquiries/${book.id}`, {
        message: `Hi ${book.sellerName}, I'm interested in buying "${book.title}" for ₹${book.price}.`,
      });
      setRequestSent(true);
      Alert.alert(
        'Request Sent!',
        'Your buy request has been sent to the seller without sharing your personal number publicly.'
      );
    } catch (err) {
      Alert.alert('Notice', err.response?.data?.error || 'Could not send request');
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Swipeable Gallery for Multiple Book Photos */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {(book.imageUrls?.length > 0
            ? book.imageUrls
            : ['https://placehold.co']
          ).map((url, idx) => (
            <Image
              key={idx}
              source={{ uri: url }}
              style={[styles.cover, { width: 340, marginRight: 8 }]}
            />
          ))}
        </ScrollView>

        {book.imageUrls?.length > 1 && (
          <Text style={styles.swipeHint}>
            ← Swipe to view all {book.imageUrls.length} photos →
          </Text>
        )}

        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              book.bookCondition === 'SECOND_HAND' ? styles.usedBadge : styles.newBadge,
            ]}
          >
            <Text style={styles.badgeText}>
              {book.bookCondition === 'SECOND_HAND' ? 'SECOND HAND' : 'BRAND NEW'}
            </Text>
          </View>
          <Text style={styles.category}>{book.category}</Text>
        </View>

        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.author}>by {book.author}</Text>
        <Text style={styles.price}>₹{book.price}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>
          {book.description || 'No additional description provided by the seller.'}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Seller Information</Text>
        <View style={styles.sellerCard}>
          <Ionicons
            name={book.sellerType === 'COMPANY' ? 'storefront' : 'person-circle'}
            size={36}
            color="#636380"
          />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.sellerName}>{book.sellerName}</Text>
            <Text style={styles.sellerTag}>
              {book.sellerType === 'COMPANY'
                ? 'Verified Local Bookstore'
                : 'Individual Student / Reader'}
            </Text>
            <Text style={styles.location}>
              📍 {book.sellerAddress || `${book.city} (${book.zip})`}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={styles.bottomBar}>
        {book.sellerType === 'COMPANY' ? (
          <>
            <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
              <Ionicons name="call" size={20} color="#F5F3EF" />
              <Text style={styles.btnText}>Call Store</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.waBtn} onPress={handleWhatsApp}>
              <Ionicons name="logo-whatsapp" size={20} color="#F5F3EF" />
              <Text style={styles.btnText}>WhatsApp</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.callBtn, requestSent && styles.sentBtn]}
            onPress={handleSendInquiry}
            disabled={sending || requestSent}
          >
            {sending ? (
              <ActivityIndicator color="#F5F3EF" />
            ) : (
              <>
                <Ionicons
                  name={requestSent ? 'checkmark-circle' : 'chatbubble-ellipses'}
                  size={20}
                  color="#F5F3EF"
                />
                <Text style={styles.btnText}>
                  {requestSent ? 'Buy Request Sent' : 'Send Buy Request'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#F1F5F9' },
  container: { padding: 16, paddingBottom: 100 },
  cover: {
    height: 280,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    resizeMode: 'contain',
  },
  swipeHint: {
    textAlign: 'center',
    fontSize: 11,
    color: '#64748B',
    marginTop: 6,
  },
  badgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 10 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  usedBadge: { backgroundColor: '#FEF3C7' },
  newBadge: { backgroundColor: '#DBEAFE' },
  badgeText: { fontSize: 11, fontWeight: 'bold', color: '#1E293B' },
  category: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#0F172A', marginTop: 8 },
  author: { fontSize: 15, color: '#64748B', marginTop: 2 },
  price: { fontSize: 26, fontWeight: 'bold', color: '#636380', marginTop: 10 },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 16 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 6 },
  description: { fontSize: 14, color: '#475569', lineHeight: 20 },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sellerName: { fontSize: 16, fontWeight: 'bold', color: '#0F172A' },
  sellerTag: { fontSize: 12, color: '#636380', fontWeight: '600', marginTop: 2 },
  location: { fontSize: 12, color: '#64748B', marginTop: 4 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#F5F3EF',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#636380',
    padding: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  sentBtn: {
    backgroundColor: '#636380',
  },
  waBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#636380',
    padding: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  btnText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 15 },
});
