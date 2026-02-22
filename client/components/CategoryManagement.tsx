import { useState, useEffect } from "react";
import { Tag, Plus, Edit, Trash2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { toast } from "@/components/ui/use-toast";

interface Category {
  id: number;
  name: string;
  name_en: string;
  description?: string;
  icon?: string;
  color?: string;
  product_count: number;
  is_active: boolean;
  created_at: string;
}

const CategoryManagement = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: "",
    name_en: "",
    description: "",
    icon: "",
    color: ""
  });

  // Mock data - در حالت واقعی باید از API دریافت شود
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        // Simulated API call
        const mockCategories: Category[] = [
          {
            id: 1,
            name: "پرده‌های تاریک",
            name_en: "blackout",
            description: "پرده‌های تاریک و بلاک‌اوت برای کنترل کامل نور",
            icon: "🌙",
            color: "from-purple-500 to-indigo-600",
            product_count: 15,
            is_active: true,
            created_at: "2024-01-01T00:00:00Z"
          },
          {
            id: 2,
            name: "پرده‌های شفاف",
            name_en: "sheer",
            description: "پرده‌های شفاف و نیمه‌شفاف برای نور ملایم",
            icon: "☀️",
            color: "from-emerald-500 to-teal-600",
            product_count: 12,
            is_active: true,
            created_at: "2024-01-01T00:00:00Z"
          },
          {
            id: 3,
            name: "پرده‌های کلاسیک",
            name_en: "classic",
            description: "پرده‌های سنتی و کلاسیک",
            icon: "👑",
            color: "from-amber-500 to-orange-600",
            product_count: 8,
            is_active: true,
            created_at: "2024-01-01T00:00:00Z"
          },
          {
            id: 4,
            name: "پرده‌های مدرن",
            name_en: "modern",
            description: "پرده‌های مدرن و معاصر",
            icon: "✨",
            color: "from-rose-500 to-pink-600",
            product_count: 10,
            is_active: true,
            created_at: "2024-01-01T00:00:00Z"
          }
        ];
        setCategories(mockCategories);
      } catch (error) {
        console.error('Error loading categories:', error);
        toast({
          title: "خطا",
          description: "خطا در بارگذاری دسته‌بندی‌ها",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!newCategory.name || !newCategory.name_en) {
      toast({
        title: "خطا",
        description: "نام فارسی و انگلیسی دسته‌بندی الزامی است",
        variant: "destructive",
      });
      return;
    }

    try {
      const category: Category = {
        id: Date.now(),
        name: newCategory.name,
        name_en: newCategory.name_en,
        description: newCategory.description,
        icon: newCategory.icon || "📁",
        color: newCategory.color || "from-gray-500 to-gray-600",
        product_count: 0,
        is_active: true,
        created_at: new Date().toISOString()
      };

      setCategories(prev => [...prev, category]);
      setNewCategory({
        name: "",
        name_en: "",
        description: "",
        icon: "",
        color: ""
      });
      setIsAddDialogOpen(false);

      toast({
        title: "موف��",
        description: "دسته‌بندی جدید اضافه شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در افزودن دسته‌بندی",
        variant: "destructive",
      });
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setIsEditDialogOpen(true);
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory) return;

    try {
      setCategories(prev => prev.map(cat => 
        cat.id === editingCategory.id ? editingCategory : cat
      ));
      setIsEditDialogOpen(false);
      setEditingCategory(null);

      toast({
        title: "موفق",
        description: "دسته‌بندی به‌روزرسانی شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در به‌روزرسانی دسته‌بندی",
        variant: "destructive",
      });
    }
  };

  const handleToggleCategoryStatus = async (categoryId: number) => {
    try {
      setCategories(prev => prev.map(cat => 
        cat.id === categoryId 
          ? { ...cat, is_active: !cat.is_active }
          : cat
      ));

      toast({
        title: "موفق",
        description: "وضعیت دسته‌بندی به‌روزرسانی شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در به‌روزرسانی وضعیت",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    if (!confirm("آیا از حذف این دسته‌بندی اطمینان دارید؟")) {
      return;
    }

    try {
      setCategories(prev => prev.filter(cat => cat.id !== categoryId));
      
      toast({
        title: "موفق",
        description: "دسته‌بندی حذف شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در حذف دسته‌بندی",
        variant: "destructive",
      });
    }
  };

  const getCategoryStats = () => {
    const totalCategories = categories.length;
    const activeCategories = categories.filter(c => c.is_active).length;
    const totalProducts = categories.reduce((sum, cat) => sum + cat.product_count, 0);

    return { totalCategories, activeCategories, totalProducts };
  };

  const stats = getCategoryStats();

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium persian">کل دسته‌بندی‌ها</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCategories}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium persian">دسته‌بندی‌های فعال</CardTitle>
            <Tag className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activeCategories}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium persian">کل محصولات</CardTitle>
            <Tag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalProducts}</div>
          </CardContent>
        </Card>
      </div>

      {/* Categories Management */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="persian">مدیریت دسته‌بندی‌ها</CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="persian">
                <Plus className="w-4 h-4 mr-2" />
                دسته‌بندی جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="persian">افزودن دسته‌بندی جدید</DialogTitle>
                <DialogDescription className="persian">
                  اطلاعات دسته‌بندی جدید را وارد کنید
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="persian">نام فارسی</Label>
                  <Input
                    id="name"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({
                      ...newCategory,
                      name: e.target.value
                    })}
                    placeholder="مثال: پرده‌های ضدآب"
                    className="persian"
                  />
                </div>
                
                <div>
                  <Label htmlFor="name_en" className="persian">نام انگلیسی</Label>
                  <Input
                    id="name_en"
                    value={newCategory.name_en}
                    onChange={(e) => setNewCategory({
                      ...newCategory,
                      name_en: e.target.value
                    })}
                    placeholder="مثال: waterproof"
                    dir="ltr"
                  />
                </div>
                
                <div>
                  <Label htmlFor="icon" className="persian">آیکن (اموجی)</Label>
                  <Input
                    id="icon"
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory({
                      ...newCategory,
                      icon: e.target.value
                    })}
                    placeholder="🎭"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description" className="persian">توضیحات</Label>
                  <Textarea
                    id="description"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({
                      ...newCategory,
                      description: e.target.value
                    })}
                    placeholder="توضیح مختصری درباره این دسته‌بندی..."
                    className="persian"
                    rows={3}
                  />
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="persian">
                    لغو
                  </Button>
                  <Button onClick={handleAddCategory} className="persian">
                    افزودن
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="persian">دسته‌بندی</TableHead>
                  <TableHead className="persian">نام انگلیسی</TableHead>
                  <TableHead className="persian">تعداد محصولات</TableHead>
                  <TableHead className="persian">وضعیت</TableHead>
                  <TableHead className="persian">تاریخ ایجاد</TableHead>
                  <TableHead className="persian">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      در حال بارگذاری...
                    </TableCell>
                  </TableRow>
                ) : categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 persian">
                      دسته‌بندی‌ای وجود ندارد
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{category.icon}</span>
                          <div>
                            <div className="font-medium persian">{category.name}</div>
                            {category.description && (
                              <div className="text-sm text-muted-foreground persian">
                                {category.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{category.name_en}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className="persian">{category.product_count} محصول</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={category.is_active ? 'default' : 'destructive'}
                          className="persian"
                        >
                          {category.is_active ? 'فعال' : 'غیرفعال'}
                        </Badge>
                      </TableCell>
                      <TableCell className="persian">
                        {new Date(category.created_at).toLocaleDateString('fa-IR')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleEditCategory(category)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleToggleCategoryStatus(category.id)}
                          >
                            <Tag className={`h-4 w-4 ${category.is_active ? 'text-red-500' : 'text-green-500'}`} />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDeleteCategory(category.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Category Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="persian">ویرایش دسته‌بندی</DialogTitle>
            <DialogDescription className="persian">
              اطلاعات دسته‌بندی را ویرایش کنید
            </DialogDescription>
          </DialogHeader>
          
          {editingCategory && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit_name" className="persian">نام فارسی</Label>
                <Input
                  id="edit_name"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({
                    ...editingCategory,
                    name: e.target.value
                  })}
                  className="persian"
                />
              </div>
              
              <div>
                <Label htmlFor="edit_name_en" className="persian">نام انگلیسی</Label>
                <Input
                  id="edit_name_en"
                  value={editingCategory.name_en}
                  onChange={(e) => setEditingCategory({
                    ...editingCategory,
                    name_en: e.target.value
                  })}
                  dir="ltr"
                />
              </div>
              
              <div>
                <Label htmlFor="edit_icon" className="persian">آیکن</Label>
                <Input
                  id="edit_icon"
                  value={editingCategory.icon || ''}
                  onChange={(e) => setEditingCategory({
                    ...editingCategory,
                    icon: e.target.value
                  })}
                />
              </div>
              
              <div>
                <Label htmlFor="edit_description" className="persian">توضیحات</Label>
                <Textarea
                  id="edit_description"
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({
                    ...editingCategory,
                    description: e.target.value
                  })}
                  className="persian"
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="persian">
                  لغو
                </Button>
                <Button onClick={handleUpdateCategory} className="persian">
                  ذخیره
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CategoryManagement;
