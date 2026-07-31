import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
});

export const getProducts = async (params = {}) => {
  const response = await api.get('/products', { params });
  return response.data;
};

export const getProductBySlug = async (slug: string) => {
  const response = await api.get(`/products/${slug}`);
  return response.data;
};

export const getWishlist = async () => {
  const response = await api.get('/wishlist');
  return response.data;
};

export const addToWishlistApi = async (productVariantId: string) => {
  const response = await api.post('/wishlist/items', { productVariantId });
  return response.data;
};

export const removeFromWishlistApi = async (productVariantId: string) => {
  const response = await api.delete(`/wishlist/items/${productVariantId}`);
  return response.data;
};

export const clearWishlistApi = async () => {
  const response = await api.delete('/wishlist');
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get('/categories');
  return response.data;
};

export const getCategoryBySlug = async (slug: string) => {
  const response = await api.get(`/categories/${slug}`);
  return response.data;
};

export const getBrands = async () => {
  const response = await api.get('/brands');
  return response.data;
};

export default api;
