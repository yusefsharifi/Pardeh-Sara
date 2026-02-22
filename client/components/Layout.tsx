import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, Menu, X, User, LogOut, Scale, Heart, Sparkles, Search, Bell, Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useComparison } from "@/contexts/ComparisonContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "@/components/ui/use-toast";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const { comparisonItems } = useComparison();
  const { wishlistItems } = useWishlist();

  const isActive = (path: string) => location.pathname === path;

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Dark mode effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navigationItems = [
    { path: "/", label: "خانه", icon: "🏠" },
    { path: "/products", label: "محصولات", icon: "🛒" },
    { path: "/gallery", label: "گالری", icon: "🖼️" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white relative">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-100/30 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-100/30 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled 
          ? 'bg-white/80 backdrop-blur-2xl shadow-xl border-b border-white/20' 
          : 'bg-transparent'
      }`}>
        <div className="container mx-auto px-4">
          <div className="flex h-20 items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-300 shadow-lg group-hover:shadow-purple-500/50">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-orange-400 to-pink-500 rounded-full animate-pulse" />
              </div>
              <div className="hidden sm:block">
                <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  پرده‌سرا
                </div>
                <div className="text-xs text-gray-500 font-medium">
                  CurtainSara Premium
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              {navigationItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-4 py-2 rounded-xl transition-all duration-300 persian font-medium ${
                    isActive(item.path)
                      ? "text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg"
                      : "text-gray-700 hover:text-purple-600 hover:bg-purple-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">{item.icon}</span>
                    {item.label}
                  </span>
                  {isActive(item.path) && (
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full" />
                  )}
                </Link>
              ))}
              
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`relative px-4 py-2 rounded-xl transition-all duration-300 persian font-medium ${
                    isActive("/admin")
                      ? "text-white bg-gradient-to-r from-orange-500 to-red-500 shadow-lg"
                      : "text-gray-700 hover:text-orange-600 hover:bg-orange-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">👑</span>
                    مدیریت
                  </span>
                  {isActive("/admin") && (
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full" />
                  )}
                </Link>
              )}
            </nav>

            {/* Action Buttons */}
            <div className="flex items-center space-x-4">
              {/* Search Button */}
              <Button
                variant="ghost"
                size="icon"
                className="relative group"
                onClick={() => setShowSearch(true)}
              >
                <Search className="h-5 w-5 group-hover:scale-110 transition-transform" />
              </Button>

              {/* Cart Button */}
              <Link to="/cart">
                <Button variant="ghost" size="icon" className="relative group">
                  <ShoppingCart className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  {itemCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold flex items-center justify-center animate-pulse">
                      {itemCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* Wishlist Button */}
              <Link to="/wishlist">
                <Button variant="ghost" size="icon" className="relative group">
                  <Heart className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  {wishlistItems.length > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold flex items-center justify-center animate-pulse">
                      {wishlistItems.length}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* Comparison Button */}
              <Button
                variant="ghost"
                size="icon"
                className="relative group"
                onClick={() => {
                  if (comparisonItems.length > 0) {
                    // اگر محصولات مقایسه موجود باشد، به صفحه محصولات برو و مقایسه را نشان بده
                    window.location.href = '/products?comparison=true';
                  } else {
                    toast({
                      title: "لیست مقایسه خالی است",
                      description: "برای مقایسه محصولات، آن‌ها را از صفحه محصولات اضافه کنید",
                    });
                  }
                }}
                title="مقایسه محصولات"
              >
                <Scale className="h-5 w-5 group-hover:scale-110 transition-transform" />
                {comparisonItems.length > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs font-bold flex items-center justify-center animate-pulse">
                    {comparisonItems.length}
                  </Badge>
                )}
              </Button>

              {/* Theme Toggle */}
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setDarkMode(!darkMode)}
                className="group"
              >
                {darkMode ? (
                  <Sun className="h-5 w-5 group-hover:scale-110 transition-transform text-yellow-500" />
                ) : (
                  <Moon className="h-5 w-5 group-hover:scale-110 transition-transform text-gray-600" />
                )}
              </Button>

              {/* User Menu */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative p-2 rounded-xl group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <User className="w-5 h-5 text-white" />
                        </div>
                        <div className="hidden md:block text-right">
                          <div className="text-sm font-semibold text-gray-900 persian">
                            {user?.first_name} {user?.last_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {user?.role === 'admin' ? 'مدیر' : 'کاربر'}
                          </div>
                        </div>
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 p-2 bg-white/80 backdrop-blur-xl border-white/20 shadow-2xl">
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="flex items-center gap-3 p-3 rounded-lg hover:bg-purple-50 transition-colors persian">
                        <User className="w-4 h-4 text-purple-600" />
                        پروفایل کاربری
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-200" />
                    <DropdownMenuItem 
                      onClick={handleLogout}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 text-red-600 transition-colors persian cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      خروج از حساب
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login">
                    <Button variant="outline" size="sm" className="persian border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 transition-all duration-300">
                      ورود
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm" className="persian bg-gradient-to-r from-purple-600 to-blue-600 hover:shadow-lg transform hover:scale-105 transition-all duration-300">
                      ثبت نام
                    </Button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className={`lg:hidden transition-all duration-300 overflow-hidden ${
          isMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="bg-white/90 backdrop-blur-xl border-t border-white/20 shadow-xl">
            <div className="container mx-auto px-4 py-6">
              <nav className="space-y-4">
                {navigationItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-3 rounded-xl transition-all duration-300 persian font-medium ${
                      isActive(item.path)
                        ? "text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg"
                        : "text-gray-700 hover:text-purple-600 hover:bg-purple-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-lg">{item.icon}</span>
                      {item.label}
                    </span>
                  </Link>
                ))}
                
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-3 rounded-xl transition-all duration-300 persian font-medium ${
                      isActive("/admin")
                        ? "text-white bg-gradient-to-r from-orange-500 to-red-500 shadow-lg"
                        : "text-gray-700 hover:text-orange-600 hover:bg-orange-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-lg">👑</span>
                      مدیریت
                    </span>
                  </Link>
                )}
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 pt-20">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-blue-600/10" />
        
        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Company Info */}
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                    پرده‌سرا
                  </div>
                  <div className="text-sm text-gray-400">
                    CurtainSara Premium
                  </div>
                </div>
              </div>
              <p className="text-gray-300 persian leading-relaxed mb-6 max-w-md">
                مرجع خرید آنلاین پرده با بهترین کیفیت و قیمت. تجربه خریدی متفاوت و خدماتی بی‌نظیر.
              </p>
              <div className="flex space-x-4">
                {["🟦", "📷", "🐦", "📺"].map((icon, index) => (
                  <button
                    key={index}
                    className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-white/20 transition-all duration-300 hover:scale-110"
                  >
                    <span className="text-lg">{icon}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-semibold mb-6 persian">لینک‌های سریع</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/" className="text-gray-300 hover:text-white transition-colors persian text-sm hover:translate-x-1 transform inline-block duration-300">
                    صفحه اصلی
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="text-gray-300 hover:text-white transition-colors persian text-sm hover:translate-x-1 transform inline-block duration-300">
                    محصولات
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="text-gray-300 hover:text-white transition-colors persian text-sm hover:translate-x-1 transform inline-block duration-300">
                    گالری
                  </Link>
                </li>
                <li>
                  <Link to="/admin-info" className="text-gray-300 hover:text-white transition-colors persian text-sm hover:translate-x-1 transform inline-block duration-300 flex items-center gap-2">
                    <span className="text-xs">👑</span>
                    پنل مدیریت
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="text-lg font-semibold mb-6 persian">اطلاعات تماس</h3>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-sm">
                  <span className="text-lg">📞</span>
                  <span className="text-gray-300">۰۲۱-۱۲۳۴۵۶۷۸</span>
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <span className="text-lg">📧</span>
                  <span className="text-gray-300">info@curtainsara.com</span>
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <span className="text-lg">📍</span>
                  <span className="text-gray-300 persian">تهران، خیابان ولیعصر</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 mt-12 pt-8 text-center">
            <p className="text-gray-400 text-sm persian">
              © ۲۰۲۴ پرده‌سرا. تمامی حقوق محفوظ است.
            </p>
          </div>
        </div>
      </footer>

      {/* Search Modal */}
      {showSearch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden">
            <div className="flex items-center gap-4 p-6 border-b">
              <Search className="w-6 h-6 text-gray-400" />
              <input
                type="text"
                placeholder="جستجو در محصولات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 text-lg outline-none persian"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchTerm.trim()) {
                    setShowSearch(false);
                    window.location.href = `/products?search=${encodeURIComponent(searchTerm)}`;
                  }
                  if (e.key === 'Escape') {
                    setShowSearch(false);
                  }
                }}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSearch(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                <h3 className="font-medium text-gray-700 persian">جستجوهای پیشنهادی:</h3>
                <div className="flex flex-wrap gap-2">
                  {["پرده تاریک", "پرده شفاف", "پرده کلاسیک", "پرده مدرن"].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setSearchTerm(suggestion);
                        setShowSearch(false);
                        window.location.href = `/products?search=${encodeURIComponent(suggestion)}`;
                      }}
                      className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-sm persian transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
