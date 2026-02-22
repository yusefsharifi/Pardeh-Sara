import { Camera, Image, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const Gallery = () => {
  const sampleProjects = [
    {
      id: 1,
      title: "ویلای مدرن شمال تهران",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      category: "ویلا"
    },
    {
      id: 2,
      title: "آپارتمان لوکس ولنجک",
      image: "https://images.unsplash.com/photo-1631889993959-41b4802bea8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      category: "آپارتمان"
    },
    {
      id: 3,
      title: "دفتر کار شرکتی",
      image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      category: "اداری"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-muted/50 py-16">
        <div className="container text-center">
          <h1 className="text-4xl font-bold mb-4 persian">گالری پروژه‌ها</h1>
          <p className="text-xl text-muted-foreground persian">
            نمونه‌ای از کارهای انجام شده توسط تیم ما
          </p>
        </div>
      </div>

      {/* Placeholder Content */}
      <div className="container py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-muted/20 rounded-lg p-12 mb-8">
            <Camera className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
            <h2 className="text-2xl font-semibold mb-4 persian">
              گالری در حال تکمیل است
            </h2>
            <p className="text-muted-foreground mb-8 persian">
              بزودی تصاویر با کیفیت از پروژه‌های انجام شده را در این بخش خواهید دید.
              شامل تصاویر قبل و بعد، ویدیوهای نصب، و جزئیات هر پروژه.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {sampleProjects.map((project) => (
                <Card key={project.id} className="overflow-hidden">
                  <div className="relative h-48">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <Button variant="secondary" size="sm">
                        <Play className="w-4 h-4 mr-2" />
                        مشاهده
                      </Button>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold persian">{project.title}</h3>
                    <p className="text-sm text-muted-foreground persian">{project.category}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold persian">قابلیت‌های در حال توسعه:</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Image className="w-4 h-4" />
                  <span className="persian">گالری تصاویر HD</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Play className="w-4 h-4" />
                  <span className="persian">ویدیوهای نصب</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Camera className="w-4 h-4" />
                  <span className="persian">تصاویر ۳۶۰ درجه</span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-muted-foreground persian">
            برای مشاهده نمونه کارهای بیشتر و دریافت الهام برای پروژه شما، با ما تماس بگیرید.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Gallery;
