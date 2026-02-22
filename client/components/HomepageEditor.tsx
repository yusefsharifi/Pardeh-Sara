import { useState, useEffect } from "react";
import { 
  Save, Plus, Edit, Trash2, Upload, Image as ImageIcon, 
  Type, Layout, Palette, Settings, Eye, ArrowUp, ArrowDown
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import { contentApi, handleApiError } from "@/lib/api";

interface SlideContent {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  cta: string;
  accent: string;
  order: number;
  active: boolean;
}

interface SectionContent {
  id: string;
  type: 'hero' | 'categories' | 'features' | 'testimonials' | 'cta';
  title: string;
  subtitle?: string;
  content: any;
  order: number;
  active: boolean;
}

const HomepageEditor = () => {
  const [slides, setSlides] = useState<SlideContent[]>([]);
  const [sections, setSections] = useState<SectionContent[]>([]);
  const [selectedSlide, setSelectedSlide] = useState<SlideContent | null>(null);
  const [selectedSection, setSelectedSection] = useState<SectionContent | null>(null);
  const [isSlideDialogOpen, setIsSlideDialogOpen] = useState(false);
  const [isSectionDialogOpen, setIsSectionDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("slides");

  // Load existing content
  useEffect(() => {
    loadHomepageContent();
  }, []);

  const loadHomepageContent = async () => {
    try {
      const response = await contentApi.getHomepageContent();
      if (response.data && response.data.length > 0) {
        const slidesData = response.data.filter((item: any) => item.type === 'slide');
        const sectionsData = response.data.filter((item: any) => item.type === 'section');

        setSlides(slidesData.map((item: any) => ({
          id: item.id,
          title: item.title || '',
          subtitle: item.subtitle || '',
          image: item.image_url || '',
          cta: item.cta_text || '',
          accent: item.accent_color || 'from-purple-600 to-blue-600',
          order: item.order_index || 1,
          active: item.active
        })));

        setSections(sectionsData.map((item: any) => ({
          id: item.id.toString(),
          type: item.type,
          title: item.title || '',
          subtitle: item.subtitle || '',
          content: item.content ? JSON.parse(item.content) : {},
          order: item.order_index || 1,
          active: item.active
        })));
        return;
      }
    } catch (error) {
      console.error('Error loading homepage content:', error);
    }

    // Fallback to mock data
    const mockSlides: SlideContent[] = [
      {
        id: 1,
        title: "پرده‌های تاریک برای خواب بهتر",
        subtitle: "کنترل کامل نور و حریم خصوصی",
        image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        cta: "کشف کالکشن",
        accent: "from-purple-600 to-blue-600",
        order: 1,
        active: true
      },
      {
        id: 2,
        title: "پرده‌های شفاف و مدرن",
        subtitle: "نور طبیعی با طراحی زیبا",
        image: "https://images.unsplash.com/photo-1631889993959-41b4802bea8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        cta: "خرید فوری",
        accent: "from-emerald-600 to-teal-600",
        order: 2,
        active: true
      }
    ];

    const mockSections: SectionContent[] = [
      {
        id: "hero",
        type: "hero",
        title: "Hero Section",
        content: { slides: mockSlides },
        order: 1,
        active: true
      },
      {
        id: "categories",
        type: "categories",
        title: "دسته‌بندی محصولات",
        subtitle: "انتخاب کنید از میان بهترین کالکشن‌های پرده",
        content: {},
        order: 2,
        active: true
      }
    ];

    setSlides(mockSlides);
    setSections(mockSections);
  };

  const handleSaveSlide = async () => {
    if (!selectedSlide) return;

    try {
      const slideData = {
        type: 'slide',
        title: selectedSlide.title,
        subtitle: selectedSlide.subtitle,
        image_url: selectedSlide.image,
        cta_text: selectedSlide.cta,
        accent_color: selectedSlide.accent,
        order_index: selectedSlide.order,
        active: selectedSlide.active
      };

      if (selectedSlide.id === 0) {
        await contentApi.createHomepageContent(slideData);
      } else {
        await contentApi.updateHomepageContent(selectedSlide.id, slideData);
      }

      await loadHomepageContent();
      setIsSlideDialogOpen(false);
      setSelectedSlide(null);

      toast({
        title: "موفق",
        description: "اسلاید ذخیره شد",
      });
    } catch (error) {
      console.error('Error saving slide:', error);
      toast({
        title: "خطا",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const handleDeleteSlide = (slideId: number) => {
    if (!confirm("آیا از حذف این اسلاید اطمینان دارید؟")) return;
    
    setSlides(slides.filter(slide => slide.id !== slideId));
    toast({
      title: "موفق",
      description: "اسلاید حذف شد",
    });
  };

  const handleMoveSlide = (slideId: number, direction: 'up' | 'down') => {
    const slideIndex = slides.findIndex(slide => slide.id === slideId);
    if (slideIndex === -1) return;

    const newSlides = [...slides];
    const targetIndex = direction === 'up' ? slideIndex - 1 : slideIndex + 1;
    
    if (targetIndex >= 0 && targetIndex < slides.length) {
      [newSlides[slideIndex], newSlides[targetIndex]] = [newSlides[targetIndex], newSlides[slideIndex]];
      
      // Update order
      newSlides.forEach((slide, index) => {
        slide.order = index + 1;
      });
      
      setSlides(newSlides);
    }
  };

  const handleToggleSlideActive = (slideId: number) => {
    setSlides(slides.map(slide => 
      slide.id === slideId 
        ? { ...slide, active: !slide.active }
        : slide
    ));
  };

  const accentOptions = [
    { value: "from-purple-600 to-blue-600", label: "بنفش به آبی", color: "bg-gradient-to-r from-purple-600 to-blue-600" },
    { value: "from-emerald-600 to-teal-600", label: "سبز به فیروزه‌ای", color: "bg-gradient-to-r from-emerald-600 to-teal-600" },
    { value: "from-orange-600 to-red-600", label: "نارنجی به قرمز", color: "bg-gradient-to-r from-orange-600 to-red-600" },
    { value: "from-pink-600 to-rose-600", label: "صورتی به گلابی", color: "bg-gradient-to-r from-pink-600 to-rose-600" },
    { value: "from-blue-600 to-cyan-600", label: "آبی به فیروزه‌ای", color: "bg-gradient-to-r from-blue-600 to-cyan-600" }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">مدیریت محتوای صفحه اصلی</h2>
          <p className="text-muted-foreground persian">
            ویرایش و مدیریت محتوای صفحه اصلی سایت
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="persian">
            <Eye className="w-4 h-4 mr-2" />
            پیش‌نمایش
          </Button>
          <Button className="persian">
            <Save className="w-4 h-4 mr-2" />
            ذخیره تغییرات
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="slides" className="persian">اسلایدر اصلی</TabsTrigger>
          <TabsTrigger value="sections" className="persian">بخش‌های صفحه</TabsTrigger>
          <TabsTrigger value="settings" className="persian">تنظیمات</TabsTrigger>
        </TabsList>

        {/* Slides Management */}
        <TabsContent value="slides">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="persian">مدیریت اسلایدها</CardTitle>
              <Dialog open={isSlideDialogOpen} onOpenChange={setIsSlideDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={() => {
                      setSelectedSlide({
                        id: 0,
                        title: "",
                        subtitle: "",
                        image: "",
                        cta: "",
                        accent: "from-purple-600 to-blue-600",
                        order: slides.length + 1,
                        active: true
                      });
                    }}
                    className="persian"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    اسلاید جدید
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="persian">
                      {selectedSlide?.id === 0 ? "افزودن اسلاید جدید" : "ویرایش اسلاید"}
                    </DialogTitle>
                  </DialogHeader>
                  
                  {selectedSlide && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="title" className="persian">عنوان</Label>
                          <Input
                            id="title"
                            value={selectedSlide.title}
                            onChange={(e) => setSelectedSlide({
                              ...selectedSlide,
                              title: e.target.value
                            })}
                            className="persian"
                          />
                        </div>
                        <div>
                          <Label htmlFor="cta" className="persian">متن دکمه</Label>
                          <Input
                            id="cta"
                            value={selectedSlide.cta}
                            onChange={(e) => setSelectedSlide({
                              ...selectedSlide,
                              cta: e.target.value
                            })}
                            className="persian"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="subtitle" className="persian">��یرعنوان</Label>
                        <Textarea
                          id="subtitle"
                          value={selectedSlide.subtitle}
                          onChange={(e) => setSelectedSlide({
                            ...selectedSlide,
                            subtitle: e.target.value
                          })}
                          className="persian"
                          rows={2}
                        />
                      </div>

                      <div>
                        <Label htmlFor="image" className="persian">تصویر (URL)</Label>
                        <Input
                          id="image"
                          value={selectedSlide.image}
                          onChange={(e) => setSelectedSlide({
                            ...selectedSlide,
                            image: e.target.value
                          })}
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>

                      <div>
                        <Label className="persian">رنگ‌بندی</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {accentOptions.map((option) => (
                            <button
                              key={option.value}
                              onClick={() => setSelectedSlide({
                                ...selectedSlide,
                                accent: option.value
                              })}
                              className={`p-3 rounded-lg border-2 transition-all ${
                                selectedSlide.accent === option.value 
                                  ? 'border-primary' 
                                  : 'border-gray-200'
                              }`}
                            >
                              <div className={`w-full h-8 rounded ${option.color} mb-2`} />
                              <span className="text-sm persian">{option.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-4">
                        <Button 
                          variant="outline" 
                          onClick={() => setIsSlideDialogOpen(false)}
                          className="persian"
                        >
                          لغو
                        </Button>
                        <Button onClick={handleSaveSlide} className="persian">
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
                {slides.map((slide, index) => (
                  <Card key={slide.id} className={`${slide.active ? '' : 'opacity-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="relative w-24 h-16 bg-gray-200 rounded-lg overflow-hidden">
                          {slide.image && (
                            <img 
                              src={slide.image} 
                              alt={slide.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                          <div className={`absolute inset-0 bg-gradient-to-r ${slide.accent} opacity-60`} />
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="font-semibold persian">{slide.title}</h3>
                          <p className="text-sm text-muted-foreground persian">{slide.subtitle}</p>
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded persian">
                            ترتیب: {slide.order}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleMoveSlide(slide.id, 'up')}
                            disabled={index === 0}
                          >
                            <ArrowUp className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleMoveSlide(slide.id, 'down')}
                            disabled={index === slides.length - 1}
                          >
                            <ArrowDown className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setSelectedSlide(slide);
                              setIsSlideDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleToggleSlideActive(slide.id)}
                          >
                            <Eye className={`w-4 h-4 ${slide.active ? 'text-green-600' : 'text-gray-400'}`} />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDeleteSlide(slide.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {slides.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="persian">هنوز اسلایدی اضافه نشده است</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sections Management */}
        <TabsContent value="sections">
          <Card>
            <CardHeader>
              <CardTitle className="persian">مدیریت بخش‌های صفحه</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sections.map((section) => (
                  <Card key={section.id} className={`${section.active ? '' : 'opacity-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold persian">{section.title}</h3>
                          <p className="text-sm text-muted-foreground persian">
                            نوع: {section.type}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="icon">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => {
                              setSections(sections.map(s => 
                                s.id === section.id 
                                  ? { ...s, active: !s.active }
                                  : s
                              ));
                            }}
                          >
                            <Eye className={`w-4 h-4 ${section.active ? 'text-green-600' : 'text-gray-400'}`} />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="persian">تنظیمات عمومی</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="persian">رنگ‌بندی کلی سایت</Label>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    {accentOptions.slice(0, 3).map((option) => (
                      <Card key={option.value} className="p-4 cursor-pointer hover:shadow-md transition-shadow">
                        <div className={`w-full h-12 rounded ${option.color} mb-2`} />
                        <span className="text-sm persian">{option.label}</span>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HomepageEditor;
