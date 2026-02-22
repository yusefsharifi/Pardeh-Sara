import { useState, useEffect, useRef } from "react";
import { Search, Clock, TrendingUp, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'product' | 'category' | 'recent' | 'trending';
  count?: number;
}

interface SmartSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  value?: string;
}

const SmartSearch = ({ onSearch, placeholder = "جستجو در محصولات...", value = "" }: SmartSearchProps) => {
  const [searchTerm, setSearchTerm] = useState(value);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionRef = useRef<HTMLDivElement>(null);

  // Mock data for suggestions
  const mockSuggestions: SearchSuggestion[] = [
    { id: '1', text: 'پرده تاریک', type: 'category', count: 25 },
    { id: '2', text: 'پرده شفاف', type: 'category', count: 18 },
    { id: '3', text: 'پرده مخمل', type: 'product', count: 12 },
    { id: '4', text: 'پرده آبی', type: 'product', count: 8 },
    { id: '5', text: 'پرده کلاسیک', type: 'category', count: 15 },
    { id: '6', text: 'پرده اتاق خواب', type: 'trending', count: 32 },
    { id: '7', text: 'پرده پذیرایی', type: 'trending', count: 28 },
    { id: '8', text: 'پرده کودک', type: 'product', count: 10 }
  ];

  const trendingSearches = [
    'پرده تاریک اتاق خواب',
    'پرده شفاف مدرن',
    'پرده مخمل لوکس',
    'پرده ضد نور'
  ];

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('curtain_sara_recent_searches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    // Filter suggestions based on search term
    if (searchTerm.length > 0) {
      const filtered = mockSuggestions.filter(suggestion =>
        suggestion.text.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [searchTerm]);

  useEffect(() => {
    // Close suggestions when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionRef.current &&
        !suggestionRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearch = (query: string) => {
    if (query.trim()) {
      // Add to recent searches
      const newRecentSearches = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
      setRecentSearches(newRecentSearches);
      localStorage.setItem('curtain_sara_recent_searches', JSON.stringify(newRecentSearches));
      
      onSearch(query);
      setShowSuggestions(false);
    }
  };

  const handleInputChange = (value: string) => {
    setSearchTerm(value);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setSearchTerm(suggestion.text);
    handleSearch(suggestion.text);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('curtain_sara_recent_searches');
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'recent':
        return <Clock className="w-4 h-4 text-muted-foreground" />;
      case 'trending':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      default:
        return <Search className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getSuggestionBadge = (type: string) => {
    switch (type) {
      case 'category':
        return <Badge variant="secondary" className="text-xs">دسته‌بندی</Badge>;
      case 'trending':
        return <Badge variant="default" className="text-xs bg-green-600">محبوب</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={searchTerm}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch(searchTerm);
            } else if (e.key === 'Escape') {
              setShowSuggestions(false);
            }
          }}
          placeholder={placeholder}
          className="pr-10 persian"
        />
        {searchTerm && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute left-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
            onClick={() => {
              setSearchTerm('');
              setShowSuggestions(false);
              onSearch('');
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <Card ref={suggestionRef} className="absolute top-full left-0 right-0 z-50 mt-1 max-h-96 overflow-y-auto">
          <CardContent className="p-0">
            {/* Search Suggestions */}
            {suggestions.length > 0 && (
              <div className="p-4">
                <h4 className="text-sm font-medium mb-3 persian">پیشنهادات جستجو</h4>
                <div className="space-y-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full flex items-center justify-between p-2 hover:bg-muted rounded-md text-right"
                    >
                      <div className="flex items-center gap-3">
                        {getSuggestionIcon(suggestion.type)}
                        <span className="text-sm persian">{suggestion.text}</span>
                        {getSuggestionBadge(suggestion.type)}
                      </div>
                      {suggestion.count && (
                        <span className="text-xs text-muted-foreground">
                          {suggestion.count} محصول
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Searches */}
            {suggestions.length === 0 && recentSearches.length > 0 && (
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium persian">جستجوهای اخیر</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearRecentSearches}
                    className="text-xs persian"
                  >
                    پاک کردن
                  </Button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick({ id: `recent-${index}`, text: search, type: 'recent' })}
                      className="w-full flex items-center gap-3 p-2 hover:bg-muted rounded-md text-right"
                    >
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm persian">{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Trending Searches */}
            {suggestions.length === 0 && (
              <>
                {recentSearches.length > 0 && <Separator />}
                <div className="p-4">
                  <h4 className="text-sm font-medium mb-3 persian">جستجوهای محبوب</h4>
                  <div className="space-y-2">
                    {trendingSearches.map((search, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick({ id: `trending-${index}`, text: search, type: 'trending' })}
                        className="w-full flex items-center gap-3 p-2 hover:bg-muted rounded-md text-right"
                      >
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm persian">{search}</span>
                        <Badge variant="default" className="text-xs bg-green-600">محبوب</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* No Results */}
            {searchTerm && suggestions.length === 0 && (
              <div className="p-4 text-center">
                <p className="text-sm text-muted-foreground persian">
                  نتیجه‌ای برای "{searchTerm}" پیدا نشد
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSearch(searchTerm)}
                  className="mt-2 persian"
                >
                  جستجو در تمام محصولات
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SmartSearch;
