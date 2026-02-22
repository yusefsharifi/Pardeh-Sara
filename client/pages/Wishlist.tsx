import { Heart, ShoppingCart, Trash2, ArrowRight, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { toast } from "@/components/ui/use-toast";

const Wishlist = () => {
  const { wishlistItems, removeFromWishlist, clearWishlist, loading } = useWishlist();
  const { addToCart } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const handleAddToCart = async (productId: number) => {
    try {
      await addToCart(productId, 1);
      toast({
        title: "اضافه شد",
        description: "محصول به سبد خرید اضافه شد",
      });
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در افزودن به سبد خرید",
        variant: "destructive",
      });
    }
  };

  const handleRemoveFromWishlist = async (productId: number) => {
    try {
      await removeFromWishlist(productId);
      toast({
        title: "حذف شد",
        description: "محصول از لیست علاقه‌مندی‌ها حذف شد",
      });
    } catch (error: any) {
      toast({
        title: "خطا",
        description: "خطا در حذف محصول",
        variant: "destructive",
      });
    }
  };

  const handleClearWishlist = async () => {
    if (wishlistItems.length === 0) return;
    
    if (confirm("آیا از حذف همه محصولات از لیست علاقه‌مندی‌ها اطمینان دارید؟")) {
      try {
        await clearWishlist();
        toast({
          title: "پاک شد",
          description: "تمام محصولات از لیست علاقه‌مندی‌ها حذف شدند",
        });
      } catch (error: any) {
        toast({
          title: "خطا",
          description: "خطا در پاک کردن لیست",
          variant: "destructive",
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 animate-pulse text-red-500" />
          <span className="persian">در حال بارگذاری علاقه‌مندی‌ها...</span>
        </div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-muted/50 py-8">
          <div className="container">
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-red-500" />
              <div>
                <h1 className="text-3xl font-bold persian">علاقه‌مندی‌ها</h1>
                <p className="text-muted-foreground mt-2 persian">
                  لیست علاقه‌مندی‌های شما خالی است
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container py-16">
          <div className="max-w-md mx-auto text-center">
            <Heart className="w-24 h-24 mx-auto text-muted-foreground mb-6" />
            <h2 className="text-2xl font-semibold mb-4 persian">هنوز محصولی را پسندید��‌اید</h2>
            <p className="text-muted-foreground mb-6 persian">
              محصولات مورد علاقه خود را با کلیک بر روی آیکن قلب ذخیره کنید
            </p>
            <Link to="/products">
              <Button size="lg" className="persian">
                <ArrowRight className="w-4 h-4 mr-2" />
                مشاهده محصولات
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-muted/50 py-8">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-red-500" />
              <div>
                <h1 className="text-3xl font-bold persian">علاقه‌مندی‌ها</h1>
                <p className="text-muted-foreground mt-2 persian">
                  {wishlistItems.length} محصول در لیست علاقه‌مندی‌های شما
                </p>
              </div>
            </div>
            
            {wishlistItems.length > 0 && (
              <Button variant="outline" onClick={handleClearWishlist} className="persian">
                <Trash2 className="w-4 h-4 mr-2" />
                پاک کردن همه
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map((product) => (
            <Card key={product.id} className="group overflow-hidden">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={product.image_url || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                
                {product.status === 'inactive' && (
                  <Badge className="absolute top-2 right-2 bg-gray-500">
                    غیرفعال
                  </Badge>
                )}
                
                {product.stock === 0 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-semibold persian">ناموجود</span>
                  </div>
                )}
                
                {product.original_price && (
                  <Badge className="absolute top-2 left-2 bg-red-500">
                    {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% تخفیف
                  </Badge>
                )}

                <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="icon"
                    variant="destructive"
                    className="w-8 h-8"
                    onClick={() => handleRemoveFromWishlist(product.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-center gap-1 mb-2">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">4.5</span>
                  <span className="text-sm text-muted-foreground">(15)</span>
                </div>
                
                <h3 className="font-semibold text-lg mb-2 persian line-clamp-2">
                  {product.name}
                </h3>
                
                {product.colors.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {product.colors.slice(0, 3).map((color, index) => (
                      <Badge key={index} variant="secondary" className="text-xs persian">
                        {color}
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg persian">
                      {formatPrice(product.price)} تومان
                    </span>
                    {product.original_price && (
                      <span className="text-sm text-muted-foreground line-through persian">
                        {formatPrice(product.original_price)}
                      </span>
                    )}
                  </div>

                  {product.material && (
                    <div className="text-sm text-muted-foreground persian">
                      جنس: {product.material}
                    </div>
                  )}

                  <div className="text-sm text-muted-foreground persian">
                    موجودی: {product.stock} عدد
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleAddToCart(product.id)}
                      disabled={product.stock === 0 || product.status === 'inactive'}
                      className="flex-1 persian"
                      size="sm"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {product.stock === 0 ? "ناموجود" : 
                       product.status === 'inactive' ? "غیرفعال" : 
                       "افزودن به سبد"}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveFromWishlist(product.id)}
                      className="px-3"
                    >
                      <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link to="/products">
            <Button variant="outline" size="lg" className="persian">
              <ArrowRight className="w-4 h-4 mr-2" />
              ادامه خرید
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
