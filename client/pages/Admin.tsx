import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield, Package, Users, BarChart3, Settings, Plus, Edit, Trash2,
  Search, Filter, Upload, Save, X, Eye, Star, Image as ImageIcon, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import { productsApi, handleApiError, Product, CreateProductData } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import ImageUpload from "@/components/ImageUpload";
import OrderManagement from "@/components/OrderManagement";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import UserManagement from "@/components/UserManagement";
import CategoryManagement from "@/components/CategoryManagement";
import HomepageEditor from "@/components/HomepageEditor";
import SiteSettings from "@/components/SiteSettings";
import PageManager from "@/components/PageManager";
import CommunicationCenter from "@/components/CommunicationCenter";
import MultiLanguageManager from "@/components/MultiLanguageManager";
import MenuManager from "@/components/MenuManager";
import SEOManager from "@/components/SEOManager";
import ProductImportDialog from "@/components/ProductImportDialog";
import InventoryManager from "@/components/InventoryManager";

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [submitting, setSubmitting] = useState(false);

  // Check authentication and admin role
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "دسترسی محدود",
        description: "برای دسترسی به پنل مدیریت باید وارد شوید",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (user?.role !== 'admin') {
      toast({
        title: "دسترسی محدود",
        description: "فقط مدیران می‌توانند به این صفحه دسترسی داشته باشند",
        variant: "destructive",
      });
      navigate("/");
      return;
    }
  }, [isAuthenticated, user, navigate]);

  const [newProduct, setNewProduct] = useState<CreateProductData>({
    name: "",
    category: "",
    price: 0,
    original_price: undefined,
    stock: 0,
    colors: [],
    material: "",
    description: "",
    image_url: ""
  });
  const [productImages, setProductImages] = useState<string[]>([]);

  const categories = [
    { value: "all", label: "همه دسته‌ها" },
    { value: "blackout", label: "پرده‌های تاریک" },
    { value: "sheer", label: "پرده‌های شفاف" },
    { value: "classic", label: "پرده‌های کلاسیک" },
    { value: "modern", label: "پرده‌های مدرن" }
  ];

  // Load products from API
  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = {
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        search: searchTerm || undefined
      };
      const response = await productsApi.getAll(params);
      setProducts(response.data || []);
    } catch (error) {
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Load products on component mount and when filters change
  useEffect(() => {
    loadProducts();
  }, [selectedCategory, searchTerm]);

  const stats = [
    { 
      title: "کل محصولات", 
      value: products.length.toString(), 
      icon: Package, 
      change: "+۳" 
    },
    { 
      title: "محصولات فعال", 
      value: products.filter(p => p.status === "active").length.toString(), 
      icon: BarChart3, 
      change: "+۲" 
    },
    { 
      title: "ناموجود", 
      value: products.filter(p => p.stock === 0).length.toString(), 
      icon: Users, 
      change: "۰" 
    },
    { 
      title: "ارزش کل", 
      value: Math.round(products.reduce((sum, p) => sum + (p.price * p.stock), 0) / 1000000) + "M", 
      icon: BarChart3, 
      change: "+۱۸%" 
    }
  ];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const resetForm = () => {
    setNewProduct({
      name: "",
      category: "",
      price: 0,
      original_price: undefined,
      stock: 0,
      colors: [],
      material: "",
      description: "",
      image_url: ""
    });
    setProductImages([]);
  };

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.category || newProduct.price <= 0) {
      toast({
        title: "خط��",
        description: "لطفاً تمام فیلدهای ضروری را پر کنید",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      
      // Convert colors string to array
      const colorsArray = typeof newProduct.colors === 'string' 
        ? (newProduct.colors as string).split('،').map(c => c.trim()).filter(c => c)
        : newProduct.colors || [];

      const productData: CreateProductData = {
        ...newProduct,
        colors: colorsArray,
        image_url: productImages.length > 0 ? productImages[0] : newProduct.image_url
      };

      await productsApi.create(productData);
      
      toast({
        title: "موفق",
        description: "محصول جدید با موفقیت ��ضافه شد",
      });

      resetForm();
      setIsAddProductOpen(false);
      loadProducts(); // Reload products
    } catch (error) {
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("آیا از حذف این محصول اطمینان دارید؟")) {
      return;
    }

    try {
      await productsApi.delete(id);
      toast({
        title: "حذف شد",
        description: "محصول با موفقیت حذف شد",
      });
      loadProducts(); // Reload products
    } catch (error) {
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const toggleProductStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    
    try {
      await productsApi.updateStatus(id, newStatus);
      toast({
        title: "تغییر وضعیت",
        description: "��ضعیت محصول تغییر کرد",
      });
      loadProducts(); // Reload products
    } catch (error) {
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string, stock: number) => {
    if (stock === 0) return <Badge variant="destructive">ناموجود</Badge>;
    if (status === "active") return <Badge className="bg-green-500">فعال</Badge>;
    return <Badge variant="secondary">غیرفعال</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-muted/50 py-8">
        <div className="container">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold persian">پنل مدیریت</h1>
              <p className="text-muted-foreground mt-2 persian">
                مدیریت کامل فروشگاه آنلاین
              </p>
            </div>
            <Shield className="w-8 h-8 text-primary" />
          </div>
        </div>
      </div>

      <div className="container py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 lg:grid-cols-13">
            <TabsTrigger value="overview" className="persian">نمای کلی</TabsTrigger>
            <TabsTrigger value="products" className="persian">محصولات</TabsTrigger>
            <TabsTrigger value="categories" className="persian">دسته‌ها</TabsTrigger>
            <TabsTrigger value="content" className="persian">محتوا</TabsTrigger>
            <TabsTrigger value="pages" className="persian">صفحات</TabsTrigger>
            <TabsTrigger value="menus" className="persian">منوها</TabsTrigger>
            <TabsTrigger value="seo" className="persian">سئو</TabsTrigger>
            <TabsTrigger value="multilang" className="persian">چندزبانگی</TabsTrigger>
            <TabsTrigger value="communication" className="persian">ارتباطات</TabsTrigger>
            <TabsTrigger value="inventory" className="persian">انبار</TabsTrigger>
            <TabsTrigger value="settings" className="persian">تنظیمات</TabsTrigger>
            <TabsTrigger value="users" className="persian">کاربران</TabsTrigger>
            <TabsTrigger value="orders" className="persian">سفارشات</TabsTrigger>
            <TabsTrigger value="analytics" className="persian">گزارشات</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground persian">
                          {stat.title}
                        </p>
                        <p className="text-2xl font-bold persian">{stat.value}</p>
                        <p className="text-xs text-green-600 persian">
                          {stat.change} از ماه قبل
                        </p>
                      </div>
                      <stat.icon className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="persian">عملیات سریع</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full justify-start persian" variant="outline" onClick={() => setIsAddProductOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    افزودن محصول جدید
                  </Button>
                  <Button className="w-full justify-start persian" variant="outline">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    مشاهده گزارشات
                  </Button>
                  <Button className="w-full justify-start persian" variant="outline">
                    <Settings className="w-4 h-4 mr-2" />
                    تنظیمات سایت
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="persian">فعالیت‌های اخیر</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <Package className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium persian">محصول جدید اضافه شد</p>
                        <p className="text-xs text-muted-foreground persian">پرده مدرن آبی</p>
                      </div>
                      <span className="text-xs text-muted-foreground">۲ ساعت پیش</span>
                    </div>
                    
                    <div className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium persian">سفارش جدید</p>
                        <p className="text-xs text-muted-foreground persian">احمد محمدی - ۱,۲۵۰,۰۰۰ تومان</p>
                      </div>
                      <span className="text-xs text-muted-foreground">۵ ساعت پیش</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products">
            {/* Actions Bar */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="جستجو در محصولات..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pr-10 persian"
                      />
                    </div>
                    
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-full sm:w-48 persian">
                        <SelectValue placeholder="دسته‌بندی" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value} className="persian">
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-2">
                    <ProductImportDialog onImported={loadProducts} />

                    <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
                      <DialogTrigger asChild>
                        <Button className="persian">
                          <Plus className="w-4 h-4 mr-2" />
                          افزودن محصول جدید
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="persian">افزودن محصول جد��د</DialogTitle>
                        <DialogDescription className="persian">
                          اطلاعات محصول جدید را وارد کنید
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name" className="persian">نام محصول *</Label>
                            <Input
                              id="name"
                              value={newProduct.name}
                              onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                              className="persian"
                              placeholder="نام محصول"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="category" className="persian">دسته‌بندی *</Label>
                            <Select 
                              value={newProduct.category} 
                              onValueChange={(value) => setNewProduct({...newProduct, category: value})}
                            >
                              <SelectTrigger className="persian">
                                <SelectValue placeholder="انتخاب دسته‌بندی" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="blackout" className="persian">پرده‌های تاریک</SelectItem>
                                <SelectItem value="sheer" className="persian">پرده‌های شفاف</SelectItem>
                                <SelectItem value="classic" className="persian">پرده‌های کلاسیک</SelectItem>
                                <SelectItem value="modern" className="persian">پرده‌های مدرن</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="price" className="persian">قیمت *</Label>
                            <Input
                              id="price"
                              type="number"
                              value={newProduct.price}
                              onChange={(e) => setNewProduct({...newProduct, price: parseInt(e.target.value) || 0})}
                              className="persian"
                              placeholder="قیمت به تومان"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="originalPrice" className="persian">قیمت اصلی</Label>
                            <Input
                              id="originalPrice"
                              type="number"
                              value={newProduct.original_price || ""}
                              onChange={(e) => setNewProduct({...newProduct, original_price: parseInt(e.target.value) || undefined})}
                              className="persian"
                              placeholder="قیمت قبل از تخفیف"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="stock" className="persian">موجودی</Label>
                            <Input
                              id="stock"
                              type="number"
                              value={newProduct.stock}
                              onChange={(e) => setNewProduct({...newProduct, stock: parseInt(e.target.value) || 0})}
                              className="persian"
                              placeholder="تعداد موجودی"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="material" className="persian">جنس</Label>
                            <Input
                              id="material"
                              value={newProduct.material}
                              onChange={(e) => setNewProduct({...newProduct, material: e.target.value})}
                              className="persian"
                              placeholder="جنس پارچه"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="colors" className="persian">رنگ‌ها</Label>
                            <Input
                              id="colors"
                              value={Array.isArray(newProduct.colors) ? newProduct.colors.join('، ') : newProduct.colors}
                              onChange={(e) => setNewProduct({...newProduct, colors: e.target.value})}
                              className="persian"
                              placeholder="رنگ‌ها را با کاما جدا کنید"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="persian">تصاویر محصول</Label>
                          <ImageUpload
                            images={productImages}
                            onImagesChange={setProductImages}
                            maxImages={5}
                          />
                          {productImages.length === 0 && (
                            <div className="space-y-2">
                              <Label htmlFor="image" className="persian">یا آدرس تصویر</Label>
                              <Input
                                id="image"
                                value={newProduct.image_url}
                                onChange={(e) => setNewProduct({...newProduct, image_url: e.target.value})}
                                className="persian"
                                placeholder="لینک تصویر محصول"
                              />
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="description" className="persian">توضیحات</Label>
                          <Textarea
                            id="description"
                            value={newProduct.description}
                            onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                            className="persian"
                            placeholder="توضیحات محصو��"
                            rows={3}
                          />
                        </div>

                        <div className="flex gap-4 pt-4">
                          <Button 
                            onClick={handleAddProduct} 
                            className="persian flex-1"
                            disabled={submitting}
                          >
                            {submitting ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                در حال ذخیره...
                              </>
                            ) : (
                              <>
                                <Save className="w-4 h-4 mr-2" />
                                ذخیره محصول
                              </>
                            )}
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => {
                              setIsAddProductOpen(false);
                              resetForm();
                            }}
                            className="persian"
                            disabled={submitting}
                          >
                            انصراف
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                </div>
              </CardContent>
            </Card>

            {/* Products Table */}
            <Card>
              <CardHeader>
                <CardTitle className="persian">لیست محصولات ({products.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                    <p className="persian">در حال بارگذاری...</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="persian text-right">تصویر</TableHead>
                          <TableHead className="persian text-right">نام محصول</TableHead>
                          <TableHead className="persian text-right">دسته‌بندی</TableHead>
                          <TableHead className="persian text-right">قیمت</TableHead>
                          <TableHead className="persian text-right">موجودی</TableHead>
                          <TableHead className="persian text-right">وضعیت</TableHead>
                          <TableHead className="persian text-right">عملیات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.map((product) => (
                          <TableRow key={product.id}>
                            <TableCell>
                              <img
                                src={product.image_url || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"}
                                alt={product.name}
                                className="w-12 h-12 object-cover rounded-md"
                              />
                            </TableCell>
                            <TableCell className="font-medium persian">{product.name}</TableCell>
                            <TableCell className="persian">
                              {categories.find(c => c.value === product.category)?.label}
                            </TableCell>
                            <TableCell className="persian">
                              <div>
                                <div className="font-medium">{formatPrice(product.price)}</div>
                                {product.original_price && (
                                  <div className="text-sm text-muted-foreground line-through">
                                    {formatPrice(product.original_price)}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="persian">
                              <span className={product.stock <= 5 ? "text-red-500 font-medium" : ""}>
                                {product.stock}
                              </span>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(product.status, product.stock)}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => toggleProductStatus(product.id, product.status)}
                                  title={product.status === "active" ? "غیرف��ال کردن" : "فعال کردن"}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setEditingProduct(product)}
                                  title="ویرایش"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="text-red-500 hover:text-red-700"
                                  title="حذف"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <CategoryManagement />
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content">
            <HomepageEditor />
          </TabsContent>

          {/* Pages Tab */}
          <TabsContent value="pages">
            <PageManager />
          </TabsContent>

          {/* Menus Tab */}
          <TabsContent value="menus">
            <MenuManager />
          </TabsContent>

          {/* SEO Tab */}
          <TabsContent value="seo">
            <SEOManager />
          </TabsContent>

          {/* Multi-language Tab */}
          <TabsContent value="multilang">
            <MultiLanguageManager />
          </TabsContent>

          {/* Communication Tab */}
          <TabsContent value="communication">
            <CommunicationCenter />
          </TabsContent>

          {/* Inventory Tab */}
          <TabsContent value="inventory">
            <InventoryManager />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <SiteSettings />
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <UserManagement />
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <OrderManagement />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <AnalyticsDashboard />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
