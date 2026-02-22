import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, Truck, Shield, Tag, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/components/ui/use-toast";
import PaymentModal from "@/components/PaymentModal";
import { discountApi, handleApiError } from "@/lib/api";

const Cart = () => {
  const { items, itemCount, subtotal, loading, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [discountCode, setDiscountCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [shippingCost, setShippingCost] = useState(50000);
  const [processingOrder, setProcessingOrder] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const handleQuantityChange = async (itemId: number, newQuantity: number) => {
    try {
      await updateQuantity(itemId, newQuantity);
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در به���روزرسانی تعداد",
        variant: "destructive",
      });
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    try {
      await removeFromCart(itemId);
      toast({
        title: "حذف شد",
        description: "محصول از سبد خرید حذف شد",
      });
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در حذف محصول",
        variant: "destructive",
      });
    }
  };

  const applyDiscountCode = async () => {
    if (!discountCode.trim()) {
      toast({
        title: "خطا",
        description: "لطفاً کد تخفیف را وارد کنید",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await discountApi.validate(discountCode, subtotal);

      if (response.success) {
        const { discount, discountAmount: amount } = response.data;

        setDiscountAmount(amount);

        // Special handling for shipping discount
        if (discount.code.toUpperCase() === 'FREESHIP') {
          setShippingCost(0);
        }

        toast({
          title: "کد تخفیف اعمال شد",
          description: `${discount.description} - ${formatPrice(amount)} تومان تخفیف`,
        });
      }
    } catch (error: any) {
      toast({
        title: "کد تخفیف نامعتبر",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const totalAmount = subtotal - discountAmount + shippingCost;

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast({
        title: "ورود الزامی",
        description: "برای تکمیل خرید ابتدا وارد شوید",
        variant: "destructive",
      });
      return;
    }

    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    toast({
      title: "سفارش ثبت شد",
      description: "سفارش شما با موفقیت ثبت شد و به زودی ارسال خواهد شد",
    });
    clearCart();
    setDiscountAmount(0);
    setDiscountCode("");
    setShippingCost(50000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="persian">در حال بارگذاری سبد خرید...</span>
        </div>
      </div>
    );
  }

  if (itemCount === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-muted/50 py-8">
          <div className="container">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold persian">سبد خرید</h1>
                <p className="text-muted-foreground mt-2 persian">
                  سبد خرید شما خالی است
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container py-16">
          <div className="max-w-md mx-auto text-center">
            <ShoppingCart className="w-24 h-24 mx-auto text-muted-foreground mb-6" />
            <h2 className="text-2xl font-semibold mb-4 persian">سبد خرید شما خالی است</h2>
            <p className="text-muted-foreground mb-6 persian">
              هنوز محصولی به سبد خرید خود اضافه نکرده‌اید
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
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold persian">سبد خرید</h1>
              <p className="text-muted-foreground mt-2 persian">
                {itemCount} کالا در سبد شما
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold persian">{item.name}</h3>
                      <div className="text-sm text-muted-foreground space-y-1 mt-2">
                        <p className="persian">موجودی: {item.stock}</p>
                        <p className="persian">قیمت واحد: {formatPrice(item.price)} تومان</p>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3">
                          <Button 
                            size="icon" 
                            variant="outline" 
                            className="w-8 h-8"
                            onClick={() => handleQuantityChange(item.id, Math.max(0, item.quantity - 1))}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <Button 
                            size="icon" 
                            variant="outline" 
                            className="w-8 h-8"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold persian">
                            {formatPrice(item.price * item.quantity)} تومان
                          </span>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="text-red-500 hover:text-red-700"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Continue Shopping */}
            <div className="text-center py-6">
              <Link to="/products">
                <Button variant="outline" className="persian">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  ادامه خرید
                </Button>
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Discount Code */}
            <Card>
              <CardHeader>
                <CardTitle className="persian flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  کد تخفیف
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="کد تخفیف را وارد کنید"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                    className="persian"
                  />
                  <Button onClick={applyDiscountCode} variant="outline">
                    اعمال
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground persian">
                  کدهای نمونه: WELCOME10، FREESHIP، SUMMER25
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="persian">خلاصه سفارش</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between persian">
                  <span>جمع کالاها:</span>
                  <span>{formatPrice(subtotal)} تومان</span>
                </div>
                
                {discountAmount > 0 && (
                  <div className="flex justify-between persian text-green-600">
                    <span>تخفیف:</span>
                    <span>-{formatPrice(discountAmount)} تومان</span>
                  </div>
                )}
                
                <div className="flex justify-between persian">
                  <span>هزینه ارسال:</span>
                  <span>
                    {shippingCost === 0 ? (
                      <span className="text-green-600">رایگان</span>
                    ) : (
                      `${formatPrice(shippingCost)} تومان`
                    )}
                  </span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between font-semibold text-lg persian">
                  <span>مجموع:</span>
                  <span>{formatPrice(totalAmount)} تومان</span>
                </div>
                
                <Button 
                  className="w-full mt-6 persian" 
                  size="lg"
                  onClick={handleCheckout}
                  disabled={processingOrder || !isAuthenticated}
                >
                  {processingOrder ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      در حال پردازش...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      {isAuthenticated ? "تکمیل خرید" : "ابتدا وارد شوید"}
                    </>
                  )}
                </Button>

                {!isAuthenticated && (
                  <div className="text-center pt-2">
                    <Link to="/login" className="text-sm text-primary hover:underline persian">
                      ورود به حساب کاربری
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Features */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Truck className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium persian">ارسال رایگان</p>
                    <p className="text-sm text-muted-foreground persian">
                      برای خریدهای بالای ۵۰۰ هزار تومان
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium persian">خرید ایمن</p>
                    <p className="text-sm text-muted-foreground persian">
                      پرداخت آنلاین محافظت شده
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
        orderSummary={{
          subtotal,
          discountAmount,
          shippingCost,
          total: totalAmount
        }}
      />
    </div>
  );
};

export default Cart;
