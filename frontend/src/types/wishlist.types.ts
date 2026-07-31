export interface WishlistItem {
  id: string;
  title: string;
  price?: number;
  imageUrl: string;
  originalPrice?: number;
  href?: string;
}

export interface WishlistContextType {
  wishlistItems: WishlistItem[];
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
}
