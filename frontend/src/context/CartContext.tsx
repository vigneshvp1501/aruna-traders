import { createContext, useState, useEffect, useContext } from 'react';
import type { ReactNode } from 'react';
import type { CartContextType, CartItem } from '../types/cart.types';
import { cartService } from '../services/cartService';
import { AuthContext } from './AuthContext';

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const auth = useContext(AuthContext);
  const user = auth?.user;
  
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('aruna_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Failed to parse cart from local storage');
      }
    }
    return [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    localStorage.setItem('aruna_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (user && !isSyncing) {
      syncCart();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const mapBackendCart = (backendCart: any): CartItem[] => {
    if (!backendCart || !backendCart.items) return [];
    return backendCart.items.map((item: any) => ({
      id: item.variant.id,
      variantId: item.variant.id,
      title: item.variant.attributes 
        ? `${item.variant.product.name} - ${item.variant.attributes.diameter ? item.variant.attributes.diameter.replace('mm','') + ' x ' + (item.variant.attributes.length || '').replace('mm','') + ' mm' : Object.values(item.variant.attributes).join(' ')}` 
        : item.variant.product.name,
      price: parseFloat(item.variant.price),
      imageUrl: item.variant.product.images?.[0]?.url || '',
      quantity: item.quantity
    }));
  };

  const syncCart = async () => {
    setIsSyncing(true);
    try {
      const backendCart = await cartService.getCart();
      
      // Basic merge: push local items to backend if not already there
      const localOnly = cartItems;
      for (const item of localOnly) {
        // Find if it exists in backend
        const exists = backendCart.items?.find((bi: any) => bi.variant.id === (item.variantId || item.id));
        if (!exists) {
          try {
            await cartService.addToCart(item.variantId || item.id, item.quantity);
          } catch (e) {
            console.error('Failed to sync local item to backend', e);
          }
        }
      }

      // Re-fetch the final state from backend
      const finalCart = await cartService.getCart();
      setCartItems(mapBackendCart(finalCart));
    } catch (error) {
      console.error('Failed to sync cart with backend:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const addToCart = async (newItem: Omit<CartItem, 'quantity'>) => {
    const targetId = newItem.variantId || newItem.id;
    
    // Optimistic UI Update
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === targetId || item.variantId === targetId);
      if (existingItem) {
        return prev.map(item =>
          (item.id === targetId || item.variantId === targetId)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...newItem, quantity: 1, variantId: targetId }];
    });

    if (user) {
      try {
        await cartService.addToCart(targetId, 1);
      } catch (error) {
        console.error('Add to cart failed:', error);
        syncCart(); // Rollback
        throw error; 
      }
    }
  };

  const removeFromCart = async (id: string) => {
    // Optimistic UI Update
    setCartItems(prev => prev.filter(item => item.id !== id && item.variantId !== id));

    if (user) {
      try {
        await cartService.removeFromCart(id);
      } catch (error) {
        console.error('Remove from cart failed:', error);
        syncCart(); // Rollback
      }
    }
  };

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity <= 0) {
      return removeFromCart(id);
    }
    
    // Optimistic UI Update
    setCartItems(prev =>
      prev.map(item => ((item.id === id || item.variantId === id) ? { ...item, quantity } : item))
    );

    if (user) {
      try {
        await cartService.updateQuantity(id, quantity);
      } catch (error) {
        console.error('Update quantity failed:', error);
        syncCart(); // Rollback
        throw error;
      }
    }
  };

  const clearCart = async () => {
    // Optimistic UI Update
    setCartItems([]);

    if (user) {
      try {
        await cartService.clearCart();
      } catch (error) {
        console.error('Clear cart failed:', error);
        syncCart(); // Rollback
      }
    }
  };

  const cartTotalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotalPrice = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartTotalItems,
        cartTotalPrice,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
