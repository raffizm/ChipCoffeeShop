import api from './api';

// Membuat pesanan
export const createOrder = async (orderData) => {
  const response = await api.post('/orders', orderData);
  return response.data.data ?? response.data;
};

// Mengambil daftar pesanan Admin
export const getAdminOrders = async (params = {}) => {
  const response = await api.get('/orders', {
    params,
  });

  return response.data;
};

// Mengambil detail pesanan Admin
export const getAdminOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data.data ?? response.data;
};