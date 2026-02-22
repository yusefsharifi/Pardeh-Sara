import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Shield, CheckCircle, AlertCircle, User, Mail, Lock, Crown } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

interface AdminStatus {
  hasAdmin: boolean;
  adminUsers: Array<{
    id: number;
    email: string;
    first_name: string;
    last_name: string;
  }>;
  totalUsers: number;
}

const Setup = () => {
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const navigate = useNavigate();

  // Check admin status
  const checkAdminStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/setup/status');
      const data = await response.json();
      
      if (data.success) {
        setAdminStatus(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در بررسی وضعیت ادمین",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Create default admin
  const createDefaultAdmin = async () => {
    try {
      setCreating(true);
      const response = await fetch('/api/setup/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "✅ موفق",
          description: "کاربر ادمین با موفقیت ایجاد شد",
          className: "bg-green-50 border-green-200",
        });

        // Refresh status
        await checkAdminStatus();
      } else {
        throw new Error(data.message);
      }
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در ایجاد کاربر ادمین",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  // Reset admin password
  const resetAdminPassword = async () => {
    if (!confirm("آیا از تنظیم مجدد رمز عبور ادمین اطمینان دارید؟")) {
      return;
    }

    try {
      setResetting(true);
      const response = await fetch('/api/setup/reset-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "✅ موفق",
          description: "رمز عبور ادمین به حالت پیش‌فرض تنظیم شد",
          className: "bg-green-50 border-green-200",
        });
      } else {
        throw new Error(data.message);
      }
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در تنظیم مجدد رمز عبور",
        variant: "destructive",
      });
    } finally {
      setResetting(false);
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            <span className="persian text-lg font-medium">در حال بررسی وضعیت سیستم...</span>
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
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-4 persian bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              راه‌اندازی سیستم
            </h1>
            <p className="text-xl text-gray-600 persian">
              تنظیمات اولیه و ایجاد کاربر مدیر
            </p>
          </div>

          {/* Status Card */}
          <Card className="mb-8 border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="persian flex items-center gap-3">
                <Crown className="w-6 h-6 text-orange-500" />
                وضعیت مدیران سیستم
              </CardTitle>
              <CardDescription className="persian">
                اطلاعات کاربران مدیر موجود در سیستم
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Admin Status */}
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                <div className="flex items-center gap-3">
                  {adminStatus?.hasAdmin ? (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-red-500" />
                  )}
                  <div>
                    <h3 className="font-semibold persian">
                      {adminStatus?.hasAdmin ? "مدیر موجود است" : "مدیر موجود نیست"}
                    </h3>
                    <p className="text-sm text-gray-600 persian">
                      تعداد کل کاربران: {adminStatus?.totalUsers || 0}
                    </p>
                  </div>
                </div>
                <Badge 
                  variant={adminStatus?.hasAdmin ? "default" : "destructive"}
                  className="persian"
                >
                  {adminStatus?.hasAdmin ? "فعال" : "غیرفعال"}
                </Badge>
              </div>

              {/* Admin Users List */}
              {adminStatus?.hasAdmin && adminStatus.adminUsers.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium persian text-gray-800">مدیران موجود:</h4>
                  {adminStatus.adminUsers.map((admin) => (
                    <div key={admin.id} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h5 className="font-medium persian">{admin.first_name} {admin.last_name}</h5>
                        <p className="text-sm text-gray-600">{admin.email}</p>
                      </div>
                      <Badge className="mr-auto bg-green-100 text-green-800">
                        مدیر
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              {/* Create Admin Section */}
              {!adminStatus?.hasAdmin && (
                <div className="border-t pt-6">
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto">
                      <AlertCircle className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold persian text-gray-900">
                      کاربر مدیر موجود نیست
                    </h3>
                    <p className="text-gray-600 persian max-w-md mx-auto">
                      برای استفاده از پنل مدیریت، ابتدا باید یک کاربر مدیر ایجاد کنید
                    </p>
                    
                    <Button
                      onClick={createDefaultAdmin}
                      disabled={creating}
                      size="lg"
                      className="persian bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl"
                    >
                      {creating ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          در حال ایجاد...
                        </>
                      ) : (
                        <>
                          <Shield className="w-5 h-5 mr-2" />
                          ایجاد مدیر پیش‌فرض
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Admin Credentials Card */}
          {adminStatus?.hasAdmin && (
            <Card className="border-0 shadow-xl bg-gradient-to-r from-green-50 to-emerald-50">
              <CardHeader>
                <CardTitle className="persian flex items-center gap-3 text-green-800">
                  <CheckCircle className="w-6 h-6" />
                  اطلاعات ورود به پنل ادمین
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                    <Mail className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600 persian">ایمیل ادمین:</p>
                      <p className="font-medium">admin@curtainsara.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                    <Lock className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600 persian">رمز عبور پیش‌فرض:</p>
                      <p className="font-medium">admin123</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800 persian mb-1">نکته مهم امنیتی</h4>
                      <p className="text-sm text-yellow-700 persian">
                        لطفاً پس از اولین ورود، رمز عبور را تغییر دهید
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => navigate('/login')}
                    className="flex-1 persian bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    <User className="w-4 h-4 mr-2" />
                    ورود به سیستم
                  </Button>
                  <Button
                    onClick={() => navigate('/admin')}
                    variant="outline"
                    className="flex-1 persian border-green-200 hover:bg-green-50"
                  >
                    <Crown className="w-4 h-4 mr-2" />
                    پنل مدیریت
                  </Button>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 persian mb-3">
                      مشکل در ورود دارید؟
                    </p>
                    <Button
                      onClick={resetAdminPassword}
                      disabled={resetting}
                      variant="outline"
                      className="persian border-orange-200 hover:bg-orange-50 text-orange-700"
                    >
                      {resetting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          در حال تنظیم مجدد...
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          تنظیم مجدد رمز عبور
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Back to Home */}
          <div className="text-center mt-8">
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="persian"
            >
              بازگشت به صفحه اصلی
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Setup;
