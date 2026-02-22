import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '@/lib/api';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlistItems: Product[];
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: number) => Promise<void>;
  isInWishlist: (productId: number) => boolean;
  clearWishlist: () => Promise<void>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

interface WishlistProviderProps {
  children: ReactNode;
}

export const WishlistProvider: React.FC<WishlistProviderProps> = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  // Load wishlist from localStorage or API
  useEffect(() => {
    loadWishlist();
  }, [isAuthenticated]);

  const loadWishlist = async () => {
    try {
      setLoading(true);
      
      if (isAuthenticated) {
        // For authenticated users, load from server (simulated)
        const savedWishlist = localStorage.getItem('curtain_sara_wishlist');
        if (savedWishlist) {
          setWishlistItems(JSON.parse(savedWishlist));
        }
      } else {
        // For guest users, load from localStorage
        const savedWishlist = localStorage.getItem('curtain_sara_wishlist_guest');
        if (savedWishlist) {
          setWishlistItems(JSON.parse(savedWishlist));
        }
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveWishlist = (items: Product[]) => {
    const storageKey = isAuthenticated 
      ? 'curtain_sara_wishlist' 
      : 'curtain_sara_wishlist_guest';
    localStorage.setItem(storageKey, JSON.stringify(items));
  };

  const addToWishlist = async (product: Product) => {
    try {
      const isAlreadyInWishlist = wishlistItems.some(item => item.id === product.id);
      
      if (!isAlreadyInWishlist) {
        const newWishlistItems = [...wishlistItems, product];
        setWishlistItems(newWishlistItems);
        saveWishlist(newWishlistItems);
        
        // In a real app, you would also save to the server for authenticated users
        if (isAuthenticated) {
          // TODO: API call to save to server
        }
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (productId: number) => {
    try {
      const newWishlistItems = wishlistItems.filter(item => item.id !== productId);
      setWishlistItems(newWishlistItems);
      saveWishlist(newWishlistItems);
      
      // In a real app, you would also remove from server for authenticated users
      if (isAuthenticated) {
        // TODO: API call to remove from server
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      throw error;
    }
  };

  const isInWishlist = (productId: number) => {
    return wishlistItems.some(item => item.id === productId);
  };

  const clearWishlist = async () => {
    try {
      setWishlistItems([]);
      saveWishlist([]);
      
      if (isAuthenticated) {
        // TODO: API call to clear wishlist on server
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      throw error;
    }
  };

  const value: WishlistContextType = {
    wishlistItems,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    clearWishlist,
    loading
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextType => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
