import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import apiClient, { BASE_URL } from '../api/apiClient';
import { AuthContext } from '../context/AuthContext';

export default function SellBookScreen({ navigation }) {
  const { userToken, userRole } = useContext(AuthContext);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Fiction');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!title || !author || !price) {
      Alert.alert('Missing Fields', 'Please enter title, author, and price.');
      return;
    }

    setSubmitting(true);
    try {
      let uploadedImageUrl = null;

      // Step 1: Upload image if selected
    if (photoUri) {
      const filename = photoUri.split('/').pop() || 'book.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1] === 'jpg' ? 'jpeg' : match[1]}` : 'image/jpeg';

      const formData = new FormData();
      formData.append('file', {
        uri: photoUri,
        name: filename,
        type: type,
      });

      const uploadRes = await apiClient.post('/api/books/upload-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      uploadedImageUrl = uploadRes.data.imageUrl;
    }
      console.log("before s")
      // Step 2: Create book listing based on role
      const endpoint = userRole?.toUpperCase() === 'COMPANY'
        ? '/api/books/company/add'
        : '/api/books/client/sell';

      await apiClient.post(endpoint, {
        title,
        author,
        category,
        description,
        price: parseFloat(price),
        stock: 1,
        imageUrl: uploadedImageUrl,
      });

      Alert.alert('Success', 'Your book is now listed!');
      setTitle('');
      setAuthor('');
      setPrice('');
      setDescription('');
      setPhotoUri(null);
      navigation.navigate('Browse');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Could not list book');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>List a Book for Sale</Text>

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.preview} />
        ) : (
          <Text style={styles.imageText}>+ Tap to Select Book Photo</Text>
        )}
      </TouchableOpacity>

      <TextInput style={styles.input} placeholder="Book Title" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Author Name" value={author} onChangeText={setAuthor} />
      <TextInput style={styles.input} placeholder="Category (e.g., Fiction, Engineering)" value={category} onChangeText={setCategory} />
      <TextInput style={styles.input} placeholder="Price (₹)" keyboardType="numeric" value={price} onChangeText={setPrice} />
      <TextInput style={styles.input} placeholder="Short Description" multiline value={description} onChangeText={setDescription} />

      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
        <Text style={styles.submitText}>{submitting ? 'Listing...' : 'Publish Listing'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F1F5F9' },
  heading: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  imagePicker: { height: 160, borderWidth: 1, borderStyle: 'dashed', borderColor: '#94A3B8', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  preview: { width: '100%', height: '100%', borderRadius: 10 },
  imageText: { color: '#64748B', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, marginBottom: 12 },
  submitBtn: { backgroundColor: '#636380', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#F5F3EF', fontWeight: 'bold', fontSize: 16 },
});
