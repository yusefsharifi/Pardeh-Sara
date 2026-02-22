import { useState } from "react";
import { CreditCard, Truck, Building2, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  orderSummary: {
    subtotal: number;
    discountAmount: number;
    shippingCost: number;
    total: number;
  };
}

const PaymentModal = ({ isOpen, onClose, onSuccess, orderSummary }: PaymentModalProps) => {
  const { user } = useAuth();
  const [step, setStep] = useState<"details" | "payment" | "processing" | "success">("details");
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [shippingAddress, setShippingAddress] = useState(user?.address || "");
  const [notes, setNotes] = useState("");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: ""
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const handleNext = () => {
    if (step === "details") {
      if (!shippingAddress) {
        toast({
          title: "خطا",
          description: "آدرس ارسال الزامی است",
          variant: "destructive",
        });
        return;
      }
      setStep("payment");
    } else if (step === "payment") {
      if (paymentMethod === "credit_card") {
        if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
          toast({
            title: "خطا",
            description: "لطفاً تمام اطلاعات کارت ��ا وارد کنید",
            variant: "destructive",
          });
          return;
        }
      }
      processPayment();
    }
  };

  const processPayment = async () => {
    setStep("processing");
    
    // Simulate payment processing
    setTimeout(() => {
      setStep("success");
      setTimeout(() => {
        onSuccess();
        onClose();
        setStep("details");
      }, 2000);
    }, 3000);
  };

  const handleClose = () => {
    if (step !== "processing") {
      onClose();
      setStep("details");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="persian">تکمیل خرید</DialogTitle>
          <DialogDescription className="persian">
            مراحل پایانی خرید خود را تکمیل کنید
          </DialogDescription>
        </DialogHeader>

        {step === "details" && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold persian">اطلاعات ارسال</h3>
              
              <div className="space-y-2">
                <Label htmlFor="shipping_address" className="persian">آدرس ارسال *</Label>
                <Textarea
                  id="shipping_address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="آدرس کامل ارسال را وارد کنید"
                  className="persian"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className="persian">یادداشت (اختیاری)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="یادداشت یا توضیحات اضافی"
                  className="persian"
                  rows={2}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-semibold persian">خلاصه سفارش</h3>
              
              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between persian">
                  <span>جمع کالاها:</span>
                  <span>{formatPrice(orderSummary.subtotal)} تومان</span>
                </div>
                
                {orderSummary.discountAmount > 0 && (
                  <div className="flex justify-between persian text-green-600">
                    <span>تخفیف:</span>
                    <span>-{formatPrice(orderSummary.discountAmount)} تومان</span>
                  </div>
                )}
                
                <div className="flex justify-between persian">
                  <span>هزینه ارسال:</span>
                  <span>
                    {orderSummary.shippingCost === 0 ? (
                      <span className="text-green-600">رایگان</span>
                    ) : (
                      `${formatPrice(orderSummary.shippingCost)} تومان`
                    )}
                  </span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between font-semibold text-lg persian">
                  <span>مجموع:</span>
                  <span>{formatPrice(orderSummary.total)} تومان</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button variant="outline" onClick={handleClose} className="flex-1 persian">
                انصراف
              </Button>
              <Button onClick={handleNext} className="flex-1 persian">
                ادامه
              </Button>
            </div>
          </div>
        )}

        {step === "payment" && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold persian">روش پرداخت</h3>
              
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="flex items-center space-x-2 p-4 border rounded-lg">
                  <RadioGroupItem value="credit_card" id="credit_card" />
                  <Label htmlFor="credit_card" className="flex items-center gap-2 persian cursor-pointer">
                    <CreditCard className="w-5 h-5" />
                    پرداخت آنلاین (کارت بانکی)
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2 p-4 border rounded-lg">
                  <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                  <Label htmlFor="bank_transfer" className="flex items-center gap-2 persian cursor-pointer">
                    <Building2 className="w-5 h-5" />
                    انتقال بانکی
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2 p-4 border rounded-lg">
                  <RadioGroupItem value="cash_on_delivery" id="cash_on_delivery" />
                  <Label htmlFor="cash_on_delivery" className="flex items-center gap-2 persian cursor-pointer">
                    <Truck className="w-5 h-5" />
                    پرداخت در محل
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {paymentMethod === "credit_card" && (
              <div className="space-y-4">
                <h4 className="font-semibold persian">اطلاعات کارت</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="card_name" className="persian">نام صاحب کارت</Label>
                    <Input
                      id="card_name"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                      placeholder="ن��م و نام خانوادگی"
                      className="persian"
                    />
                  </div>
                  
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="card_number" className="persian">شماره کارت</Label>
                    <Input
                      id="card_number"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                      placeholder="1234 5678 9012 3456"
                      className="persian"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="card_expiry" className="persian">تاریخ انقضا</Label>
                    <Input
                      id="card_expiry"
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                      placeholder="MM/YY"
                      className="persian"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="card_cvv" className="persian">CVV</Label>
                    <Input
                      id="card_cvv"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                      placeholder="123"
                      className="persian"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setStep("details")} className="flex-1 persian">
                قبلی
              </Button>
              <Button onClick={handleNext} className="flex-1 persian">
                پرداخت {formatPrice(orderSummary.total)} تومان
              </Button>
            </div>
          </div>
        )}

        {step === "processing" && (
          <div className="text-center py-12">
            <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4 text-primary" />
            <h3 className="text-xl font-semibold mb-2 persian">در حال پردازش پرداخت</h3>
            <p className="text-muted-foreground persian">
              لطفاً منتظر بمانید...
            </p>
          </div>
        )}

        {step === "success" && (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
            <h3 className="text-xl font-semibold mb-2 persian">پرداخت موفق!</h3>
            <p className="text-muted-foreground persian">
              سفارش شما با موفقیت ثبت شد
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
