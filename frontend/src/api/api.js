import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');
export const getMovies = (search) => api.get('/movies', { params: { search } });
export const getMovie = (id) => api.get(`/movies/${id}`);
export const createMovie = (data) => api.post('/movies', data);
export const updateMovie = (id, data) => api.put(`/movies/${id}`, data);
export const deleteMovie = (id) => api.delete(`/movies/${id}`);

export const getUsers = () => api.get('/users');
export const updateUserRole = (id, roles) => api.put(`/users/${id}/role`, { roles });
export const toggleUserStatus = (id) => api.put(`/users/${id}/status`);

export const getAnalyticsOverview = () => api.get('/analytics/overview');
export const getAnalyticsPopular = () => api.get('/analytics/popular');
export const getAnalyticsActivity = () => api.get('/analytics/activity');
export const recordView = (movieId, username) => api.post(`/analytics/view/${movieId}?username=${username}`);

export const getNotifications = () => api.get('/notifications');
export const getUnreadCount = () => api.get('/notifications/unread-count');
export const createNotification = (data) => api.post('/notifications', data);
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);
export const getAllNotifications = () => api.get('/notifications/all');
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);

export const getRooms = () => api.get('/rooms');
export const getRoom = (id) => api.get(`/rooms/${id}`);
export const createRoom = (data) => api.post('/rooms', data);
export const updateRoom = (id, data) => api.put(`/rooms/${id}`, data);
export const deleteRoom = (id) => api.delete(`/rooms/${id}`);

export const getGenres = () => api.get('/genres');
export const getGenre = (id) => api.get(`/genres/${id}`);
export const createGenre = (data) => api.post('/genres', data);
export const updateGenre = (id, data) => api.put(`/genres/${id}`, data);
export const deleteGenre = (id) => api.delete(`/genres/${id}`);

export const getSeats = (showtimeId) => api.get(`/seats/${showtimeId}`);
export const getSeatsStats = (showtimeId) => api.get(`/seats/${showtimeId}/stats`);
export const toggleSeat = (seatId) => api.put(`/seats/${seatId}/toggle`);
export const bookSeat = (seatId, data) => api.put(`/seats/${seatId}/book`, data);
export const releaseSeat = (seatId) => api.put(`/seats/${seatId}/release`);

export const getShowtimes = (params) => api.get('/showtimes', { params });
export const getShowtime = (id) => api.get(`/showtimes/${id}`);
export const createShowtime = (data) => api.post('/showtimes', data);
export const updateShowtime = (id, data) => api.put(`/showtimes/${id}`, data);
export const deleteShowtime = (id) => api.delete(`/showtimes/${id}`);

export const getTicket = (seatId) => api.get(`/tickets/${seatId}`);
export const getMyTickets = () => api.get('/tickets');
export const searchTickets = (username) => api.get('/tickets/search', { params: { username } });
export const getTicketsByShowtime = (showtimeId) => api.get(`/tickets/showtime/${showtimeId}`);
export const checkInSeat = (seatId) => api.put(`/tickets/${seatId}/checkin`);

export const createPayment = (seatId) => api.post(`/payments/create/${seatId}`);
export const getPaymentStatus = (seatId) => api.get(`/payments/status/${seatId}`);
export const approvePaymentManually = (seatId) => api.post(`/payments/approve-manual/${seatId}`);

export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const decodeQr = (imageBlob) => {
  const formData = new FormData();
  formData.append('image', imageBlob, 'qr.png');
  return api.post('/qr/decode', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export default api;
