import { useState, useEffect } from "react";
import { 
  Languages, Plus, Edit, Trash2, Save, Globe, Copy, 
  Search, Filter, Check, X, Upload, Download, Loader2,
  Flag, BookOpen, FileText, MessageSquare, Settings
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

interface Language {
  code: string;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  flag: string;
  isDefault: boolean;
  isActive: boolean;
  completionPercentage: number;
}

interface TranslationKey {
  id: string;
  key: string;
  context: string;
  category: 'ui' | 'content' | 'product' | 'error' | 'email';
  translations: Record<string, string>;
  isCompleted: Record<string, boolean>;
  lastUpdated: string;
}

interface ContentTranslation {
  id: number;
  type: 'product' | 'category' | 'page' | 'slide';
  originalId: number;
  language: string;
  title: string;
  description: string;
  content?: string;
  seoTitle?: string;
  seoDescription?: string;
  status: 'draft' | 'published' | 'needs_review';
  lastUpdated: string;
}

const MultiLanguageManager = () => {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [translationKeys, setTranslationKeys] = useState<TranslationKey[]>([]);
  const [contentTranslations, setContentTranslations] = useState<ContentTranslation[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const [selectedTranslation, setSelectedTranslation] = useState<TranslationKey | null>(null);
  const [isLanguageDialogOpen, setIsLanguageDialogOpen] = useState(false);
  const [isTranslationDialogOpen, setIsTranslationDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("languages");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadLanguages();
    loadTranslationKeys();
    loadContentTranslations();
  }, []);

  const loadLanguages = () => {
    const mockLanguages: Language[] = [
      {
        code: 'fa',
        name: 'Persian',
        nativeName: 'فارسی',
        direction: 'rtl',
        flag: '🇮🇷',
        isDefault: true,
        isActive: true,
        completionPercentage: 100
      },
      {
        code: 'en',
        name: 'English',
        nativeName: 'English',
        direction: 'ltr',
        flag: '🇺🇸',
        isDefault: false,
        isActive: true,
        completionPercentage: 85
      },
      {
        code: 'ar',
        name: 'Arabic',
        nativeName: 'العربية',
        direction: 'rtl',
        flag: '🇸🇦',
        isDefault: false,
        isActive: false,
        completionPercentage: 45
      }
    ];
    setLanguages(mockLanguages);
  };

  const loadTranslationKeys = () => {
    const mockKeys: TranslationKey[] = [
      {
        id: '1',
        key: 'nav.home',
        context: 'Navigation menu - Home link',
        category: 'ui',
        translations: {
          fa: 'خانه',
          en: 'Home',
          ar: 'الرئيسية'
        },
        isCompleted: {
          fa: true,
          en: true,
          ar: false
        },
        lastUpdated: '2024-01-20'
      },
      {
        id: '2',
        key: 'nav.products',
        context: 'Navigation menu - Products link',
        category: 'ui',
        translations: {
          fa: 'محصولات',
          en: 'Products',
          ar: 'المنتجات'
        },
        isCompleted: {
          fa: true,
          en: true,
          ar: true
        },
        lastUpdated: '2024-01-20'
      },
      {
        id: '3',
        key: 'product.add_to_cart',
        context: 'Button text for adding product to cart',
        category: 'product',
        translations: {
          fa: 'افزودن به سبد خرید',
          en: 'Add to Cart',
          ar: ''
        },
        isCompleted: {
          fa: true,
          en: true,
          ar: false
        },
        lastUpdated: '2024-01-19'
      },
      {
        id: '4',
        key: 'email.welcome_subject',
        context: 'Subject line for welcome email',
        category: 'email',
        translations: {
          fa: 'خوش آمدید به فروشگاه پرده‌های مدرن',
          en: 'Welcome to Modern Curtains Store',
          ar: ''
        },
        isCompleted: {
          fa: true,
          en: true,
          ar: false
        },
        lastUpdated: '2024-01-18'
      }
    ];
    setTranslationKeys(mockKeys);
  };

  const loadContentTranslations = () => {
    const mockContent: ContentTranslation[] = [
      {
        id: 1,
        type: 'product',
        originalId: 1,
        language: 'en',
        title: 'Premium Blackout Curtains',
        description: 'High-quality blackout curtains for perfect sleep',
        status: 'published',
        lastUpdated: '2024-01-20'
      },
      {
        id: 2,
        type: 'page',
        originalId: 1,
        language: 'en',
        title: 'About Us',
        description: 'Learn about our curtain store',
        content: 'We have been designing and manufacturing quality curtains for over 10 years...',
        seoTitle: 'About Us - Modern Curtains Store',
        seoDescription: 'Learn about Modern Curtains Store and our history',
        status: 'published',
        lastUpdated: '2024-01-19'
      }
    ];
    setContentTranslations(mockContent);
  };

  const availableLanguages = [
    { code: 'fa', name: 'فارسی', nativeName: 'Persian', flag: '🇮🇷' },
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', nativeName: 'Arabic', flag: '🇸🇦' },
    { code: 'fr', name: 'Français', nativeName: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', nativeName: 'German', flag: '🇩🇪' },
    { code: 'es', name: 'Español', nativeName: 'Spanish', flag: '🇪🇸' },
    { code: 'tr', name: 'Türkçe', nativeName: 'Turkish', flag: '🇹🇷' },
    { code: 'ru', name: 'Русский', nativeName: 'Russian', flag: '🇷🇺' },
    { code: 'zh', name: '中文', nativeName: 'Chinese', flag: '🇨🇳' },
    { code: 'ja', name: '日本語', nativeName: 'Japanese', flag: '🇯🇵' }
  ];

  const categories = [
    { value: 'all', label: 'همه دسته‌ها' },
    { value: 'ui', label: 'رابط کاربری' },
    { value: 'content', label: 'محتوا' },
    { value: 'product', label: 'محصولات' },
    { value: 'error', label: 'پیام‌های خطا' },
    { value: 'email', label: 'ایمیل‌ها' }
  ];

  const filteredTranslationKeys = translationKeys.filter(key => {
    const matchesSearch = key.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         key.context.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         Object.values(key.translations).some(t => 
                           t.toLowerCase().includes(searchTerm.toLowerCase())
                         );
    const matchesCategory = categoryFilter === 'all' || key.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleSaveLanguage = () => {
    if (!selectedLanguage) return;

    if (selectedLanguage.code === '') {
      // Add new language
      const newLanguage = {
        ...selectedLanguage,
        completionPercentage: 0
      };
      setLanguages([...languages, newLanguage]);
    } else {
      // Update existing language
      setLanguages(languages.map(lang => 
        lang.code === selectedLanguage.code ? selectedLanguage : lang
      ));
    }

    setIsLanguageDialogOpen(false);
    setSelectedLanguage(null);
    
    toast({
      title: "موفق",
      description: "زبان ذخیره شد",
    });
  };

  const handleSaveTranslation = () => {
    if (!selectedTranslation) return;

    if (selectedTranslation.id === '0') {
      // Add new translation key
      const newTranslation = {
        ...selectedTranslation,
        id: Date.now().toString(),
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      setTranslationKeys([...translationKeys, newTranslation]);
    } else {
      // Update existing translation
      setTranslationKeys(translationKeys.map(key => 
        key.id === selectedTranslation.id ? {
          ...selectedTranslation,
          lastUpdated: new Date().toISOString().split('T')[0]
        } : key
      ));
    }

    setIsTranslationDialogOpen(false);
    setSelectedTranslation(null);
    
    toast({
      title: "موفق",
      description: "ترجمه ذخیره شد",
    });
  };

  const handleToggleLanguage = (code: string) => {
    setLanguages(languages.map(lang => 
      lang.code === code ? { ...lang, isActive: !lang.isActive } : lang
    ));
  };

  const handleSetDefaultLanguage = (code: string) => {
    setLanguages(languages.map(lang => ({
      ...lang,
      isDefault: lang.code === code
    })));
  };

  const calculateOverallProgress = () => {
    const activeLanguages = languages.filter(lang => lang.isActive && !lang.isDefault);
    if (activeLanguages.length === 0) return 100;
    
    const totalProgress = activeLanguages.reduce((sum, lang) => sum + lang.completionPercentage, 0);
    return Math.round(totalProgress / activeLanguages.length);
  };

  const exportTranslations = () => {
    const data = {
      languages,
      translationKeys,
      contentTranslations,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'translations-export.json';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "موفق",
      description: "ترجمه‌ها صادر شد",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">مدیریت چندزبانگی</h2>
          <p className="text-muted-foreground persian">
            مدیریت زبان‌ها و ترجمه‌های سایت
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportTranslations} className="persian">
            <Download className="w-4 h-4 mr-2" />
            خروجی ترجمه‌ها
          </Button>
          <Button variant="outline" className="persian">
            <Upload className="w-4 h-4 mr-2" />
            وارد کردن ترجمه‌ها
          </Button>
        </div>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold persian">پیشرفت کلی ترجمه</h3>
            <span className="text-2xl font-bold persian">{calculateOverallProgress()}%</span>
          </div>
          <Progress value={calculateOverallProgress()} className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold persian">{languages.filter(l => l.isActive).length}</div>
              <div className="text-sm text-muted-foreground persian">زبان فعال</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold persian">{translationKeys.length}</div>
              <div className="text-sm text-muted-foreground persian">کلید ترجمه</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold persian">{contentTranslations.length}</div>
              <div className="text-sm text-muted-foreground persian">محتوای ترجمه شده</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="languages" className="persian">زبان‌ها</TabsTrigger>
          <TabsTrigger value="translations" className="persian">ترجمه‌ها</TabsTrigger>
          <TabsTrigger value="content" className="persian">محتوا</TabsTrigger>
          <TabsTrigger value="settings" className="persian">تنظیمات</TabsTrigger>
        </TabsList>

        {/* Languages Tab */}
        <TabsContent value="languages">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="persian">مدیریت زبان‌ها</CardTitle>
              <Dialog open={isLanguageDialogOpen} onOpenChange={setIsLanguageDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={() => {
                      setSelectedLanguage({
                        code: '',
                        name: '',
                        nativeName: '',
                        direction: 'ltr',
                        flag: '',
                        isDefault: false,
                        isActive: true,
                        completionPercentage: 0
                      });
                    }}
                    className="persian"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    افزودن زبان
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="persian">
                      {selectedLanguage?.code === '' ? "افزودن زبان جدید" : "ویرایش زبان"}
                    </DialogTitle>
                  </DialogHeader>
                  
                  {selectedLanguage && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="persian">انتخاب زبان</Label>
                        <Select 
                          value={selectedLanguage.code} 
                          onValueChange={(value) => {
                            const lang = availableLanguages.find(l => l.code === value);
                            if (lang) {
                              setSelectedLanguage({
                                ...selectedLanguage,
                                code: lang.code,
                                name: lang.name,
                                nativeName: lang.nativeName,
                                flag: lang.flag
                              });
                            }
                          }}
                        >
                          <SelectTrigger className="persian">
                            <SelectValue placeholder="انتخاب کنید" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableLanguages
                              .filter(lang => !languages.some(l => l.code === lang.code))
                              .map((lang) => (
                              <SelectItem key={lang.code} value={lang.code} className="persian">
                                {lang.flag} {lang.nativeName} ({lang.name})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="persian">جهت نوشتار</Label>
                        <Select 
                          value={selectedLanguage.direction} 
                          onValueChange={(value: 'ltr' | 'rtl') => setSelectedLanguage({
                            ...selectedLanguage, 
                            direction: value
                          })}
                        >
                          <SelectTrigger className="persian">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ltr" className="persian">چپ به راست (LTR)</SelectItem>
                            <SelectItem value="rtl" className="persian">راست به چپ (RTL)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={selectedLanguage.isActive}
                          onCheckedChange={(checked) => setSelectedLanguage({
                            ...selectedLanguage,
                            isActive: checked
                          })}
                        />
                        <Label className="persian">فعال</Label>
                      </div>

                      <div className="flex justify-end gap-2 pt-4">
                        <Button 
                          variant="outline" 
                          onClick={() => setIsLanguageDialogOpen(false)}
                          className="persian"
                        >
                          لغو
                        </Button>
                        <Button onClick={handleSaveLanguage} className="persian">
                          ذخیره
                        </Button>
                      </div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {languages.map((language) => (
                  <Card key={language.code} className={`${language.isActive ? '' : 'opacity-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-2xl">{language.flag}</span>
                          <div>
                            <h3 className="font-semibold">
                              {language.nativeName} ({language.name})
                            </h3>
                            <div className="flex gap-2 mt-1">
                              {language.isDefault && (
                                <Badge variant="default" className="persian">پیش‌فرض</Badge>
                              )}
                              <Badge variant={language.isActive ? "default" : "secondary"} className="persian">
                                {language.isActive ? "فعال" : "غیرفعال"}
                              </Badge>
                              <Badge variant="outline" className="persian">
                                {language.direction.toUpperCase()}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-sm font-semibold persian">
                              {language.completionPercentage}%
                            </div>
                            <Progress value={language.completionPercentage} className="w-16" />
                          </div>
                          
                          <div className="flex gap-2">
                            {!language.isDefault && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleSetDefaultLanguage(language.code)}
                                className="persian"
                              >
                                پیش‌فرض
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleToggleLanguage(language.code)}
                              className="persian"
                            >
                              {language.isActive ? "غیرفعال" : "فعال"}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setSelectedLanguage(language);
                                setIsLanguageDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Translations Tab */}
        <TabsContent value="translations">
          <div className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="جستجو در ترجمه‌ها..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pr-10 persian"
                      />
                    </div>
                    
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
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

                  <Dialog open={isTranslationDialogOpen} onOpenChange={setIsTranslationDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        onClick={() => {
                          setSelectedTranslation({
                            id: '0',
                            key: '',
                            context: '',
                            category: 'ui',
                            translations: {},
                            isCompleted: {},
                            lastUpdated: ''
                          });
                        }}
                        className="persian"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        کلید ترجمه جدید
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="persian">
                          {selectedTranslation?.id === '0' ? "افزودن کلید ترجمه جدید" : "ویرایش ترجمه"}
                        </DialogTitle>
                      </DialogHeader>
                      
                      {selectedTranslation && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="key" className="persian">کلید ترجمه</Label>
                              <Input
                                id="key"
                                value={selectedTranslation.key}
                                onChange={(e) => setSelectedTranslation({
                                  ...selectedTranslation,
                                  key: e.target.value
                                })}
                                placeholder="nav.home"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="persian">دسته‌بندی</Label>
                              <Select 
                                value={selectedTranslation.category} 
                                onValueChange={(value: any) => setSelectedTranslation({
                                  ...selectedTranslation, 
                                  category: value
                                })}
                              >
                                <SelectTrigger className="persian">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {categories.slice(1).map((category) => (
                                    <SelectItem key={category.value} value={category.value} className="persian">
                                      {category.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="context" className="persian">توضیحات</Label>
                            <Textarea
                              id="context"
                              value={selectedTranslation.context}
                              onChange={(e) => setSelectedTranslation({
                                ...selectedTranslation,
                                context: e.target.value
                              })}
                              className="persian"
                              placeholder="توضیح مختصری از کاربرد این ترجمه"
                              rows={2}
                            />
                          </div>

                          <div className="space-y-4">
                            <Label className="persian">ترجمه‌ها</Label>
                            {languages.filter(lang => lang.isActive).map((language) => (
                              <div key={language.code} className="space-y-2">
                                <Label className="persian flex items-center gap-2">
                                  {language.flag} {language.nativeName}
                                  {language.isDefault && <Badge className="persian">پیش‌فرض</Badge>}
                                </Label>
                                <Input
                                  value={selectedTranslation.translations[language.code] || ''}
                                  onChange={(e) => setSelectedTranslation({
                                    ...selectedTranslation,
                                    translations: {
                                      ...selectedTranslation.translations,
                                      [language.code]: e.target.value
                                    }
                                  })}
                                  className={language.direction === 'rtl' ? 'persian' : 'ltr'}
                                  placeholder={`ترجمه ${language.nativeName}`}
                                />
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-end gap-2 pt-4">
                            <Button 
                              variant="outline" 
                              onClick={() => setIsTranslationDialogOpen(false)}
                              className="persian"
                            >
                              لغو
                            </Button>
                            <Button onClick={handleSaveTranslation} className="persian">
                              ذخیره
                            </Button>
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            {/* Translations Table */}
            <Card>
              <CardHeader>
                <CardTitle className="persian">لیست ترجمه‌ها ({filteredTranslationKeys.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="persian text-right">کلید</TableHead>
                        <TableHead className="persian text-right">دسته‌بندی</TableHead>
                        <TableHead className="persian text-right">ترجمه‌ها</TableHead>
                        <TableHead className="persian text-right">وضعیت</TableHead>
                        <TableHead className="persian text-right">عملیات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTranslationKeys.map((key) => (
                        <TableRow key={key.id}>
                          <TableCell className="font-medium">
                            <div>
                              <div>{key.key}</div>
                              <div className="text-sm text-muted-foreground persian">{key.context}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="persian">
                              {categories.find(c => c.value === key.category)?.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {languages.filter(lang => lang.isActive).map((language) => (
                                <div key={language.code} className="flex items-center gap-2">
                                  <span className="text-xs">{language.flag}</span>
                                  <span className={`text-sm ${language.direction === 'rtl' ? 'persian' : ''}`}>
                                    {key.translations[language.code] || (
                                      <span className="text-muted-foreground italic">ترجمه نشده</span>
                                    )}
                                  </span>
                                  {key.isCompleted[language.code] ? (
                                    <Check className="w-3 h-3 text-green-500" />
                                  ) : (
                                    <X className="w-3 h-3 text-red-500" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {(() => {
                                const activeLanguages = languages.filter(lang => lang.isActive);
                                const completedCount = activeLanguages.filter(lang => key.isCompleted[lang.code]).length;
                                const percentage = Math.round((completedCount / activeLanguages.length) * 100);
                                
                                return (
                                  <div className="flex items-center gap-2">
                                    <Progress value={percentage} className="w-16" />
                                    <span className="text-xs persian">{percentage}%</span>
                                  </div>
                                );
                              })()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  setSelectedTranslation(key);
                                  setIsTranslationDialogOpen(true);
                                }}
                                title="ویرایش"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                title="کپی"
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  if (confirm("آیا از حذف این ترجمه اطمینان دارید؟")) {
                                    setTranslationKeys(translationKeys.filter(t => t.id !== key.id));
                                  }
                                }}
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
        </TabsContent>

        {/* Content Translation Tab */}
        <TabsContent value="content">
          <Card>
            <CardHeader>
              <CardTitle className="persian">ترجمه محتوا</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="persian">این بخش برای ترجمه محتوای محصولات و صفحات در حال توسعه است</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="persian">تنظیمات چندزبانگی</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold persian">تنظیمات عمومی</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="persian">تشخیص خودکار زبان از مرورگر</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">نمایش انتخابگر زبان در هدر</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">استفاده از ترجمه خودکار برای کلیدهای جدید</Label>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">فعال‌سازی RTL برای زبان‌های راست به چپ</Label>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold persian">تنظیمات سئو</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="persian">استفاده از hreflang tags</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="persian">تولید sitemap جداگانه برای هر زبان</Label>
                      <Switch />
                    </div>
                  </div>
                </div>

                <Button className="persian">
                  <Save className="w-4 h-4 mr-2" />
                  ذخیره تنظیمات
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MultiLanguageManager;
