import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Shield, User, Mail, Lock, Crown, ArrowRight, CheckCircle, AlertTriangle, Settings, BarChart3, Package, Users } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

const AdminInfo = () => {
  const [loading, setLoading] = useState(true);
  const [adminExists, setAdminExists] = useState(false);
  const navigate = useNavigate();

  const checkAdminStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/setup/status');
      const data = await response.json();
      
      if (data.success) {
        setAdminExists(data.data.hasAdmin);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const adminFeatures = [
    {
      icon: Package,
      title: "مدیریت محصولات",
      description: "افزودن، ویرایش و حذف محصولات",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: BarChart3,
      title: "گزارشات فروش",
      description: "آمار فروش و تحلیل عملکرد",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Users,
      title: "مدیریت سفارشات",
      description: "بررسی و پردازش سفارشات",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: Settings,
      title: "تنظیمات سیستم",
      description: "پیکربندی و تنظیمات کلی",
      color: "from-orange-500 to-red-500"
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            <span className="persian text-lg font-medium">در حال بررسی وضعیت...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 right-20 w-64 h-64 bg-purple-100/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-blue-100/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="container py-16 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 persian bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              پنل مدیریت پرده‌سرا
            </h1>
            <p className="text-xl text-gray-600 persian max-w-2xl mx-auto">
              کنترل کامل سیستم و مدیریت فروشگاه آنلاین شما
            </p>
          </div>

          {/* Status Section */}
          {!adminExists ? (
            <Card className="mb-8 border-0 shadow-xl bg-gradient-to-r from-red-50 to-orange-50">
              <CardHeader>
                <CardTitle className="persian flex items-center gap-3 text-red-800">
                  <AlertTriangle className="w-6 h-6" />
                  کاربر مدیر موجود نیست
                </CardTitle>
                <CardDescription className="persian text-red-600">
                  برای دسترسی به پنل مدیریت، ابتدا باید کاربر مدیر ایجاد کنید
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-red-700 persian mb-6">
                    برای راه‌اندازی اولیه سیستم به صفحه تنظیمات مراجعه کنید
                  </p>
                  <Link to="/setup">
                    <Button className="persian bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 transform hover:scale-105 transition-all duration-300">
                      <Settings className="w-4 h-4 mr-2" />
                      رفتن به صفحه تنظیمات
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="mb-8 border-0 shadow-xl bg-gradient-to-r from-green-50 to-emerald-50">
              <CardHeader>
                <CardTitle className="persian flex items-center gap-3 text-green-800">
                  <CheckCircle className="w-6 h-6" />
                  سیستم آماده است
                </CardTitle>
                <CardDescription className="persian text-green-600">
                  کاربر مدیر موجود است و می‌توانید وارد پنل مدیریت شوید
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {/* Login Instructions */}
          {adminExists && (
            <Card className="mb-8 border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="persian flex items-center gap-3">
                  <User className="w-6 h-6 text-blue-600" />
                  اطلاعات ورود
                </CardTitle>
                <CardDescription className="persian">
                  برای ورود به پنل مدیریت از اطلاعات زیر استفاده کنید
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                    <Mail className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600 persian">آدرس ایمیل</p>
                      <p className="font-bold text-lg">admin@curtainsara.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl">
                    <Lock className="w-6 h-6 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600 persian">رمز عبور</p>
                      <p className="font-bold text-lg">admin123</p>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800 persian mb-1">نکته امنیتی</h4>
                      <p className="text-sm text-yellow-700 persian">
                        حتماً پس از اولین ورود، رمز عبور خود را در بخش پروفایل تغییر دهید
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link to="/login" className="flex-1">
                    <Button className="w-full persian bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300">
                      <User className="w-4 h-4 mr-2" />
                      ورود به سیستم
                    </Button>
                  </Link>
                  <Link to="/admin" className="flex-1">
                    <Button variant="outline" className="w-full persian border-purple-200 hover:bg-purple-50">
                      <Crown className="w-4 h-4 mr-2" />
                      مستقیم به پنل ادمین
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Admin Features */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-6 persian text-center">
              امکانات پنل مدیریت
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {adminFeatures.map((feature, index) => (
                <Card 
                  key={index}
                  className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 bg-white/80 backdrop-blur-sm"
                >
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 persian">{feature.title}</h3>
                    <p className="text-gray-600 persian text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="text-center space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/">
                <Button variant="outline" className="persian">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  بازگشت به صفحه اصلی
                </Button>
              </Link>
              {!adminExists && (
                <Link to="/setup">
                  <Button className="persian bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                    <Settings className="w-4 h-4 mr-2" />
                    راه‌اندازی سیستم
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminInfo;
