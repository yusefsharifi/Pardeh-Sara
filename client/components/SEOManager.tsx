import { useState, useEffect } from "react";
import { 
  Search, Globe, BarChart3, Settings, FileText, Image as ImageIcon,
  Link, Eye, CheckCircle, AlertTriangle, TrendingUp, Map, Code,
  Share2, Target, Zap, Monitor, Smartphone, Plus, Edit, Trash2,
  Save, Copy, ExternalLink, Download, Upload, Loader2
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/use-toast";
import { contentApi, handleApiError } from "@/lib/api";

interface SEOPage {
  id: number;
  url: string;
  title: string;
  meta_description: string;
  meta_keywords: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image?: string;
  canonical_url?: string;
  schema_markup?: string;
  robots_directive: string;
  status: 'optimized' | 'needs_attention' | 'not_optimized';
  seo_score: number;
  last_analyzed: string;
}

interface SEORedirect {
  id: number;
  source_url: string;
  target_url: string;
  redirect_type: '301' | '302' | '307';
  active: boolean;
  created_at: string;
}

interface SEOSettings {
  google_analytics_id: string;
  google_tag_manager_id: string;
  google_search_console_id: string;
  bing_webmaster_id: string;
  yandex_verification: string;
  robots_txt: string;
  sitemap_enabled: boolean;
  auto_generate_meta: boolean;
  enable_schema_markup: boolean;
  enable_breadcrumbs: boolean;
  enable_open_graph: boolean;
  enable_twitter_cards: boolean;
  default_og_image: string;
  compression_enabled: boolean;
  image_optimization: boolean;
}

const SEOManager = () => {
  const [pages, setPages] = useState<SEOPage[]>([]);
  const [redirects, setRedirects] = useState<SEORedirect[]>([]);
  const [settings, setSettings] = useState<SEOSettings>({
    google_analytics_id: "",
    google_tag_manager_id: "",
    google_search_console_id: "",
    bing_webmaster_id: "",
    yandex_verification: "",
    robots_txt: `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: https://example.com/sitemap.xml`,
    sitemap_enabled: true,
    auto_generate_meta: true,
    enable_schema_markup: true,
    enable_breadcrumbs: true,
    enable_open_graph: true,
    enable_twitter_cards: true,
    default_og_image: "",
    compression_enabled: true,
    image_optimization: true
  });

  const [selectedPage, setSelectedPage] = useState<SEOPage | null>(null);
  const [selectedRedirect, setSelectedRedirect] = useState<SEORedirect | null>(null);
  const [isPageDialogOpen, setIsPageDialogOpen] = useState(false);
  const [isRedirectDialogOpen, setIsRedirectDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    loadSEOData();
  }, []);

  const loadSEOData = async () => {
    try {
      setLoading(true);
      // Load from API - mock data for now
      setPages([
        {
          id: 1,
          url: "/",
          title: "فروشگاه پرده‌های مدرن - بهترین پرده‌های ایران",
          meta_description: "خرید آنلاین انواع پرده‌های مدرن، کلاسیک، تاریک و شفاف با بهترین قیمت و کیفیت در ایران",
          meta_keywords: "پرده، پرده مدرن، پرده تاریک، پرده شفاف، خرید پرده آنلاین",
          og_title: "فروشگاه پرده‌های مدرن",
          og_description: "بهترین پرده‌های مدرن ایران با کیفیت عالی",
          og_image: "https://example.com/og-image.jpg",
          canonical_url: "https://example.com/",
          robots_directive: "index,follow",
          status: 'optimized',
          seo_score: 92,
          last_analyzed: "2024-01-20"
        },
        {
          id: 2,
          url: "/products",
          title: "محصولات - پرده‌های مدرن",
          meta_description: "مشاهده و خرید ا��واع پرده‌های مدرن، کلاسیک و تخصصی",
          meta_keywords: "محصولات پرده، فروش پرده، قیمت پرده",
          robots_directive: "index,follow",
          status: 'needs_attention',
          seo_score: 67,
          last_analyzed: "2024-01-19"
        }
      ]);

      setRedirects([
        {
          id: 1,
          source_url: "/old-products",
          target_url: "/products",
          redirect_type: '301',
          active: true,
          created_at: "2024-01-15"
        }
      ]);
    } catch (error) {
      console.error('Error loading SEO data:', error);
    } finally {
      setLoading(false);
    }
  };

  const seoStats = [
    { 
      title: "میانگین امتیاز SEO", 
      value: Math.round(pages.reduce((sum, page) => sum + page.seo_score, 0) / pages.length) || 0, 
      icon: TrendingUp, 
      color: "text-green-600",
      suffix: "/100"
    },
    { 
      title: "صفحات بهینه شده", 
      value: pages.filter(p => p.status === 'optimized').length, 
      icon: CheckCircle, 
      color: "text-green-600",
      suffix: `/${pages.length}`
    },
    { 
      title: "نیاز به بهبود", 
      value: pages.filter(p => p.status === 'needs_attention').length, 
      icon: AlertTriangle, 
      color: "text-orange-600",
      suffix: ""
    },
    { 
      title: "ریدایرکت‌های فعال", 
      value: redirects.filter(r => r.active).length, 
      icon: Link, 
      color: "text-blue-600",
      suffix: ""
    }
  ];

  const analyzePage = async (pageId: number) => {
    setAnalyzing(true);
    try {
      // Mock analysis
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setPages(pages.map(page => 
        page.id === pageId 
          ? { 
              ...page, 
              seo_score: Math.floor(Math.random() * 30) + 70,
              status: Math.random() > 0.5 ? 'optimized' : 'needs_attention',
              last_analyzed: new Date().toISOString().split('T')[0]
            }
          : page
      ));
      
      toast({
        title: "تحلیل کامل شد",
        description: "صفحه از نظر SEO تحلیل شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در تحلیل صفحه",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const generateSitemap = async () => {
    try {
      // Generate sitemap
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url>
    <loc>https://example.com${page.url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${page.url === '/' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>`;

      const blob = new Blob([sitemap], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sitemap.xml';
      a.click();
      URL.revokeObjectURL(url);

      toast({
        title: "موفق",
        description: "فایل sitemap.xml دانلود شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در تولید sitemap",
        variant: "destructive",
      });
    }
  };

  const exportRobotsTxt = () => {
    const blob = new Blob([settings.robots_txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'robots.txt';
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "موفق",
      description: "فایل robots.txt دانلود ش��",
    });
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      // Save to backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "موفق",
        description: "تنظیمات SEO ذخیره شد",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ذخیره تنظیمات",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimized': return 'text-green-600 bg-green-100';
      case 'needs_attention': return 'text-orange-600 bg-orange-100';
      case 'not_optimized': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
        <p className="persian">در حال بارگذاری اطلاعات SEO...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">مرکز مدیریت SEO</h2>
          <p className="text-muted-foreground persian">
            بهینه‌سازی کامل سایت برای موتورهای جستجو
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateSitemap} className="persian">
            <Download className="w-4 h-4 mr-2" />
            دانلود Sitemap
          </Button>
          <Button variant="outline" onClick={exportRobotsTxt} className="persian">
            <Download className="w-4 h-4 mr-2" />
            دانلود Robots.txt
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {seoStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground persian">
                    {stat.title}
                  </p>
                  <p className={`text-2xl font-bold persian ${stat.color}`}>
                    {stat.value}{stat.suffix}
                  </p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" className="persian">نمای کلی</TabsTrigger>
          <TabsTrigger value="pages" className="persian">صفحات</TabsTrigger>
          <TabsTrigger value="redirects" className="persian">ریدایرکت</TabsTrigger>
          <TabsTrigger value="schema" className="persian">Schema</TabsTrigger>
          <TabsTrigger value="performance" className="persian">عملکرد</TabsTrigger>
          <TabsTrigger value="settings" className="persian">تنظیمات</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="persian">تحلیل کلی SEO</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600 persian">85%</div>
                      <div className="text-sm text-muted-foreground persian">بهینه‌سازی کلی</div>
                      <Progress value={85} className="mt-2" />
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600 persian">92%</div>
                      <div className="text-sm text-muted-foreground persian">سرعت موبایل</div>
                      <Progress value={92} className="mt-2" />
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600 persian">78%</div>
                      <div className="text-sm text-muted-foreground persian">سرعت دسکتاپ</div>
                      <Progress value={78} className="mt-2" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="persian text-lg">نکات بهبود فوری</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <AlertTriangle className="w-4 h-4 text-orange-500" />
                            <span className="text-sm persian">اضافه کردن alt text به تصاویر</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <AlertTriangle className="w-4 h-4 text-orange-500" />
                            <span className="text-sm persian">بهینه‌سازی سرعت بارگذاری</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm persian">تنظیم meta description</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="persian text-lg">کلمات کلیدی برتر</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="persian">پرده مدرن</span>
                            <Badge variant="outline">رتبه 3</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="persian">پرده تاریک</span>
                            <Badge variant="outline">رتبه 7</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="persian">خرید پرده</span>
                            <Badge variant="outline">رتبه 12</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Pages Tab */}
        <TabsContent value="pages">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="persian">تحلیل صفحات</CardTitle>
              <Button 
                onClick={() => {
                  setSelectedPage({
                    id: 0,
                    url: "",
                    title: "",
                    meta_description: "",
                    meta_keywords: "",
                    robots_directive: "index,follow",
                    status: 'not_optimized',
                    seo_score: 0,
                    last_analyzed: ""
                  });
                  setIsPageDialogOpen(true);
                }}
                className="persian"
              >
                <Plus className="w-4 h-4 mr-2" />
                افزودن صفحه
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="persian text-right">URL</TableHead>
                    <TableHead className="persian text-right">عنوان</TableHead>
                    <TableHead className="persian text-right">امتیاز SEO</TableHead>
                    <TableHead className="persian text-right">وضعیت</TableHead>
                    <TableHead className="persian text-right">آخرین تحلیل</TableHead>
                    <TableHead className="persian text-right">عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pages.map((page) => (
                    <TableRow key={page.id}>
                      <TableCell className="font-mono">{page.url}</TableCell>
                      <TableCell className="persian max-w-xs truncate">{page.title}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${getScoreColor(page.seo_score)}`}>
                            {page.seo_score}
                          </span>
                          <Progress value={page.seo_score} className="w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`persian ${getStatusColor(page.status)}`}>
                          {page.status === 'optimized' ? 'بهینه شده' :
                           page.status === 'needs_attention' ? 'نیاز به بهبود' : 'بهینه نشده'}
                        </Badge>
                      </TableCell>
                      <TableCell className="persian">{page.last_analyzed || 'هیچ‌وقت'}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => analyzePage(page.id)}
                            disabled={analyzing}
                            title="تحلیل مجدد"
                          >
                            {analyzing ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <BarChart3 className="w-4 h-4" />
                            )}
                          </Button>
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
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Redirects Tab */}
        <TabsContent value="redirects">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="persian">مدیریت ریدایرکت‌ها</CardTitle>
              <Button 
                onClick={() => {
                  setSelectedRedirect({
                    id: 0,
                    source_url: "",
                    target_url: "",
                    redirect_type: '301',
                    active: true,
                    created_at: ""
                  });
                  setIsRedirectDialogOpen(true);
                }}
                className="persian"
              >
                <Plus className="w-4 h-4 mr-2" />
                ریدایرکت جدید
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="persian text-right">URL مبدا</TableHead>
                    <TableHead className="persian text-right">URL مقصد</TableHead>
                    <TableHead className="persian text-right">نوع</TableHead>
                    <TableHead className="persian text-right">وضعیت</TableHead>
                    <TableHead className="persian text-right">تاریخ ایجاد</TableHead>
                    <TableHead className="persian text-right">عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {redirects.map((redirect) => (
                    <TableRow key={redirect.id}>
                      <TableCell className="font-mono">{redirect.source_url}</TableCell>
                      <TableCell className="font-mono">{redirect.target_url}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{redirect.redirect_type}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={redirect.active ? "default" : "secondary"} className="persian">
                          {redirect.active ? "فعال" : "غیرفعال"}
                        </Badge>
                      </TableCell>
                      <TableCell className="persian">{redirect.created_at}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              setSelectedRedirect(redirect);
                              setIsRedirectDialogOpen(true);
                            }}
                            title="ویرایش"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schema Tab */}
        <TabsContent value="schema">
          <Card>
            <CardHeader>
              <CardTitle className="persian">مدیریت Schema Markup</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="persian text-lg">Schema های فعال</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="persian">Organization</span>
                          <Badge className="persian bg-green-100 text-green-800">فعال</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="persian">Product</span>
                          <Badge className="persian bg-green-100 text-green-800">فعال</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="persian">BreadcrumbList</span>
                          <Badge className="persian bg-orange-100 text-orange-800">در انتظار</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="persian">Review</span>
                          <Badge className="persian bg-gray-100 text-gray-800">غیرفعال</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="persian text-lg">Schema Generator</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <Select>
                          <SelectTrigger className="persian">
                            <SelectValue placeholder="انتخاب نوع Schema" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="organization" className="persian">Organization</SelectItem>
                            <SelectItem value="product" className="persian">Product</SelectItem>
                            <SelectItem value="article" className="persian">Article</SelectItem>
                            <SelectItem value="faq" className="persian">FAQ</SelectItem>
                            <SelectItem value="review" className="persian">Review</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button className="w-full persian">
                          <Code className="w-4 h-4 mr-2" />
                          تولید Schema
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="persian">Schema Testing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Textarea
                        placeholder="کد JSON-LD خود را اینجا قرار دهید..."
                        className="min-h-[200px] font-mono"
                      />
                      <div className="flex gap-2">
                        <Button variant="outline" className="persian">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          تست در Google
                        </Button>
                        <Button className="persian">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          اعتبارسنجی Schema
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle className="persian">تحلیل عملکرد و سرعت</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="persian text-lg flex items-center gap-2">
                        <Monitor className="w-5 h-5" />
                        عملکرد دسکتاپ
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="persian">Performance</span>
                          <span className="font-bold text-orange-600">78</span>
                        </div>
                        <Progress value={78} />
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="persian">First Contentful Paint</span>
                            <span>1.2s</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="persian">Largest Contentful Paint</span>
                            <span>2.1s</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="persian">Cumulative Layout Shift</span>
                            <span>0.08</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="persian text-lg flex items-center gap-2">
                        <Smartphone className="w-5 h-5" />
                        عملکرد موبایل
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="persian">Performance</span>
                          <span className="font-bold text-green-600">92</span>
                        </div>
                        <Progress value={92} />
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="persian">First Contentful Paint</span>
                            <span>0.9s</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="persian">Largest Contentful Paint</span>
                            <span>1.8s</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="persian">Cumulative Layout Shift</span>
                            <span>0.05</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="persian">پیشنهادات بهبود عملکرد</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
                        <div>
                          <h4 className="font-medium persian">بهینه‌سازی تصاویر</h4>
                          <p className="text-sm text-muted-foreground persian">
                            استفاده از فرمت WebP و فشرده‌سازی تصاویر می‌تواند سرعت را ۳۰% بهبود دهد
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
                        <div>
                          <h4 className="font-medium persian">کش کردن منابع</h4>
                          <p className="text-sm text-muted-foreground persian">
                            تنظیم Cache-Control headers برای CSS و JavaScript فایل‌ها
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3 border rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                        <div>
                          <h4 className="font-medium persian">کد مینیفای شده</h4>
                          <p className="text-sm text-muted-foreground persian">
                            فایل‌های CSS و JavaScript بطور خودکار فشرده می‌شوند
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="persian">تنظیمات ابزارهای وبمستر</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="googleAnalytics" className="persian">Google Analytics ID</Label>
                    <Input
                      id="googleAnalytics"
                      value={settings.google_analytics_id}
                      onChange={(e) => setSettings({...settings, google_analytics_id: e.target.value})}
                      placeholder="G-XXXXXXXXXX"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="googleTagManager" className="persian">Google Tag Manager ID</Label>
                    <Input
                      id="googleTagManager"
                      value={settings.google_tag_manager_id}
                      onChange={(e) => setSettings({...settings, google_tag_manager_id: e.target.value})}
                      placeholder="GTM-XXXXXXX"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="googleSearchConsole" className="persian">Google Search Console</Label>
                    <Input
                      id="googleSearchConsole"
                      value={settings.google_search_console_id}
                      onChange={(e) => setSettings({...settings, google_search_console_id: e.target.value})}
                      placeholder="google-site-verification=..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bingWebmaster" className="persian">Bing Webmaster Tools</Label>
                    <Input
                      id="bingWebmaster"
                      value={settings.bing_webmaster_id}
                      onChange={(e) => setSettings({...settings, bing_webmaster_id: e.target.value})}
                      placeholder="msvalidate.01=..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="persian">تنظیمات خودکارسازی</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="persian">تولید خودکار Sitemap</Label>
                      <Switch
                        checked={settings.sitemap_enabled}
                        onCheckedChange={(checked) => setSettings({...settings, sitemap_enabled: checked})}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">تولید خودکار Meta Tags</Label>
                      <Switch
                        checked={settings.auto_generate_meta}
                        onCheckedChange={(checked) => setSettings({...settings, auto_generate_meta: checked})}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">فعال‌سازی Schema Markup</Label>
                      <Switch
                        checked={settings.enable_schema_markup}
                        onCheckedChange={(checked) => setSettings({...settings, enable_schema_markup: checked})}
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="persian">فعال‌سازی Open Graph</Label>
                      <Switch
                        checked={settings.enable_open_graph}
                        onCheckedChange={(checked) => setSettings({...settings, enable_open_graph: checked})}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">فعال‌سازی Twitter Cards</Label>
                      <Switch
                        checked={settings.enable_twitter_cards}
                        onCheckedChange={(checked) => setSettings({...settings, enable_twitter_cards: checked})}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">بهینه‌سازی تصاویر</Label>
                      <Switch
                        checked={settings.image_optimization}
                        onCheckedChange={(checked) => setSettings({...settings, image_optimization: checked})}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="persian">ویرایش robots.txt</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Textarea
                    value={settings.robots_txt}
                    onChange={(e) => setSettings({...settings, robots_txt: e.target.value})}
                    className="min-h-[200px] font-mono"
                  />
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={exportRobotsTxt} className="persian">
                      <Download className="w-4 h-4 mr-2" />
                      دانلود
                    </Button>
                    <Button variant="outline" className="persian">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      تست کردن
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button onClick={handleSaveSettings} disabled={saving} className="persian">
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
        </TabsContent>
      </Tabs>

      {/* Page SEO Dialog */}
      <Dialog open={isPageDialogOpen} onOpenChange={setIsPageDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="persian">
              {selectedPage?.id === 0 ? "افزودن صفحه جدید" : "ویرایش SEO صفحه"}
            </DialogTitle>
          </DialogHeader>
          
          {selectedPage && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pageUrl" className="persian">URL صفحه</Label>
                  <Input
                    id="pageUrl"
                    value={selectedPage.url}
                    onChange={(e) => setSelectedPage({...selectedPage, url: e.target.value})}
                    placeholder="/products"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="persian">نوع Robots</Label>
                  <Select 
                    value={selectedPage.robots_directive} 
                    onValueChange={(value) => setSelectedPage({...selectedPage, robots_directive: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="index,follow">index,follow</SelectItem>
                      <SelectItem value="noindex,follow">noindex,follow</SelectItem>
                      <SelectItem value="index,nofollow">index,nofollow</SelectItem>
                      <SelectItem value="noindex,nofollow">noindex,nofollow</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pageTitle" className="persian">عنوان صفحه (Title Tag)</Label>
                <Input
                  id="pageTitle"
                  value={selectedPage.title}
                  onChange={(e) => setSelectedPage({...selectedPage, title: e.target.value})}
                  className="persian"
                />
                <p className="text-sm text-muted-foreground persian">
                  طول فعلی: {selectedPage.title.length} کاراکتر (توصیه: 50-60 کاراکتر)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription" className="persian">توضیحات (Meta Description)</Label>
                <Textarea
                  id="metaDescription"
                  value={selectedPage.meta_description}
                  onChange={(e) => setSelectedPage({...selectedPage, meta_description: e.target.value})}
                  className="persian"
                  rows={3}
                />
                <p className="text-sm text-muted-foreground persian">
                  طول فعلی: {selectedPage.meta_description.length} کاراکتر (توصیه: 150-160 کاراکتر)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaKeywords" className="persian">کلمات کلیدی</Label>
                <Input
                  id="metaKeywords"
                  value={selectedPage.meta_keywords}
                  onChange={(e) => setSelectedPage({...selectedPage, meta_keywords: e.target.value})}
                  className="persian"
                  placeholder="کلمات کلیدی را با کاما جدا کنید"
                />
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold persian">تنظیمات Open Graph</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ogTitle" className="persian">عنوان OG</Label>
                    <Input
                      id="ogTitle"
                      value={selectedPage.og_title || ""}
                      onChange={(e) => setSelectedPage({...selectedPage, og_title: e.target.value})}
                      className="persian"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ogImage" className="persian">تصویر OG</Label>
                    <Input
                      id="ogImage"
                      value={selectedPage.og_image || ""}
                      onChange={(e) => setSelectedPage({...selectedPage, og_image: e.target.value})}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ogDescription" className="persian">توضیحات OG</Label>
                  <Textarea
                    id="ogDescription"
                    value={selectedPage.og_description || ""}
                    onChange={(e) => setSelectedPage({...selectedPage, og_description: e.target.value})}
                    className="persian"
                    rows={2}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold persian">Schema Markup</h3>
                <Textarea
                  value={selectedPage.schema_markup || ""}
                  onChange={(e) => setSelectedPage({...selectedPage, schema_markup: e.target.value})}
                  className="font-mono"
                  rows={6}
                  placeholder='{"@context": "https://schema.org", "@type": "Product", ...}'
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsPageDialogOpen(false)}
                  className="persian"
                >
                  لغو
                </Button>
                <Button className="persian">
                  <Save className="w-4 h-4 mr-2" />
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

export default SEOManager;
