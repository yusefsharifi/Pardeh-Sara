import { useState } from "react";
import { Star, Heart, ShoppingCart, X, Plus, Minus, Package, Truck, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Product } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { toast } from "@/components/ui/use-toast";

interface QuickViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

const QuickViewModal = ({ isOpen, onClose, product }: QuickViewModalProps) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("");
  const { addToCart } = useCart();

  if (!product) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const handleAddToCart = async () => {
    try {
      await addToCart(product.id, quantity);
      toast({
        title: "اضافه شد",
        description: `${product.name} به سبد خرید اضافه شد`,
      });
      onClose();
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در افزودن به سبد خرید",
        variant: "destructive",
      });
    }
  };

  const discountPercentage = product.original_price 
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const images = [
    product.image_url || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1631889993959-41b4802bea8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Images */}
          <div className="p-6">
            <div className="space-y-4">
              <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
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
                {discountPercentage > 0 && (
                  <Badge className="absolute top-2 left-2 bg-red-500">
                    {discountPercentage}% تخفیف
                  </Badge>
                )}
              </div>
              
              {/* Thumbnail Images */}
              <div className="flex gap-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-20 h-20 rounded-md overflow-hidden border-2 ${
                      selectedImage === index ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="p-6 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl persian text-right">
                {product.name}
              </DialogTitle>
            </DialogHeader>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium">۴.۵</span>
              <span className="text-sm text-muted-foreground">(۱۵ نظر)</span>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold persian">
                  {formatPrice(product.price)} تومان
                </span>
                {product.original_price && (
                  <span className="text-lg text-muted-foreground line-through persian">
                    {formatPrice(product.original_price)} تومان
                  </span>
                )}
              </div>
              {discountPercentage > 0 && (
                <p className="text-sm text-green-600 persian">
                  شما {formatPrice(product.original_price! - product.price)} تومان صرفه‌جویی می‌کنید
                </p>
              )}
            </div>

            <Separator />

            {/* Product Info */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground persian">دسته‌بندی: </span>
                  <span className="persian">
                    {product.category === 'blackout' ? 'پرده‌های تاریک' :
                     product.category === 'sheer' ? 'پرده‌های شفاف' :
                     product.category === 'classic' ? 'پرده‌های کلاسیک' :
                     'پرده‌های مدرن'}
                  </span>
                </div>
                {product.material && (
                  <div>
                    <span className="text-muted-foreground persian">جنس: </span>
                    <span className="persian">{product.material}</span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground persian">موجودی: </span>
                  <span className={`persian ${product.stock <= 5 ? 'text-red-500' : ''}`}>
                    {product.stock} عدد
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground persian">کد محصول: </span>
                  <span>#{product.id}</span>
                </div>
              </div>

              {/* Colors */}
              {product.colors.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 persian">رنگ‌های موجود:</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1 rounded-md border text-sm persian ${
                          selectedColor === color
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border hover:border-primary'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              {product.description && (
                <div>
                  <h4 className="font-medium mb-2 persian">توضیحات:</h4>
                  <p className="text-sm text-muted-foreground persian">
                    {product.description}
                  </p>
                </div>
              )}
            </div>

            <Separator />

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="font-medium persian">تعداد:</span>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="w-8 h-8"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
                  <Button
                    size="icon"
                    variant="outline"
                    className="w-8 h-8"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0 || product.status === 'inactive'}
                  className="flex-1 persian"
                  size="lg"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {product.stock === 0 ? "ناموجود" : 
                   product.status === 'inactive' ? "غیرفعال" : 
                   "افزودن به سبد"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="px-4"
                >
                  <Heart className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <Separator />

            {/* Features */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Truck className="w-4 h-4 text-green-600" />
                <span className="persian">ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Shield className="w-4 h-4 text-blue-600" />
                <span className="persian">گارانتی ۲ ساله کیفیت</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Package className="w-4 h-4 text-purple-600" />
                <span className="persian">امکان بازگشت تا ۷ روز</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickViewModal;
