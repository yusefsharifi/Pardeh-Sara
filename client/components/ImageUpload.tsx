import { useState, useRef } from "react";
import { Upload, X, ImageIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  className?: string;
}

const ImageUpload = ({ images, onImagesChange, maxImages = 5, className }: ImageUploadProps) => {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const remainingSlots = maxImages - images.length;
    
    if (fileArray.length > remainingSlots) {
      toast({
        title: "تعداد تصاویر زیاد است",
        description: `حداکثر ${maxImages} تصویر مجاز است`,
        variant: "destructive",
      });
      return;
    }

    // Validate file types and sizes
    const validFiles = fileArray.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "فرمت نامعتبر",
          description: `فایل ${file.name} یک تصویر نیست`,
          variant: "destructive",
        });
        return false;
      }
      
      if (file.size > 5 * 1024 * 1024) { // 5MB
        toast({
          title: "حجم زیاد",
          description: `حجم ${file.name} بیش از ۵ مگابایت است`,
          variant: "destructive",
        });
        return false;
      }
      
      return true;
    });

    // Convert files to data URLs (in production, upload to server)
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImage = e.target?.result as string;
        onImagesChange([...images, newImage]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    const newImages = [...images];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    onImagesChange(newImages);
  };

  return (
    <div className={className}>
      <div className="space-y-4">
        {/* Upload Area */}
        <Card
          className={`relative border-2 border-dashed transition-colors cursor-pointer ${
            dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-muted-foreground/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <CardContent className="p-8 text-center">
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-medium persian">تصاویر محصول را اپلود کنید</h3>
                <p className="text-sm text-muted-foreground persian mt-1">
                  یا فایل‌ها را اینجا بکشید و رها کنید
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="persian">JPG، PNG یا WebP</span>
                <span>•</span>
                <span className="persian">حداکثر ۵ مگابایت</span>
                <span>•</span>
                <span className="persian">تا {maxImages} تصویر</span>
              </div>
            </div>
          </CardContent>
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
          />
        </Card>

        {/* Image Preview Grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <Card key={index} className="relative group overflow-hidden">
                <CardContent className="p-2">
                  <div className="relative aspect-square">
                    <img
                      src={image}
                      alt={`Product ${index + 1}`}
                      className="w-full h-full object-cover rounded-md"
                    />
                    
                    {/* Primary Badge */}
                    {index === 0 && (
                      <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-md persian">
                        اصلی
                      </div>
                    )}
                    
                    {/* Actions */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {index > 0 && (
                        <Button
                          size="icon"
                          variant="secondary"
                          className="w-8 h-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveImage(index, index - 1);
                          }}
                          title="جابجایی به چپ"
                        >
                          <span className="text-xs">←</span>
                        </Button>
                      )}
                      
                      <Button
                        size="icon"
                        variant="destructive"
                        className="w-8 h-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(index);
                        }}
                        title="حذف"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      
                      {index < images.length - 1 && (
                        <Button
                          size="icon"
                          variant="secondary"
                          className="w-8 h-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveImage(index, index + 1);
                          }}
                          title="جابجایی به راست"
                        >
                          <span className="text-xs">���</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {/* Add More Button */}
            {images.length < maxImages && (
              <Card 
                className="border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 cursor-pointer transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <CardContent className="p-2">
                  <div className="aspect-square flex items-center justify-center">
                    <div className="text-center">
                      <Plus className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-xs text-muted-foreground persian">افزودن تصویر</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Upload Instructions */}
        {images.length === 0 && (
          <div className="text-center text-sm text-muted-foreground persian">
            <p>تصویر اول به عنوان تصویر اصلی محصول نمایش داده می‌ش��د</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;
