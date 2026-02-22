import { useState, useEffect, useRef } from "react";
import { Search, Filter, Grid3X3, List, Heart, ShoppingCart, Star, Loader2, Eye, Scale, Sparkles, TrendingUp, Zap, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { productsApi, handleApiError, Product } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import SEOHead, { generateBreadcrumbSchema } from "@/components/SEOHead";
import ProductFilters, { FilterValues } from "@/components/ProductFilters";
import QuickViewModal from "@/components/QuickViewModal";
import SmartSearch from "@/components/SmartSearch";
import ProductComparison from "@/components/ProductComparison";
import { useComparison } from "@/contexts/ComparisonContext";
import { useWishlist } from "@/contexts/WishlistContext";

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  
  const [filters, setFilters] = useState<FilterValues>({
    categories: [],
    priceRange: [0, 2000000],
    colors: [],
    materials: [],
    inStock: false,
    onSale: false
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showQuickView, setShowQuickView] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const { addToCart } = useCart();
  const { addToComparison, removeFromComparison, isInComparison, canAddMore, comparisonItems } = useComparison();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const categories = [
    { value: "all", label: "همه محصولات", icon: "🏠", color: "from-gray-500 to-gray-600" },
    { value: "blackout", label: "پرده‌های تاریک", icon: "🌙", color: "from-purple-500 to-indigo-600" },
    { value: "sheer", label: "پرده‌های شفاف", icon: "☀️", color: "from-emerald-500 to-teal-600" },
    { value: "classic", label: "پرده‌های کلاسیک", icon: "��", color: "from-amber-500 to-orange-600" },
    { value: "modern", label: "پرده‌های مد��ن", icon: "✨", color: "from-rose-500 to-pink-600" }
  ];

  const sortOptions = [
    { value: "newest", label: "جدیدترین", icon: Sparkles },
    { value: "price-low", label: "قیمت: کم به زیاد", icon: TrendingUp },
    { value: "price-high", label: "قیمت: زیاد به کم", icon: TrendingUp },
    { value: "rating", label: "بهترین امتیاز", icon: Star },
    { value: "popular", label: "محبوب‌ترین", icon: Award }
  ];

  // Intersection Observer for animations
  useEffect(() => {
    setIsVisible(true); // Always show products for now
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Load products from API
  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = {
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        search: searchTerm || undefined
      };
      const response = await productsApi.getAll(params);
      console.log('Products API response:', response);
      setProducts(response.data || []);
    } catch (error) {
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [selectedCategory, searchTerm]);

  // Apply filters and sorting
  const filteredAndSortedProducts = products
    .filter(product => {
      if (filters.categories.length > 0 && !filters.categories.includes(product.category)) return false;
      if (product.price < filters.priceRange[0] || product.price > filters.priceRange[1]) return false;
      if (filters.colors.length > 0) {
        const hasMatchingColor = product.colors.some(color => 
          filters.colors.some(filterColor => 
            color.toLowerCase().includes(filterColor.toLowerCase())
          )
        );
        if (!hasMatchingColor) return false;
      }
      if (filters.materials.length > 0 && product.material && !filters.materials.includes(product.material)) return false;
      if (filters.inStock && product.stock === 0) return false;
      if (filters.onSale && !product.original_price) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low": return a.price - b.price;
        case "price-high": return b.price - a.price;
        case "rating": return 4.5 - 4.2; // Mock rating sort
        case "popular": return Math.random() - 0.5; // Mock popularity sort
        default: return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  const handleAddToCart = async (productId: number) => {
    try {
      await addToCart(productId, 1);
      toast({
        title: "✨ اضافه شد",
        description: "محصول به سبد خرید اضافه شد",
        className: "bg-green-50 border-green-200",
      });
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در افزودن به سبد خرید",
        variant: "destructive",
      });
    }
  };

  const handleToggleWishlist = async (product: Product) => {
    try {
      if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
        toast({
          title: "💔 حذف شد",
          description: "محصول از علاقه‌مندی‌ها حذف شد",
          className: "bg-red-50 border-red-200",
        });
      } else {
        await addToWishlist(product);
        toast({
          title: "💖 اضافه شد",
          description: "محصول به علاقه‌مندی‌ها اضافه شد",
          className: "bg-pink-50 border-pink-200",
        });
      }
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در عملیات علاقه‌مندی",
        variant: "destructive",
      });
    }
  };

  const handleToggleComparison = (product: Product) => {
    if (isInComparison(product.id)) {
      removeFromComparison(product.id);
      toast({
        title: "🔍 حذف شد",
        description: "محصول از لیست مقایسه حذف شد",
        className: "bg-blue-50 border-blue-200",
      });
    } else {
      if (canAddMore) {
        addToComparison(product);
        toast({
          title: "⚖️ اضافه شد",
          description: "محصول به لیست مقایسه اضافه شد",
          className: "bg-purple-50 border-purple-200",
        });
      } else {
        toast({
          title: "حد اکثر محصولات",
          description: "حداکثر ۴ محصول قابل مقایسه است",
          variant: "destructive",
        });
      }
    }
  };

  const handleQuickView = (product: Product) => {
    setSelectedProduct(product);
    setShowQuickView(true);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const ProductCard = ({ product, index }: { product: Product, index: number }) => {
    const isHovered = hoveredProduct === product.id;
    const currentCategory = categories.find(cat => cat.value === product.category);
    
    return (
      <Card 
        className={`group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 bg-white/80 backdrop-blur-sm ${
          viewMode === 'list' ? 'flex' : ''
        }`}
        onMouseEnter={() => setHoveredProduct(product.id)}
        onMouseLeave={() => setHoveredProduct(null)}
        style={{ 
          animationDelay: `${index * 0.1}s`,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 0.6s ease-out'
        }}
      >
        {/* Product Image */}
        <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-48 flex-shrink-0' : 'h-64'}`}>
          <img
            src={product.image_url || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Status Badges */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            {product.status === 'inactive' && (
              <Badge className="bg-gray-500/90 backdrop-blur-sm text-white">
                غیرفعال
              </Badge>
            )}
            {product.stock === 0 && (
              <Badge className="bg-red-500/90 backdrop-blur-sm text-white">
                ناموجود
              </Badge>
            )}
            {product.original_price && (
              <Badge className={`bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg ${isHovered ? 'animate-pulse' : ''}`}>
                {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% تخفیف
              </Badge>
            )}
          </div>

          {/* Category Badge */}
          {currentCategory && (
            <div className="absolute top-3 left-3">
              <Badge className={`bg-gradient-to-r ${currentCategory.color} text-white shadow-lg backdrop-blur-sm`}>
                <span className="mr-1">{currentCategory.icon}</span>
                {currentCategory.label}
              </Badge>
            </div>
          )}

          {/* Action Buttons */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-2 transition-all duration-300 ${
            isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}>
            <Button
              size="icon"
              className="w-12 h-12 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-xl backdrop-blur-sm transform hover:scale-110 transition-all duration-300"
              onClick={() => handleQuickView(product)}
            >
              <Eye className="w-5 h-5" />
            </Button>
            <Button
              size="icon"
              className={`w-12 h-12 rounded-full shadow-xl backdrop-blur-sm transform hover:scale-110 transition-all duration-300 ${
                isInComparison(product.id)
                  ? 'bg-blue-500 hover:bg-blue-600 text-white'
                  : 'bg-white/90 hover:bg-white text-gray-800'
              }`}
              onClick={() => handleToggleComparison(product)}
            >
              <Scale className="w-5 h-5" />
            </Button>
          </div>

          {/* Quick Add to Cart */}
          <div className={`absolute bottom-3 left-3 right-3 transition-all duration-300 ${
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <Button
              onClick={() => handleAddToCart(product.id)}
              disabled={product.stock === 0 || product.status === 'inactive'}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-xl backdrop-blur-sm persian text-sm"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              {product.stock === 0 ? "ناموجود" : 
               product.status === 'inactive' ? "غیرفعال" : 
               "افزودن به سبد"}
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <CardContent className="p-6 flex-1">
          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-4 h-4 ${i < 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                />
              ))}
            </div>
            <span className="text-sm font-medium">4.5</span>
            <span className="text-sm text-gray-500">(24)</span>
          </div>

          {/* Product Name */}
          <h3 className="font-bold text-lg mb-3 persian line-clamp-2 group-hover:text-purple-600 transition-colors">
            {product.name}
          </h3>

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {product.colors.slice(0, 3).map((color, index) => (
                <Badge key={index} variant="secondary" className="text-xs persian bg-gray-100 hover:bg-gray-200 transition-colors">
                  {color}
                </Badge>
              ))}
              {product.colors.length > 3 && (
                <Badge variant="secondary" className="text-xs bg-gray-100">
                  +{product.colors.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-3 mb-4">
            <span className="font-bold text-xl persian text-gray-900">
              {formatPrice(product.price)} تومان
            </span>
            {product.original_price && (
              <span className="text-sm text-gray-500 line-through persian">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-2 text-sm text-gray-600">
            {product.material && (
              <div className="persian">
                <span className="font-medium">جنس:</span> {product.material}
              </div>
            )}
            <div className="persian">
              <span className="font-medium">موجودی:</span> {product.stock} عدد
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-6">
            <Button
              onClick={() => handleToggleWishlist(product)}
              variant="outline"
              size="icon"
              className={`transition-all duration-300 ${
                isInWishlist(product.id)
                  ? 'bg-pink-50 border-pink-200 hover:bg-pink-100'
                  : 'hover:bg-gray-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-pink-500 text-pink-500' : ''}`} />
            </Button>
            
            <Button
              onClick={() => handleAddToCart(product.id)}
              disabled={product.stock === 0 || product.status === 'inactive'}
              className="flex-1 persian bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-300"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              {product.stock === 0 ? "ناموجود" : 
               product.status === 'inactive' ? "غیرفعال" : 
               "افزودن به سبد"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            <span className="persian text-lg font-medium">در حال بارگذاری محصولات...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
      <SEOHead
        title="محصولات - فروشگاه پرده‌های مدرن"
        description="مشاهده و خرید انواع پرده‌های مدرن، کلاسیک، تاریک و شفاف با بهترین قیمت و کیفیت"
        keywords="پرده مدرن، پرده تاریک، پرده شفاف، خرید پرده آنلاین، قیمت پرده"
        ogTitle="محصولات پرده‌های مدرن"
        ogDescription="بهترین کالکشن پرده‌های مدرن ایران"
        ogImage="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
        canonicalUrl={`${window.location.origin}/products`}
        schemaMarkup={generateBreadcrumbSchema([
          { name: "خانه", url: "/" },
          { name: "محصولات", url: "/products" }
        ])}
      />

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 right-20 w-64 h-64 bg-purple-100/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-blue-100/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Header */}
      <section className="py-16 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        </div>
        
        <div className="container relative z-10">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-white/20 text-white border-white/30">
              <Sparkles className="w-4 h-4 mr-2" />
              کالکشن کامل پرده‌ها
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 persian">
              فروشگاه محصولات
            </h1>
            <p className="text-xl text-purple-100 persian max-w-2xl mx-auto">
              انتخاب کنید از میان بهترین پرده‌های ��یران با کیفیت و طراحی بی‌نظیر
            </p>
          </div>

          {/* Smart Search */}
          <div className="max-w-2xl mx-auto">
            <SmartSearch onSearch={setSearchTerm} />
          </div>
        </div>
      </section>

      {/* Filters and Controls */}
      <section className="py-8 bg-white/50 backdrop-blur-sm border-b">
        <div className="container">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Category Filters */}
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <Button
                  key={category.value}
                  onClick={() => setSelectedCategory(category.value)}
                  variant={selectedCategory === category.value ? "default" : "outline"}
                  className={`persian transition-all duration-300 ${
                    selectedCategory === category.value
                      ? `bg-gradient-to-r ${category.color} text-white shadow-lg transform scale-105`
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="mr-2">{category.icon}</span>
                  {category.label}
                </Button>
              ))}
            </div>

            {/* View Controls */}
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="persian"
              >
                <Filter className="w-4 h-4 mr-2" />
                فیلترها
              </Button>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 persian">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value} className="persian">
                      <div className="flex items-center gap-2">
                        <option.icon className="w-4 h-4" />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex items-center gap-2 border rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("grid")}
                  className="w-8 h-8"
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("list")}
                  className="w-8 h-8"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section ref={sectionRef} className="py-12">
        <div className="container">
          <div className="flex gap-8">
            {/* Sidebar Filters */}
            {showFilters && (
              <div className="w-80 flex-shrink-0">
                <ProductFilters
                  filters={filters}
                  onFiltersChange={setFilters}
                  onClearFilters={() => setFilters({
                    categories: [],
                    priceRange: [0, 2000000],
                    colors: [],
                    materials: [],
                    inStock: false,
                    onSale: false
                  })}
                />
              </div>
            )}

            {/* Products Grid */}
            <div className="flex-1">
              {filteredAndSortedProducts.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Search className="w-12 h-12 text-gray-500" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 persian text-gray-700">محصولی یافت نشد</h3>
                  <p className="text-gray-500 persian mb-6">
                    لطفاً فیلترهای خود را تغییر دهید یا جستجوی دیگری انجام دهید
                  </p>
                  <Button onClick={() => {
                    setSelectedCategory("all");
                    setSearchTerm("");
                    setFilters({
                      categories: [],
                      priceRange: [0, 2000000],
                      colors: [],
                      materials: [],
                      inStock: false,
                      onSale: false
                    });
                  }} className="persian">
                    پاک کردن فیلترها
                  </Button>
                </div>
              ) : (
                <>
                  {/* Results Count */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                        {filteredAndSortedProducts.length} محصول
                      </Badge>
                      {selectedCategory !== "all" && (
                        <Badge variant="outline" className="persian">
                          دسته: {categories.find(c => c.value === selectedCategory)?.label}
                        </Badge>
                      )}
                    </div>
                    
                    {comparisonItems.length > 0 && (
                      <Button
                        onClick={() => setShowComparison(true)}
                        className="persian bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                      >
                        <Scale className="w-4 h-4 mr-2" />
                        مقایسه ({comparisonItems.length})
                      </Button>
                    )}
                  </div>

                  {/* Products Grid */}
                  <div className={
                    viewMode === "grid" 
                      ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8" 
                      : "space-y-6"
                  }>
                    {filteredAndSortedProducts.map((product, index) => (
                      <ProductCard key={product.id} product={product} index={index} />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      {showQuickView && selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          isOpen={showQuickView}
          onClose={() => setShowQuickView(false)}
        />
      )}

      {showComparison && (
        <ProductComparison
          isOpen={showComparison}
          onClose={() => setShowComparison(false)}
        />
      )}
    </div>
  );
};

export default Products;
