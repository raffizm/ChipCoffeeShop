
import api from './api';

export const getProducts = async () => {
  const response = await api.get('/products');

  return response.data.data ?? response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data.data ?? response.data;
};

// Mengambil seluruh produk untuk Admin
export const getAdminProducts = async (params = {}) => {
  const response = await api.get('/products', {
    params: {
      ...params,
      per_page: params.per_page || 100,
    },
  });

  return response.data;
};

// Membuat FormData produk
const createProductFormData = (productData) => {
  const formData = new FormData();

  formData.append('name', productData.name);
  formData.append('description', productData.description ?? '');
  formData.append('price', productData.price);
  formData.append('category', productData.category);
  formData.append('stock', productData.stock);

  if (productData.image) {
    formData.append('image', productData.image);
  }

  return formData;
};

// Menambahkan produk
export const createProduct = async (productData) => {
  const formData = createProductFormData(productData);

  const response = await api.post('/products', formData);

  return response.data;
};

// Mengubah produk
export const updateProduct = async (id, productData) => {
  const formData = createProductFormData(productData);

  // Laravel membutuhkan method spoofing untuk multipart update
  formData.append('_method', 'PUT');

  const response = await api.post(`/products/${id}`, formData);

  return response.data;
};

// Menghapus produk
export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};