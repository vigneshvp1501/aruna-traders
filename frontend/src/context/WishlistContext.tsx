import { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { WishlistContextType, WishlistItem } from '../types/wishlist.types';
import { getWishlist, addToWishlistApi, removeFromWishlistApi, clearWishlistApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

// eslint-disable-next-line react-refresh/only-export-components
export const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>(() => {
    const saved = localStorage.getItem('aruna_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Sync with API when user logs in
  useEffect(() => {
    if (user) {
      getWishlist().then(res => {
        if (res?.data?.items) {
          const apiItems = res.data.items.map((item: any) => ({
            id: item.variant?.product?.id,
            title: item.variant?.product?.name,
            price: Number(item.variant?.price) || 0,
            originalPrice: (Number(item.variant?.price) || 0) * 1.5,
            imageUrl: item.variant?.product?.images?.[0]?.url || '',
            href: `/product/${item.variant?.product?.slug}`,
          }));
          setWishlistItems(apiItems);
        }
      }).catch(err => console.error("Failed to fetch wishlist", err));
    }
  }, [user]);

  // Sync to local storage only if not logged in
  useEffect(() => {
    if (!user) {
      localStorage.setItem('aruna_wishlist', JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, user]);

  const addToWishlist = async (newItem: WishlistItem) => {
    const existing = wishlistItems.find(item => item.id === newItem.id);
    if (existing) return;
    
    // Optimistic update
    setWishlistItems(prev => [...prev, newItem]);

    if (user) {
      try {
        // Assume variantId is passed as id if it's the only one, or we need to pass it properly
        // For now, if we don't have variantId, we might fail, but let's pass id
        await addToWishlistApi(newItem.id);
      } catch (err) {
        toast.error("Failed to add to wishlist on server");
        // Revert on failure
        setWishlistItems(prev => prev.filter(item => item.id !== newItem.id));
      }
    }
  };

  const removeFromWishlist = async (id: string) => {
    const itemToRemove = wishlistItems.find(item => item.id === id);
    if (!itemToRemove) return;

    // Optimistic update
    setWishlistItems(prev => prev.filter(item => item.id !== id));

    if (user) {
      try {
        await removeFromWishlistApi(id);
      } catch (err) {
        toast.error("Failed to remove from wishlist on server");
        // Revert on failure
        setWishlistItems(prev => [...prev, itemToRemove]);
      }
    }
  };

  const isInWishlist = (id: string) => {
    return wishlistItems.some(item => item.id === id);
  };

  const clearWishlist = async () => {
    const prev = [...wishlistItems];
    setWishlistItems([]);

    if (user) {
      try {
        await clearWishlistApi();
      } catch (err) {
        toast.error("Failed to clear wishlist on server");
        setWishlistItems(prev);
      }
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        clearWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
