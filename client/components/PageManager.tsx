import { useState, useEffect } from "react";
import { 
  FileText, Plus, Edit, Trash2, Save, Eye, Globe, Search,
  Clock, User, Settings, Loader2, ChevronRight, Copy, ExternalLink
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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { contentApi, handleApiError } from "@/lib/api";

interface PageContent {
  id: number;
  title: string;
  slug: string;
  content: string;
  type: 'about' | 'contact' | 'terms' | 'privacy' | 'faq' | 'custom';
  status: 'published' | 'draft' | 'private';
  seo_title: string;
  seo_description: string;
  show_in_menu: boolean;
  menu_order: number;
  created_at: string;
  updated_at: string;
}

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
  order_index: number;
  active: boolean;
}

const PageManager = () => {
  const [pages, setPages] = useState<PageContent[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [selectedPage, setSelectedPage] = useState<PageContent | null>(null);
  const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
  const [isPageDialogOpen, setIsPageDialogOpen] = useState(false);
  const [isFAQDialogOpen, setIsFAQDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("pages");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPages();
    loadFAQs();
  }, []);

  const loadPages = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getPages();
      if (response.data) {
        setPages(response.data);
      }
    } catch (error) {
      console.error('Error loading pages:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadFAQs = async () => {
    try {
      const response = await contentApi.getFAQs();
      if (response.data) {
        setFaqs(response.data);
      }
    } catch (error) {
      console.error('Error loading FAQs:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const pageTypes = [
    { value: 'about', label: 'درباره ما' },
    { value: 'contact', label: 'تماس با ما' },
    { value: 'terms', label: 'شرایط و قوان��ن' },
    { value: 'privacy', label: 'حریم خصوصی' },
    { value: 'faq', label: 'سوالات متداول' },
    { value: 'custom', label: 'صفحه سفارشی' }
  ];

  const statusOptions = [
    { value: 'all', label: 'همه' },
    { value: 'published', label: 'منتشر شده' },
    { value: 'draft', label: 'پیش‌نویس' },
    { value: 'private', label: 'خصوصی' }
  ];

  const faqCategories = [
    "راهنمای خرید",
    "ارسال",
    "خدمات پس از فروش",
    "پرداخت",
    "محصولات",
    "عمومی"
  ];

  const filteredPages = pages.filter(page => {
    const matchesSearch = page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         page.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || page.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSavePage = async () => {
    if (!selectedPage) return;
    
    setSaving(true);
    try {
      if (selectedPage.id === 0) {
        // Add new page
        await contentApi.createPage({
          title: selectedPage.title,
          slug: selectedPage.slug,
          content: selectedPage.content,
          type: selectedPage.type,
          status: selectedPage.status,
          seo_title: selectedPage.seo_title,
          seo_description: selectedPage.seo_description,
          show_in_menu: selectedPage.show_in_menu,
          menu_order: selectedPage.menu_order
        });
      } else {
        // Update existing page
        await contentApi.updatePage(selectedPage.id, {
          title: selectedPage.title,
          slug: selectedPage.slug,
          content: selectedPage.content,
          type: selectedPage.type,
          status: selectedPage.status,
          seo_title: selectedPage.seo_title,
          seo_description: selectedPage.seo_description,
          show_in_menu: selectedPage.show_in_menu,
          menu_order: selectedPage.menu_order
        });
      }

      await loadPages();
      setIsPageDialogOpen(false);
      setSelectedPage(null);
      
      toast({
        title: "موفق",
        description: "صفحه با موفقیت ذخیره شد",
      });
    } catch (error) {
      console.error('Error saving page:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePage = async (pageId: number) => {
    if (!confirm("��یا از حذف این صفحه اطمینان دارید؟")) return;
    
    try {
      await contentApi.deletePage(pageId);
      await loadPages();
      toast({
        title: "موفق",
        description: "صفحه با موفقیت حذف شد",
      });
    } catch (error) {
      console.error('Error deleting page:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const handleSaveFAQ = async () => {
    if (!selectedFAQ) return;

    setSaving(true);
    try {
      if (selectedFAQ.id === 0) {
        await contentApi.createFAQ({
          question: selectedFAQ.question,
          answer: selectedFAQ.answer,
          category: selectedFAQ.category,
          order_index: selectedFAQ.order_index,
          active: selectedFAQ.active
        });
      } else {
        await contentApi.updateFAQ(selectedFAQ.id, {
          question: selectedFAQ.question,
          answer: selectedFAQ.answer,
          category: selectedFAQ.category,
          order_index: selectedFAQ.order_index,
          active: selectedFAQ.active
        });
      }

      await loadFAQs();
      setIsFAQDialogOpen(false);
      setSelectedFAQ(null);
      
      toast({
        title: "موفق",
        description: "سوال متداول با موفقیت ذخیره شد",
      });
    } catch (error) {
      console.error('Error saving FAQ:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFAQ = async (faqId: number) => {
    if (!confirm("آیا از حذف این سوال متداول اطمینان دارید؟")) return;
    
    try {
      await contentApi.deleteFAQ(faqId);
      await loadFAQs();
      toast({
        title: "موفق",
        description: "سوال متداول با موفقیت حذف شد",
      });
    } catch (error) {
      console.error('Error deleting FAQ:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
        <p className="persian">در حال بارگذاری ص��حات...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">مدیریت صفحات</h2>
          <p className="text-muted-foreground persian">
            مدیریت صفحات استاتیک و محتوای سایت
          </p>
        </div>
      </div>

      <div className="flex gap-4 border-b">
        <Button
          variant={activeTab === "pages" ? "default" : "ghost"}
          onClick={() => setActiveTab("pages")}
          className="persian"
        >
          <FileText className="w-4 h-4 mr-2" />
          صفحات
        </Button>
        <Button
          variant={activeTab === "faq" ? "default" : "ghost"}
          onClick={() => setActiveTab("faq")}
          className="persian"
        >
          <FileText className="w-4 h-4 mr-2" />
          سوالات متداول
        </Button>
      </div>

      {/* Pages Tab */}
      {activeTab === "pages" && (
        <div className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="جستجو در صفحات..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pr-10 persian"
                    />
                  </div>
                  
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-48 persian">
                      <SelectValue placeholder="وضعیت" />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((status) => (
                        <SelectItem key={status.value} value={status.value} className="persian">
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Dialog open={isPageDialogOpen} onOpenChange={setIsPageDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      onClick={() => {
                        setSelectedPage({
                          id: 0,
                          title: "",
                          slug: "",
                          content: "",
                          type: 'custom',
                          status: 'draft',
                          seo_title: "",
                          seo_description: "",
                          show_in_menu: false,
                          menu_order: pages.length + 1,
                          created_at: "",
                          updated_at: ""
                        });
                      }}
                      className="persian"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      صفحه جدید
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="persian">
                        {selectedPage?.id === 0 ? "افزودن صفحه جدید" : "ویرایش صفحه"}
                      </DialogTitle>
                    </DialogHeader>
                    
                    {selectedPage && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="title" className="persian">عنوان صفحه</Label>
                            <Input
                              id="title"
                              value={selectedPage.title}
                              onChange={(e) => {
                                const title = e.target.value;
                                setSelectedPage({
                                  ...selectedPage,
                                  title,
                                  slug: generateSlug(title)
                                });
                              }}
                              className="persian"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="slug" className="persian">نشانی صفحه (URL)</Label>
                            <Input
                              id="slug"
                              value={selectedPage.slug}
                              onChange={(e) => setSelectedPage({
                                ...selectedPage,
                                slug: e.target.value
                              })}
                              className="ltr"
                              placeholder="page-url"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="persian">نوع صفحه</Label>
                            <Select 
                              value={selectedPage.type} 
                              onValueChange={(value: any) => setSelectedPage({
                                ...selectedPage, 
                                type: value
                              })}
                            >
                              <SelectTrigger className="persian">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {pageTypes.map((type) => (
                                  <SelectItem key={type.value} value={type.value} className="persian">
                                    {type.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="persian">وضعیت</Label>
                            <Select 
                              value={selectedPage.status} 
                              onValueChange={(value: any) => setSelectedPage({
                                ...selectedPage, 
                                status: value
                              })}
                            >
                              <SelectTrigger className="persian">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="published" className="persian">منتشر شده</SelectItem>
                                <SelectItem value="draft" className="persian">پیش‌نویس</SelectItem>
                                <SelectItem value="private" className="persian">خصوصی</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="menuOrder" className="persian">ترتیب در منو</Label>
                            <Input
                              id="menuOrder"
                              type="number"
                              value={selectedPage.menu_order}
                              onChange={(e) => setSelectedPage({
                                ...selectedPage,
                                menu_order: parseInt(e.target.value) || 0
                              })}
                              className="persian"
                            />
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={selectedPage.show_in_menu}
                            onCheckedChange={(checked) => setSelectedPage({
                              ...selectedPage,
                              show_in_menu: checked
                            })}
                          />
                          <Label className="persian">نمایش در منوی سایت</Label>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="content" className="persian">محتوای صفحه</Label>
                          <Textarea
                            id="content"
                            value={selectedPage.content}
                            onChange={(e) => setSelectedPage({
                              ...selectedPage,
                              content: e.target.value
                            })}
                            className="persian min-h-[200px]"
                            placeholder="محتوای صفحه را اینجا بنویسید..."
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="seoTitle" className="persian">عنوان سئو</Label>
                            <Input
                              id="seoTitle"
                              value={selectedPage.seo_title}
                              onChange={(e) => setSelectedPage({
                                ...selectedPage,
                                seo_title: e.target.value
                              })}
                              className="persian"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="seoDescription" className="persian">توضیحات سئو</Label>
                            <Textarea
                              id="seoDescription"
                              value={selectedPage.seo_description}
                              onChange={(e) => setSelectedPage({
                                ...selectedPage,
                                seo_description: e.target.value
                              })}
                              className="persian"
                              rows={2}
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                          <Button 
                            variant="outline" 
                            onClick={() => setIsPageDialogOpen(false)}
                            className="persian"
                          >
                            لغو
                          </Button>
                          <Button 
                            onClick={handleSavePage} 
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
            </CardContent>
          </Card>

          {/* Pages Table */}
          <Card>
            <CardHeader>
              <CardTitle className="persian">لیست صفحات ({filteredPages.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="persian text-right">عنوان</TableHead>
                      <TableHead className="persian text-right">نوع</TableHead>
                      <TableHead className="persian text-right">وضعیت</TableHead>
                      <TableHead className="persian text-right">آخرین بروزرسانی</TableHead>
                      <TableHead className="persian text-right">عملیات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPages.map((page) => (
                      <TableRow key={page.id}>
                        <TableCell className="persian">
                          <div>
                            <div className="font-medium">{page.title}</div>
                            <div className="text-sm text-muted-foreground">/{page.slug}</div>
                          </div>
                        </TableCell>
                        <TableCell className="persian">
                          {pageTypes.find(t => t.value === page.type)?.label}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              page.status === 'published' ? 'default' :
                              page.status === 'draft' ? 'secondary' : 'outline'
                            }
                            className="persian"
                          >
                            {page.status === 'published' ? 'منتشر شده' :
                             page.status === 'draft' ? 'پیش‌نویس' : 'خصوصی'}
                          </Badge>
                        </TableCell>
                        <TableCell className="persian">
                          <div className="text-sm">
                            {page.updated_at}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setSelectedPage(page);
                                setIsPageDialogOpen(true);
                              }}
                              title="ویرایش"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="مشاهده"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDeletePage(page.id)}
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
            </CardContent>
          </Card>
        </div>
      )}

      {/* FAQ Tab */}
      {activeTab === "faq" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="persian">سوالات متداول</CardTitle>
              <Dialog open={isFAQDialogOpen} onOpenChange={setIsFAQDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={() => {
                      setSelectedFAQ({
                        id: 0,
                        question: "",
                        answer: "",
                        category: faqCategories[0],
                        order_index: faqs.length + 1,
                        active: true
                      });
                    }}
                    className="persian"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    سوال جدید
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="persian">
                      {selectedFAQ?.id === 0 ? "افزودن سوال جدید" : "ویرایش سوال"}
                    </DialogTitle>
                  </DialogHeader>
                  
                  {selectedFAQ && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="question" className="persian">سوال</Label>
                        <Input
                          id="question"
                          value={selectedFAQ.question}
                          onChange={(e) => setSelectedFAQ({
                            ...selectedFAQ,
                            question: e.target.value
                          })}
                          className="persian"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="answer" className="persian">پاسخ</Label>
                        <Textarea
                          id="answer"
                          value={selectedFAQ.answer}
                          onChange={(e) => setSelectedFAQ({
                            ...selectedFAQ,
                            answer: e.target.value
                          })}
                          className="persian"
                          rows={4}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="persian">دسته‌بندی</Label>
                          <Select 
                            value={selectedFAQ.category} 
                            onValueChange={(value) => setSelectedFAQ({
                              ...selectedFAQ, 
                              category: value
                            })}
                          >
                            <SelectTrigger className="persian">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {faqCategories.map((category) => (
                                <SelectItem key={category} value={category} className="persian">
                                  {category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="order" className="persian">ترتیب</Label>
                          <Input
                            id="order"
                            type="number"
                            value={selectedFAQ.order_index}
                            onChange={(e) => setSelectedFAQ({
                              ...selectedFAQ,
                              order_index: parseInt(e.target.value) || 0
                            })}
                            className="persian"
                          />
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={selectedFAQ.active}
                          onCheckedChange={(checked) => setSelectedFAQ({
                            ...selectedFAQ,
                            active: checked
                          })}
                        />
                        <Label className="persian">فعال</Label>
                      </div>

                      <div className="flex justify-end gap-2 pt-4">
                        <Button 
                          variant="outline" 
                          onClick={() => setIsFAQDialogOpen(false)}
                          className="persian"
                        >
                          لغو
                        </Button>
                        <Button 
                          onClick={handleSaveFAQ}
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
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <Card key={faq.id} className={`${faq.active ? '' : 'opacity-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold persian mb-2">{faq.question}</h3>
                          <p className="text-sm text-muted-foreground persian mb-2">{faq.answer}</p>
                          <div className="flex gap-2">
                            <Badge variant="outline" className="persian text-xs">
                              {faq.category}
                            </Badge>
                            <Badge variant="outline" className="persian text-xs">
                              ترتیب: {faq.order_index}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              setSelectedFAQ(faq);
                              setIsFAQDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteFAQ(faq.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default PageManager;
