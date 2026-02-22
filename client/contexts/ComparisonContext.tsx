import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Product } from '@/lib/api';

interface ComparisonContextType {
  comparisonItems: Product[];
  addToComparison: (product: Product) => void;
  removeFromComparison: (productId: number) => void;
  clearComparison: () => void;
  isInComparison: (productId: number) => boolean;
  canAddMore: boolean;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

interface ComparisonProviderProps {
  children: ReactNode;
}

export const ComparisonProvider: React.FC<ComparisonProviderProps> = ({ children }) => {
  const [comparisonItems, setComparisonItems] = useState<Product[]>([]);
  const maxItems = 4; // Maximum number of products to compare

  const addToComparison = (product: Product) => {
    if (comparisonItems.length >= maxItems) {
      return;
    }
    
    if (!comparisonItems.find(item => item.id === product.id)) {
      setComparisonItems([...comparisonItems, product]);
    }
  };

  const removeFromComparison = (productId: number) => {
    setComparisonItems(comparisonItems.filter(item => item.id !== productId));
  };

  const clearComparison = () => {
    setComparisonItems([]);
  };

  const isInComparison = (productId: number) => {
    return comparisonItems.some(item => item.id === productId);
  };

  const canAddMore = comparisonItems.length < maxItems;

  const value: ComparisonContextType = {
    comparisonItems,
    addToComparison,
    removeFromComparison,
    clearComparison,
    isInComparison,
    canAddMore
  };

  return (
    <ComparisonContext.Provider value={value}>
      {children}
    </ComparisonContext.Provider>
  );
};

export const useComparison = (): ComparisonContextType => {
  const context = useContext(ComparisonContext);
  if (context === undefined) {
    throw new Error('useComparison must be used within a ComparisonProvider');
  }
  return context;
};
