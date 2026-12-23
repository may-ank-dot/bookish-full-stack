import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/apiClient';
import { AuthContext } from '../context/AuthContext';

export default function SellBookScreen({ navigation }) {
  const { userRole } = useContext(AuthContext);
  const isCompany = userRole?.toUpperCase() === 'COMPANY';
  const minRequiredPhotos = isCompany ? 1 : 3;

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Fiction');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [photoUris, setPhotoUris] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 6,
      quality: 0.7,
    });

    if (!result.canceled) {
      const selected = result.assets.map((asset) => asset.uri);
      setPhotoUris((prev) => [...prev, ...selected].slice(0, 6));
    }
  };

  const removePhoto = (indexToRemove) => {
    setPhotoUris((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const uploadSinglePhoto = async (uri) => {
    const filename = uri.split('/').pop() || 'book.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1] === 'jpg' ? 'jpeg' : match[1]}` : 'image/jpeg';

    const formData = new FormData();
    formData.append('file', { uri, name: filename, type });

    const res = await apiClient.post('/api/books/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.imageUrl;
  };

  const handleSubmit = async () => {
    if (!title.trim() || !author.trim() || !price.trim()) {
      return Alert.alert('Missing Fields', 'Please enter book title, author, and price.');
    }

    if (photoUris.length < minRequiredPhotos) {
      return Alert.alert(
        'More Photos Required',
        isCompany
          ? 'Please upload at least 1 photo of the book.'
          : `Please upload at least 3 photos (front cover, back cover, and inner pages) so buyers can verify the book's condition. (${photoUris.length}/3 added)`
      );
    }

    setSubmitting(true);
    try {
      // Upload all selected photos to Cloudinary in parallel
      const uploadedUrls = await Promise.all(photoUris.map((uri) => uploadSinglePhoto(uri)));

      const endpoint = isCompany ? '/api/books/company/add' : '/api/books/client/sell';

      await apiClient.post(endpoint, {
        title: title.trim(),
        author: author.trim(),
        category: category.trim(),
        description: description.trim(),
        price: parseFloat(price),
        stock: 1,
        imageUrls: uploadedUrls,
      });

      Alert.alert('Success', 'Your book is now listed!');
      setTitle('');
      setAuthor('');
      setPrice('');
      setDescription('');
      setPhotoUris([]);
      navigation.navigate('Browse');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Could not list book');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>
        {isCompany ? 'Add Store Inventory' : 'Sell Second-Hand Book'}
      </Text>

      <Text style={styles.photoLabel}>
        Book Photos ({photoUris.length}/{minRequiredPhotos} minimum required)
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
        <TouchableOpacity style={styles.addPhotoBox} onPress={pickImages}>
          <Ionicons name="camera" size={28} color="#2563EB" />
          <Text style={styles.addPhotoText}>Add Photos</Text>
        </TouchableOpacity>

        {photoUris.map((uri, index) => (
          <View key={index} style={styles.thumbWrapper}>
            <Image source={{ uri }} style={styles.thumb} />
            <TouchableOpacity style={styles.removeBtn} onPress={() => removePhoto(index)}>
              <Ionicons name="close-circle" size={22} color="#DC2626" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <TextInput style={styles.input} placeholder="Book Title *" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Author Name *" value={author} onChangeText={setAuthor} />
      <TextInput style={styles.input} placeholder="Category (e.g., Fiction, Engineering) *" value={category} onChangeText={setCategory} />
      <TextInput style={styles.input} placeholder="Price (₹) *" keyboardType="numeric" value={price} onChangeText={setPrice} />
      <TextInput
        style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
        placeholder="Condition notes (e.g., no torn pages, lightly highlighted)"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>Publish Listing</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', flexGrow: 1 },
  heading: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', marginBottom: 12 },
  photoLabel: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 8 },
  photoRow: { flexDirection: 'row', marginBottom: 16 },
  addPhotoBox: {
    width: 100,
    height: 120,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#2563EB',
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  addPhotoText: { color: '#2563EB', fontSize: 12, fontWeight: 'bold', marginTop: 4 },
  thumbWrapper: { position: 'relative', marginRight: 10 },
  thumb: { width: 100, height: 120, borderRadius: 10, backgroundColor: '#E2E8F0' },
  removeBtn: { position: 'absolute', top: 4, right: 4, backgroundColor: '#fff', borderRadius: 12 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, marginBottom: 12 },
  submitBtn: { backgroundColor: '#16A34A', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
