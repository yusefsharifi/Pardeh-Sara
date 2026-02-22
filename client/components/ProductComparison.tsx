import { X, Check, Minus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useComparison } from "@/contexts/ComparisonContext";
import { useCart } from "@/contexts/CartContext";
import { toast } from "@/components/ui/use-toast";

interface ProductComparisonProps {
  isOpen: boolean;
  onClose: () => void;
}

const ProductComparison = ({ isOpen, onClose }: ProductComparisonProps) => {
  const { comparisonItems, removeFromComparison, clearComparison } = useComparison();
  const { addToCart } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const getCategoryLabel = (category: string) => {
    const categories = {
      blackout: 'پرده‌های تاریک',
      sheer: 'پرده‌های شفاف',
      classic: 'پرده‌های کلاسیک',
      modern: 'پرده‌های مدرن'
    };
    return categories[category as keyof typeof categories] || category;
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

  const comparisonRows = [
    {
      label: "قیمت",
      getValue: (product: any) => (
        <div className="space-y-1">
          <div className="font-bold text-lg persian">
            {formatPrice(product.price)} تومان
          </div>
          {product.original_price && (
            <div className="text-sm text-muted-foreground line-through persian">
              {formatPrice(product.original_price)} تومان
            </div>
          )}
        </div>
      )
    },
    {
      label: "دسته‌بندی",
      getValue: (product: any) => (
        <Badge variant="outline" className="persian">
          {getCategoryLabel(product.category)}
        </Badge>
      )
    },
    {
      label: "جنس",
      getValue: (product: any) => product.material || <Minus className="w-4 h-4 text-muted-foreground" />
    },
    {
      label: "موجودی",
      getValue: (product: any) => (
        <span className={`persian ${product.stock <= 5 ? 'text-red-500 font-medium' : ''}`}>
          {product.stock} عدد
        </span>
      )
    },
    {
      label: "رنگ‌های موجود",
      getValue: (product: any) => (
        <div className="flex flex-wrap gap-1">
          {product.colors.slice(0, 3).map((color: string, index: number) => (
            <Badge key={index} variant="secondary" className="text-xs persian">
              {color}
            </Badge>
          ))}
          {product.colors.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{product.colors.length - 3}
            </Badge>
          )}
        </div>
      )
    },
    {
      label: "امتیاز",
      getValue: () => (
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">4.5</span>
          <span className="text-sm text-muted-foreground">(15)</span>
        </div>
      )
    },
    {
      label: "وضعیت",
      getValue: (product: any) => {
        if (product.stock === 0) {
          return <Badge variant="destructive">ناموجود</Badge>;
        }
        if (product.status === 'active') {
          return <Badge className="bg-green-500">موجود</Badge>;
        }
        return <Badge variant="secondary">غیرفعال</Badge>;
      }
    }
  ];

  if (comparisonItems.length === 0) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="persian">مقایسه محصولات</DialogTitle>
            <DialogDescription className="persian">
              هیچ محصولی برای مقایسه انتخاب نشده است
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-8">
            <p className="text-muted-foreground persian">
              برای مقایسه، از صفحه محصولات، محصولات مورد نظر را انتخاب ��نید
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="persian">مقایسه محصولات</DialogTitle>
              <DialogDescription className="persian">
                مقایسه {comparisonItems.length} محصول انتخاب شده
              </DialogDescription>
            </div>
            <Button
              variant="outline"
              onClick={clearComparison}
              className="persian"
            >
              پاک کردن همه
            </Button>
          </div>
        </DialogHeader>

        <div className="overflow-x-auto">
          <div className="min-w-full">
            {/* Product Headers */}
            <div className="grid grid-cols-1 gap-4 mb-6" style={{ gridTemplateColumns: `150px repeat(${comparisonItems.length}, 1fr)` }}>
              <div></div> {/* Empty cell for labels column */}
              {comparisonItems.map((product) => (
                <Card key={product.id} className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 left-2 z-10"
                    onClick={() => removeFromComparison(product.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      <div className="aspect-square relative overflow-hidden rounded-md">
                        <img
                          src={product.image_url || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-semibold text-sm persian line-clamp-2">
                          {product.name}
                        </h3>
                        
                        <Button
                          size="sm"
                          onClick={() => handleAddToCart(product.id)}
                          disabled={product.stock === 0 || product.status === 'inactive'}
                          className="w-full persian"
                        >
                          {product.stock === 0 ? "ناموجود" : 
                           product.status === 'inactive' ? "غیرفعال" :
                           "افزودن به سبد"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Separator className="mb-6" />

            {/* Comparison Table */}
            <div className="space-y-4">
              {comparisonRows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  className="grid grid-cols-1 gap-4 py-3 border-b"
                  style={{ gridTemplateColumns: `150px repeat(${comparisonItems.length}, 1fr)` }}
                >
                  <div className="font-medium text-sm persian flex items-center">
                    {row.label}
                  </div>
                  {comparisonItems.map((product) => (
                    <div key={product.id} className="flex items-center">
                      {row.getValue(product)}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Description Row */}
            <div
              className="grid grid-cols-1 gap-4 py-4"
              style={{ gridTemplateColumns: `150px repeat(${comparisonItems.length}, 1fr)` }}
            >
              <div className="font-medium text-sm persian">
                توضیحات
              </div>
              {comparisonItems.map((product) => (
                <div key={product.id} className="text-sm text-muted-foreground persian">
                  {product.description || "توضیحاتی ارائه نشده"}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <Button onClick={onClose} className="persian">
            بستن
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductComparison;
