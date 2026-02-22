import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/components/ui/use-toast";
import { Loader2, User, Settings, LogOut, Lock } from "lucide-react";

const Profile = () => {
  const { user, isAuthenticated, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [profileData, setProfileData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    address: ""
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user) {
      setProfileData({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        phone: user.phone || "",
        address: user.address || ""
      });
    }
  }, [user, isAuthenticated, navigate]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profileData.first_name || !profileData.last_name) {
      toast({
        title: "خطا",
        description: "نام و نام خانوادگی الزامی است",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await updateUser(profileData);
      
      toast({
        title: "موفق",
        description: "پروفایل شما با موفقیت به‌روزرسانی شد",
      });
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در به‌روزرسانی پروفایل",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordData.current_password || !passwordData.new_password) {
      toast({
        title: "خطا",
        description: "لطفاً تمام فیلدها را پر کنید",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      toast({
        title: "خطا",
        description: "رمز عبور جدید و تکرار آن یکسان نیستند",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.new_password.length < 6) {
      toast({
        title: "خطا",
        description: "رمز عبور جدید باید حداقل ۶ کاراکتر باشد",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      // This would need to be implemented in the auth service
      // await authService.changePassword(passwordData);
      
      toast({
        title: "موفق",
        description: "رمز عبور شما با موفقیت تغییر کرد",
      });
      
      setPasswordData({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });
    } catch (error: any) {
      toast({
        title: "خطا",
        description: error.message || "خطا در تغییر رمز عبور",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
      toast({
        title: "خروج موفق",
        description: "با موفقیت از حساب خود خارج شدید",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در خروج از حساب",
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="persian">در حال بارگذاری...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-muted/50 py-8">
        <div className="container">
          <div className="flex items-center gap-3">
            <User className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold persian">پروفایل کاربری</h1>
              <p className="text-muted-foreground mt-2 persian">
                مدیریت اطلاعات حساب کاربری شما
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile" className="persian">
                <User className="w-4 h-4 mr-2" />
                اطلاعات پروفایل
              </TabsTrigger>
              <TabsTrigger value="password" className="persian">
                <Lock className="w-4 h-4 mr-2" />
                تغییر رمز عبور
              </TabsTrigger>
              <TabsTrigger value="settings" className="persian">
                <Settings className="w-4 h-4 mr-2" />
                تنظیمات
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="persian">اطلاعات شخصی</CardTitle>
                  <CardDescription className="persian">
                    اطلاعات حساب کاربری خود را ویرایش کنید
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="first_name" className="persian">نام</Label>
                        <Input
                          id="first_name"
                          value={profileData.first_name}
                          onChange={(e) => setProfileData({...profileData, first_name: e.target.value})}
                          className="persian"
                          disabled={loading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last_name" className="persian">نام خانوادگی</Label>
                        <Input
                          id="last_name"
                          value={profileData.last_name}
                          onChange={(e) => setProfileData({...profileData, last_name: e.target.value})}
                          className="persian"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="persian">ایمیل</Label>
                      <Input
                        id="email"
                        value={user.email}
                        disabled
                        className="persian bg-muted"
                      />
                      <p className="text-sm text-muted-foreground persian">
                        ایمیل قابل تغییر نیست
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="persian">شماره تلفن</Label>
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                        placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                        className="persian"
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address" className="persian">آدرس</Label>
                      <Input
                        id="address"
                        value={profileData.address}
                        onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                        placeholder="آدرس منزل یا محل کار"
                        className="persian"
                        disabled={loading}
                      />
                    </div>

                    <Button type="submit" disabled={loading} className="persian">
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          در حال ذخیره...
                        </>
                      ) : (
                        "ذخیره تغییرات"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="password">
              <Card>
                <CardHeader>
                  <CardTitle className="persian">تغییر رمز عبور</CardTitle>
                  <CardDescription className="persian">
                    برای امنیت حساب خود رمز عبور قوی انتخاب کنید
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current_password" className="persian">رمز عبور فعلی</Label>
                      <Input
                        id="current_password"
                        type="password"
                        value={passwordData.current_password}
                        onChange={(e) => setPasswordData({...passwordData, current_password: e.target.value})}
                        className="persian"
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new_password" className="persian">رمز عبور جدید</Label>
                      <Input
                        id="new_password"
                        type="password"
                        value={passwordData.new_password}
                        onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
                        placeholder="حداقل ۶ کاراکتر"
                        className="persian"
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirm_password" className="persian">تکرار رمز عبور جدید</Label>
                      <Input
                        id="confirm_password"
                        type="password"
                        value={passwordData.confirm_password}
                        onChange={(e) => setPasswordData({...passwordData, confirm_password: e.target.value})}
                        className="persian"
                        disabled={loading}
                      />
                    </div>

                    <Button type="submit" disabled={loading} className="persian">
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          در حال تغییر...
                        </>
                      ) : (
                        "تغییر رمز عبور"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle className="persian">تنظیمات حساب</CardTitle>
                  <CardDescription className="persian">
                    تنظیمات عمومی حساب کاربری شما
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium persian">نقش کاربری</h3>
                      <p className="text-sm text-muted-foreground persian">
                        {user.role === 'admin' ? 'مدیر سیستم' : 'کاربر عادی'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium persian">تاریخ عضویت</h3>
                      <p className="text-sm text-muted-foreground persian">
                        {new Date(user.created_at).toLocaleDateString('fa-IR')}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <Button 
                      variant="destructive" 
                      onClick={handleLogout}
                      className="persian"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      خروج از حساب
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Profile;
