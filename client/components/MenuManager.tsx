import { useState, useEffect } from "react";
import { 
  Menu, Plus, Edit, Trash2, Save, ArrowUp, ArrowDown, 
  ChevronRight, ChevronDown, Eye, EyeOff, Move,
  ExternalLink, Home, FileText, Phone, ShoppingBag,
  Users, Settings, Loader2, GripVertical
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { contentApi, handleApiError } from "@/lib/api";

interface MenuItem {
  id: number;
  title: string;
  url: string;
  parent_id?: number;
  order_index: number;
  icon?: string;
  active: boolean;
  target: '_self' | '_blank';
  children?: MenuItem[];
  children_count?: number;
}

const MenuManager = () => {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [selectedMenu, setSelectedMenu] = useState<MenuItem | null>(null);
  const [isMenuDialogOpen, setIsMenuDialogOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMenus();
    loadPages();
  }, []);

  const loadMenus = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getMenus();
      if (response.data) {
        setMenus(response.data);
      }
    } catch (error) {
      console.error('Error loading menus:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPages = async () => {
    try {
      const response = await contentApi.getPages();
      if (response.data) {
        setPages(response.data);
      }
    } catch (error) {
      console.error('Error loading pages:', error);
    }
  };

  const availableIcons = [
    { value: 'Home', icon: Home, label: 'خانه' },
    { value: 'FileText', icon: FileText, label: 'صفحه' },
    { value: 'ShoppingBag', icon: ShoppingBag, label: 'فروشگاه' },
    { value: 'Phone', icon: Phone, label: 'تماس' },
    { value: 'Users', icon: Users, label: 'کاربران' },
    { value: 'Settings', icon: Settings, label: 'تنظیمات' },
    { value: 'Menu', icon: Menu, label: 'منو' }
  ];

  const handleSaveMenu = async () => {
    if (!selectedMenu) return;

    setSaving(true);
    try {
      const menuData = {
        title: selectedMenu.title,
        url: selectedMenu.url,
        parent_id: selectedMenu.parent_id || null,
        order_index: selectedMenu.order_index,
        icon: selectedMenu.icon,
        active: selectedMenu.active,
        target: selectedMenu.target
      };

      if (selectedMenu.id === 0) {
        await contentApi.createMenu(menuData);
      } else {
        await contentApi.updateMenu(selectedMenu.id, menuData);
      }

      await loadMenus();
      setIsMenuDialogOpen(false);
      setSelectedMenu(null);

      toast({
        title: "موفق",
        description: "منو با موفقیت ذخیره شد",
      });
    } catch (error) {
      console.error('Error saving menu:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMenu = async (menuId: number) => {
    if (!confirm("آیا از حذف این منو اطمینان دارید؟ تمام زیرمنوها نیز حذف خواهند شد.")) return;

    try {
      await contentApi.deleteMenu(menuId);
      await loadMenus();
      toast({
        title: "موفق",
        description: "منو با موفقیت حذف شد",
      });
    } catch (error) {
      console.error('Error deleting menu:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const toggleExpanded = (menuId: number) => {
    const newExpanded = new Set(expandedMenus);
    if (newExpanded.has(menuId)) {
      newExpanded.delete(menuId);
    } else {
      newExpanded.add(menuId);
    }
    setExpandedMenus(newExpanded);
  };

  const renderMenuTree = (menuItems: MenuItem[], level = 0) => {
    return menuItems.map((menu) => (
      <div key={menu.id} className={`${level > 0 ? 'mr-6' : ''}`}>
        <Card className={`mb-2 ${!menu.active ? 'opacity-50' : ''}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-gray-400" />
                
                {menu.children && menu.children.length > 0 && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => toggleExpanded(menu.id)}
                    className="w-6 h-6"
                  >
                    {expandedMenus.has(menu.id) ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </Button>
                )}

                {menu.icon && (() => {
                  const IconComponent = availableIcons.find(i => i.value === menu.icon)?.icon;
                  return IconComponent ? <IconComponent className="w-4 h-4" /> : null;
                })()}

                <div className="flex-1">
                  <h3 className="font-semibold persian">{menu.title}</h3>
                  <p className="text-sm text-muted-foreground">{menu.url}</p>
                  <div className="flex gap-2 mt-1">
                    <Badge variant={menu.active ? "default" : "secondary"} className="persian text-xs">
                      {menu.active ? "فعال" : "غیرفعال"}
                    </Badge>
                    {menu.target === '_blank' && (
                      <Badge variant="outline" className="persian text-xs">
                        <ExternalLink className="w-3 h-3 mr-1" />
                        تب جدید
                      </Badge>
                    )}
                    {menu.children && menu.children.length > 0 && (
                      <Badge variant="outline" className="persian text-xs">
                        {menu.children.length} زیرمنو
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    setSelectedMenu({
                      id: 0,
                      title: "",
                      url: "",
                      parent_id: menu.id,
                      order_index: (menu.children?.length || 0) + 1,
                      icon: "",
                      active: true,
                      target: '_self'
                    });
                    setIsMenuDialogOpen(true);
                  }}
                  title="افزودن زیرمنو"
                >
                  <Plus className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    setSelectedMenu(menu);
                    setIsMenuDialogOpen(true);
                  }}
                  title="ویرایش"
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleDeleteMenu(menu.id)}
                  className="text-red-500 hover:text-red-700"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {menu.children && menu.children.length > 0 && expandedMenus.has(menu.id) && (
          <div className="mr-6">
            {renderMenuTree(menu.children, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  const getParentMenuOptions = (currentMenuId?: number) => {
    const flattenMenus = (menus: MenuItem[], excluded?: number): MenuItem[] => {
      const result: MenuItem[] = [];
      for (const menu of menus) {
        if (menu.id !== excluded) {
          result.push(menu);
          if (menu.children) {
            result.push(...flattenMenus(menu.children, excluded));
          }
        }
      }
      return result;
    };

    return flattenMenus(menus, currentMenuId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">مدیریت منوها</h2>
          <p className="text-muted-foreground persian">
            مدیریت منوهای سایت و ساختار هیرارشیک
          </p>
        </div>
        <Dialog open={isMenuDialogOpen} onOpenChange={setIsMenuDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              onClick={() => {
                setSelectedMenu({
                  id: 0,
                  title: "",
                  url: "",
                  order_index: menus.length + 1,
                  icon: "",
                  active: true,
                  target: '_self'
                });
              }}
              className="persian"
            >
              <Plus className="w-4 h-4 mr-2" />
              منوی جدید
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="persian">
                {selectedMenu?.id === 0 ? "افزودن منوی جدید" : "ویرایش ��نو"}
              </DialogTitle>
              <DialogDescription className="persian">
                تنظیمات منو و لینک‌های مربوطه را وارد کنی��
              </DialogDescription>
            </DialogHeader>
            
            {selectedMenu && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="persian">عنوان منو</Label>
                    <Input
                      id="title"
                      value={selectedMenu.title}
                      onChange={(e) => setSelectedMenu({
                        ...selectedMenu,
                        title: e.target.value
                      })}
                      className="persian"
                      placeholder="عنوان منو"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="url" className="persian">آدرس لینک</Label>
                    <Input
                      id="url"
                      value={selectedMenu.url}
                      onChange={(e) => setSelectedMenu({
                        ...selectedMenu,
                        url: e.target.value
                      })}
                      placeholder="/products"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="persian">آیکون</Label>
                    <Select 
                      value={selectedMenu.icon} 
                      onValueChange={(value) => setSelectedMenu({
                        ...selectedMenu, 
                        icon: value
                      })}
                    >
                      <SelectTrigger className="persian">
                        <SelectValue placeholder="انتخاب آیکون" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="" className="persian">بدون آیکون</SelectItem>
                        {availableIcons.map((icon) => (
                          <SelectItem key={icon.value} value={icon.value} className="persian">
                            <div className="flex items-center gap-2">
                              <icon.icon className="w-4 h-4" />
                              {icon.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="persian">منوی والد</Label>
                    <Select 
                      value={selectedMenu.parent_id?.toString() || ""} 
                      onValueChange={(value) => setSelectedMenu({
                        ...selectedMenu, 
                        parent_id: value ? parseInt(value) : undefined
                      })}
                    >
                      <SelectTrigger className="persian">
                        <SelectValue placeholder="منوی اصلی" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="" className="persian">منوی اصلی</SelectItem>
                        {getParentMenuOptions(selectedMenu.id).map((menu) => (
                          <SelectItem key={menu.id} value={menu.id.toString()} className="persian">
                            {menu.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="persian">لینک از صفحات موجود</Label>
                  <Select 
                    value=""
                    onValueChange={(value) => {
                      const page = pages.find(p => p.id.toString() === value);
                      if (page) {
                        setSelectedMenu({
                          ...selectedMenu,
                          title: selectedMenu.title || page.title,
                          url: `/${page.slug}`
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="persian">
                      <SelectValue placeholder="انتخاب از صفحات موجود" />
                    </SelectTrigger>
                    <SelectContent>
                      {pages.map((page) => (
                        <SelectItem key={page.id} value={page.id.toString()} className="persian">
                          {page.title} (/{page.slug})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="order" className="persian">ترتیب</Label>
                    <Input
                      id="order"
                      type="number"
                      value={selectedMenu.order_index}
                      onChange={(e) => setSelectedMenu({
                        ...selectedMenu,
                        order_index: parseInt(e.target.value) || 0
                      })}
                      className="persian"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="persian">نحوه باز شدن</Label>
                    <Select 
                      value={selectedMenu.target} 
                      onValueChange={(value: '_self' | '_blank') => setSelectedMenu({
                        ...selectedMenu, 
                        target: value
                      })}
                    >
                      <SelectTrigger className="persian">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="_self" className="persian">همان تب</SelectItem>
                        <SelectItem value="_blank" className="persian">تب جدید</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={selectedMenu.active}
                    onCheckedChange={(checked) => setSelectedMenu({
                      ...selectedMenu,
                      active: checked
                    })}
                  />
                  <Label className="persian">فعال</Label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsMenuDialogOpen(false)}
                    className="persian"
                  >
                    لغو
                  </Button>
                  <Button 
                    onClick={handleSaveMenu} 
                    disabled={saving}
                    className="persian"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ذخیره...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        ذخیره
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Menu Tree */}
      <Card>
        <CardHeader>
          <CardTitle className="persian">ساختار منوها</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
              <p className="persian">در حال بارگذاری...</p>
            </div>
          ) : menus.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Menu className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="persian">هنوز منویی اضافه نشده است</p>
            </div>
          ) : (
            <div className="space-y-2">
              {renderMenuTree(menus)}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="persian">راهنمای استفاده</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 persian text-sm text-muted-foreground">
            <p>• برای ایجاد منوی اصلی، روی "منوی جدید" کلیک کنید</p>
            <p>• برای ایجاد زیرمنو، روی آیکون "+" کنار هر منو کلیک کنید</p>
            <p>• آیکون‌های کشویی نشان‌دهنده منوهایی با زیرمجموعه هستند</p>
            <p>• می‌توانید منوها را به صفحات موجود لینک کنید یا آدرس دلخواه وارد کنید</p>
            <p>• ترتیب منوها با عدد "ترتیب" قابل تنظیم است</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MenuManager;
