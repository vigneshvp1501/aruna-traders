import { apiClient } from './authService';

export const cartService = {
  getCart: async () => {
    const { data } = await apiClient.get('/cart');
    return data.data;
  },
  
  addToCart: async (variantId: string, quantity: number) => {
    const { data } = await apiClient.post('/cart/items', { variantId, quantity });
    return data.data;
  },

  updateQuantity: async (variantId: string, quantity: number) => {
    const { data } = await apiClient.put(`/cart/items/${variantId}`, { quantity });
    return data.data;
  },

  removeFromCart: async (variantId: string) => {
    const { data } = await apiClient.delete(`/cart/items/${variantId}`);
    return data.data;
  },

  clearCart: async () => {
    const { data } = await apiClient.delete('/cart');
    return data.data;
  },
};
