import { useState, useEffect } from "react";
import { 
  Settings, Globe, Palette, Mail, Phone, MapPin, CreditCard,
  Upload, Save, Eye, RefreshCw, Loader2, Building, Languages,
  Coins, Shield, Bell, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import ImageUpload from "@/components/ImageUpload";
import { contentApi, handleApiError } from "@/lib/api";

interface SiteConfig {
  // General Settings
  siteName: string;
  siteDescription: string;
  siteKeywords: string;
  logo: string;
  favicon: string;
  
  // Contact Information
  companyName: string;
  address: string;
  phone: string;
  email: string;
  workingHours: string;
  
  // Currency & Localization
  currency: string;
  currencySymbol: string;
  language: string;
  timezone: string;
  rtl: boolean;
  
  // Payment Settings
  paymentMethods: string[];
  taxRate: number;
  shippingCost: number;
  freeShippingLimit: number;
  
  // Email Settings
  emailFrom: string;
  emailSignature: string;
  emailTemplate: string;
  
  // Social Media
  socialLinks: {
    instagram: string;
    telegram: string;
    whatsapp: string;
    youtube: string;
  };
  
  // SEO Settings
  metaTitle: string;
  metaDescription: string;
  googleAnalytics: string;
  googleTagManager: string;
  
  // Features
  enableWishlist: boolean;
  enableComparison: boolean;
  enableReviews: boolean;
  enableNewsletter: boolean;
  enableChat: boolean;
}

const SiteSettings = () => {
  const [config, setConfig] = useState<SiteConfig>({
    siteName: "فروشگاه پرده مدرن",
    siteDescription: "بهترین پرده‌های کلاسیک و مدرن",
    siteKeywords: "پرده، پرده مدرن، پرده کلاسیک، تاریک، شفاف",
    logo: "",
    favicon: "",
    companyName: "شرکت پرده‌های مدرن ایران",
    address: "تهران، خیابان ولیعصر، پلاک ۱۲۳",
    phone: "021-88776655",
    email: "info@modern-curtains.ir",
    workingHours: "شنبه تا پنج‌شنبه: ۹ صبح تا ۶ عصر",
    currency: "IRR",
    currencySymbol: "تومان",
    language: "fa",
    timezone: "Asia/Tehran",
    rtl: true,
    paymentMethods: ["zarinpal", "mellat", "cash"],
    taxRate: 9,
    shippingCost: 50000,
    freeShippingLimit: 1000000,
    emailFrom: "noreply@modern-curtains.ir",
    emailSignature: "با تشکر از خرید شما",
    emailTemplate: "default",
    socialLinks: {
      instagram: "",
      telegram: "",
      whatsapp: "",
      youtube: ""
    },
    metaTitle: "فروشگاه پرده مدرن - بهترین پرده‌های ایران",
    metaDescription: "خرید آنلاین انواع پرده‌های مدرن، کلاسیک، تاریک و شفاف با بهترین قیمت",
    googleAnalytics: "",
    googleTagManager: "",
    enableWishlist: true,
    enableComparison: true,
    enableReviews: true,
    enableNewsletter: true,
    enableChat: false
  });

  const [logoImages, setLogoImages] = useState<string[]>([]);
  const [faviconImages, setFaviconImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("general");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getSiteSettings();
      if (response.data) {
        setConfig(prev => ({ ...prev, ...response.data }));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast({
        title: "خطا",
        description: "خطا در بارگذاری تنظیمات",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const currencies = [
    { value: "IRR", label: "ریال ایران", symbol: "تومان" },
    { value: "USD", label: "دلار آمریکا", symbol: "$" },
    { value: "EUR", label: "یورو", symbol: "€" },
    { value: "AED", label: "درهم امارات", symbol: "درهم" }
  ];

  const languages = [
    { value: "fa", label: "فارسی" },
    { value: "en", label: "English" },
    { value: "ar", label: "العربية" }
  ];

  const paymentMethodsOptions = [
    { value: "zarinpal", label: "زرین‌پال" },
    { value: "mellat", label: "بانک ملت" },
    { value: "parsian", label: "بانک پارسیان" },
    { value: "saderat", label: "بانک صادرات" },
    { value: "cash", label: "پرداخت نقدی" },
    { value: "installment", label: "اقساطی" }
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      await contentApi.saveSiteSettings(config);

      toast({
        title: "موفق",
        description: "تنظیمات با موفقیت ذخیره شد",
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCurrencyChange = (value: string) => {
    const currency = currencies.find(c => c.value === value);
    setConfig({
      ...config,
      currency: value,
      currencySymbol: currency?.symbol || ""
    });
  };

  const togglePaymentMethod = (method: string) => {
    const methods = config.paymentMethods.includes(method)
      ? config.paymentMethods.filter(m => m !== method)
      : [...config.paymentMethods, method];
    
    setConfig({ ...config, paymentMethods: methods });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
        <p className="persian">در حال بارگذاری تنظیمات...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">تنظیمات سایت</h2>
          <p className="text-muted-foreground persian">
            تنظیمات عمومی و شخصی‌سازی سایت
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="persian">
            <RefreshCw className="w-4 h-4 mr-2" />
            بازیابی پیش‌فرض
          </Button>
          <Button onClick={handleSave} disabled={saving} className="persian">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                در حال ذخیره...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                ذخیره تنظیمات
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general" className="persian">عمومی</TabsTrigger>
          <TabsTrigger value="contact" className="persian">اطلاعات تماس</TabsTrigger>
          <TabsTrigger value="currency" className="persian">ارز و زبان</TabsTrigger>
          <TabsTrigger value="payment" className="persian">پرداخت</TabsTrigger>
          <TabsTrigger value="seo" className="persian">سئو</TabsTrigger>
          <TabsTrigger value="features" className="persian">ویژگی‌ها</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="persian flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  اطلاعات کلی
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="siteName" className="persian">نام سایت</Label>
                    <Input
                      id="siteName"
                      value={config.siteName}
                      onChange={(e) => setConfig({...config, siteName: e.target.value})}
                      className="persian"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="persian">نام شرکت</Label>
                    <Input
                      id="companyName"
                      value={config.companyName}
                      onChange={(e) => setConfig({...config, companyName: e.target.value})}
                      className="persian"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="siteDescription" className="persian">توضیحات سایت</Label>
                  <Textarea
                    id="siteDescription"
                    value={config.siteDescription}
                    onChange={(e) => setConfig({...config, siteDescription: e.target.value})}
                    className="persian"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="siteKeywords" className="persian">کلمات کلیدی</Label>
                  <Input
                    id="siteKeywords"
                    value={config.siteKeywords}
                    onChange={(e) => setConfig({...config, siteKeywords: e.target.value})}
                    className="persian"
                    placeholder="کلمات کلیدی را با کاما جدا کنید"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="persian">لوگوی سایت</Label>
                    <ImageUpload
                      images={logoImages}
                      onImagesChange={(images) => {
                        setLogoImages(images);
                        setConfig({...config, logo: images[0] || ""});
                      }}
                      maxImages={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="persian">آیکون سایت (Favicon)</Label>
                    <ImageUpload
                      images={faviconImages}
                      onImagesChange={(images) => {
                        setFaviconImages(images);
                        setConfig({...config, favicon: images[0] || ""});
                      }}
                      maxImages={1}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Contact Information */}
        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle className="persian flex items-center gap-2">
                <Phone className="w-5 h-5" />
                اطلاعات تماس
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="persian">شماره تلفن</Label>
                  <Input
                    id="phone"
                    value={config.phone}
                    onChange={(e) => setConfig({...config, phone: e.target.value})}
                    className="persian"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="persian">ایمیل</Label>
                  <Input
                    id="email"
                    type="email"
                    value={config.email}
                    onChange={(e) => setConfig({...config, email: e.target.value})}
                    className="persian"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="persian">آدرس</Label>
                <Textarea
                  id="address"
                  value={config.address}
                  onChange={(e) => setConfig({...config, address: e.target.value})}
                  className="persian"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="workingHours" className="persian">ساعات کاری</Label>
                <Input
                  id="workingHours"
                  value={config.workingHours}
                  onChange={(e) => setConfig({...config, workingHours: e.target.value})}
                  className="persian"
                />
              </div>

              <div className="space-y-4">
                <Label className="persian">شبکه‌های اجتماعی</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="instagram" className="persian">اینستاگرام</Label>
                    <Input
                      id="instagram"
                      value={config.socialLinks.instagram}
                      onChange={(e) => setConfig({
                        ...config, 
                        socialLinks: {...config.socialLinks, instagram: e.target.value}
                      })}
                      placeholder="@username"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telegram" className="persian">تلگرام</Label>
                    <Input
                      id="telegram"
                      value={config.socialLinks.telegram}
                      onChange={(e) => setConfig({
                        ...config, 
                        socialLinks: {...config.socialLinks, telegram: e.target.value}
                      })}
                      placeholder="@channel"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp" className="persian">واتساپ</Label>
                    <Input
                      id="whatsapp"
                      value={config.socialLinks.whatsapp}
                      onChange={(e) => setConfig({
                        ...config, 
                        socialLinks: {...config.socialLinks, whatsapp: e.target.value}
                      })}
                      placeholder="+98..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="youtube" className="persian">یوتیوب</Label>
                    <Input
                      id="youtube"
                      value={config.socialLinks.youtube}
                      onChange={(e) => setConfig({
                        ...config, 
                        socialLinks: {...config.socialLinks, youtube: e.target.value}
                      })}
                      placeholder="channel name"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Currency & Language */}
        <TabsContent value="currency">
          <Card>
            <CardHeader>
              <CardTitle className="persian flex items-center gap-2">
                <Coins className="w-5 h-5" />
                ارز و زبان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="persian">ارز سایت</Label>
                  <Select value={config.currency} onValueChange={handleCurrencyChange}>
                    <SelectTrigger className="persian">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value} className="persian">
                          {currency.label} ({currency.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="persian">زبان اصلی</Label>
                  <Select value={config.language} onValueChange={(value) => setConfig({...config, language: value})}>
                    <SelectTrigger className="persian">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={lang.value} value={lang.value} className="persian">
                          {lang.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timezone" className="persian">منطقه زمانی</Label>
                  <Input
                    id="timezone"
                    value={config.timezone}
                    onChange={(e) => setConfig({...config, timezone: e.target.value})}
                    className="persian"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    checked={config.rtl}
                    onCheckedChange={(checked) => setConfig({...config, rtl: checked})}
                  />
                  <Label className="persian">راست به چپ (RTL)</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Settings */}
        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="persian flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                تنظیمات پرداخت
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <Label className="persian">روش‌های پرداخت فعال</Label>
                <div className="grid grid-cols-2 gap-4">
                  {paymentMethodsOptions.map((method) => (
                    <div key={method.value} className="flex items-center space-x-2">
                      <Switch
                        checked={config.paymentMethods.includes(method.value)}
                        onCheckedChange={() => togglePaymentMethod(method.value)}
                      />
                      <Label className="persian">{method.label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="taxRate" className="persian">نرخ مالیات (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    value={config.taxRate}
                    onChange={(e) => setConfig({...config, taxRate: parseFloat(e.target.value) || 0})}
                    className="persian"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shippingCost" className="persian">هز��نه ارسال</Label>
                  <Input
                    id="shippingCost"
                    type="number"
                    value={config.shippingCost}
                    onChange={(e) => setConfig({...config, shippingCost: parseInt(e.target.value) || 0})}
                    className="persian"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="freeShippingLimit" className="persian">حد ارسال رایگان</Label>
                  <Input
                    id="freeShippingLimit"
                    type="number"
                    value={config.freeShippingLimit}
                    onChange={(e) => setConfig({...config, freeShippingLimit: parseInt(e.target.value) || 0})}
                    className="persian"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emailFrom" className="persian">ایمیل فرستنده</Label>
                  <Input
                    id="emailFrom"
                    type="email"
                    value={config.emailFrom}
                    onChange={(e) => setConfig({...config, emailFrom: e.target.value})}
                    className="persian"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emailSignature" className="persian">امضای ایمیل</Label>
                  <Input
                    id="emailSignature"
                    value={config.emailSignature}
                    onChange={(e) => setConfig({...config, emailSignature: e.target.value})}
                    className="persian"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Settings */}
        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle className="persian flex items-center gap-2">
                <Globe className="w-5 h-5" />
                تنظیمات سئو
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="metaTitle" className="persian">عنوان صفحه (Meta Title)</Label>
                <Input
                  id="metaTitle"
                  value={config.metaTitle}
                  onChange={(e) => setConfig({...config, metaTitle: e.target.value})}
                  className="persian"
                />
                <p className="text-sm text-muted-foreground persian">
                  توصیه می‌شود کمتر از ۶۰ کاراکتر باشد
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription" className="persian">توضیحات صفحه (Meta Description)</Label>
                <Textarea
                  id="metaDescription"
                  value={config.metaDescription}
                  onChange={(e) => setConfig({...config, metaDescription: e.target.value})}
                  className="persian"
                  rows={3}
                />
                <p className="text-sm text-muted-foreground persian">
                  توصیه می‌شود کمتر از ۱۶۰ کاراکتر باشد
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="googleAnalytics" className="persian">Google Analytics ID</Label>
                  <Input
                    id="googleAnalytics"
                    value={config.googleAnalytics}
                    onChange={(e) => setConfig({...config, googleAnalytics: e.target.value})}
                    placeholder="G-XXXXXXXXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="googleTagManager" className="persian">Google Tag Manager ID</Label>
                  <Input
                    id="googleTagManager"
                    value={config.googleTagManager}
                    onChange={(e) => setConfig({...config, googleTagManager: e.target.value})}
                    placeholder="GTM-XXXXXXX"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features */}
        <TabsContent value="features">
          <Card>
            <CardHeader>
              <CardTitle className="persian flex items-center gap-2">
                <Shield className="w-5 h-5" />
                ویژگی‌های سایت
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="persian font-medium">لیست علاقه‌مندی</Label>
                    <p className="text-sm text-muted-foreground persian">
                      امکان اضافه کردن محصولات به لیست علاقه‌مندی
                    </p>
                  </div>
                  <Switch
                    checked={config.enableWishlist}
                    onCheckedChange={(checked) => setConfig({...config, enableWishlist: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="persian font-medium">مقایسه م��صولات</Label>
                    <p className="text-sm text-muted-foreground persian">
                      امکان مقایسه محصولات با یکدیگر
                    </p>
                  </div>
                  <Switch
                    checked={config.enableComparison}
                    onCheckedChange={(checked) => setConfig({...config, enableComparison: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="persian font-medium">��ظرات و امتیازدهی</Label>
                    <p className="text-sm text-muted-foreground persian">
                      امکان ثبت نظر و امتیاز برای محصولات
                    </p>
                  </div>
                  <Switch
                    checked={config.enableReviews}
                    onCheckedChange={(checked) => setConfig({...config, enableReviews: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="persian font-medium">خبرنامه</Label>
                    <p className="text-sm text-muted-foreground persian">
                      امکان عضویت در خبرنامه سایت
                    </p>
                  </div>
                  <Switch
                    checked={config.enableNewsletter}
                    onCheckedChange={(checked) => setConfig({...config, enableNewsletter: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="persian font-medium">چت آنلاین</Label>
                    <p className="text-sm text-muted-foreground persian">
                      امکان چت با پشتیبانی آنلاین
                    </p>
                  </div>
                  <Switch
                    checked={config.enableChat}
                    onCheckedChange={(checked) => setConfig({...config, enableChat: checked})}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SiteSettings;
