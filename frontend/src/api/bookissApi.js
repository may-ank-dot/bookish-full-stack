import api from './client';

// A. AUTHENTICATION (/api/auth)
export const authApi = {
  registerClient: (data) => api.post('/auth/register', data),
  registerCompany: (data) => api.post('/auth/register-company', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data), // { email, otp, newPassword }
};

// B. CLIENT PROFILE (/api/client)
export const clientApi = {
  getProfile: () => api.get('/client/profile'),
  updateProfile: (data) => api.put('/client/profile', data),
  changePassword: (data) => api.patch('/client/change-password', data),
  deleteProfile: () => api.delete('/client/profile'),
};

// C. COMPANIES / BOOKSTORES (/api/companies)
export const companyApi = {
  listByCity: (city) => api.get('/companies', { params: { city } }),
  getById: (id) => api.get(`/companies/${id}`),
  getMe: () => api.get('/companies/me'),
};

// D. BOOKS & INVENTORY (/api/books)
export const booksApi = {
  search: (params) => api.get('/books', { params }),
  getByCompany: (companyId) => api.get(`/books/company/${companyId}`),
  getById: (id) => api.get(`/books/${id}`),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/books/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadImages: async (files) => {
    const responses = await Promise.all(
      files.map((file) => booksApi.uploadImage(file))
    );
    return responses.map((res) => res.data.imageUrl).filter(Boolean);
  },
  clientSell: (data) => api.post('/books/client/sell', data),
  companyAdd: (data) => api.post('/books/company/add', data),
  getMyListings: () => api.get('/books/my-listings'),
  update: (id, data) => api.put(`/books/${id}`, data),
  markSold: (id) => api.patch(`/books/${id}/sold`),
  remove: (id) => api.delete(`/books/${id}`),
};

// E. PRIVACY-FIRST BUY INQUIRIES (/api/inquiries)
export const inquiriesApi = {
  send: (bookId, message) => api.post(`/inquiries/${bookId}`, { message }),
  getReceived: () => api.get('/inquiries/received'),
  getSent: () => api.get('/inquiries/sent'),
  updateStatus: (id, status) => api.patch(`/inquiries/${id}/status`, { status }),
};