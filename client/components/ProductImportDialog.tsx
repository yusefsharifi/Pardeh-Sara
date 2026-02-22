import { useState, type ChangeEvent } from "react";
import { Upload, FileSpreadsheet, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/use-toast";
import { productsApi } from "@/lib/api";

interface ImportSummary {
  totalRows: number;
  createdCount: number;
  skippedCount: number;
  errors: Array<{ row: number; message: string }>;
}

interface ProductImportDialogProps {
  onImported: () => void;
}

const allowedTypes = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];

const ProductImportDialog = ({ onImported }: ProductImportDialogProps) => {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | null>(null);

  const handleSelectFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) {
      setFile(null);
      return;
    }

    if (!allowedTypes.includes(selected.type) && !selected.name.endsWith(".xlsx") && !selected.name.endsWith(".xls")) {
      toast({
        title: "فرمت نامعتبر",
        description: "فقط فایل‌های اکسل با پسوند .xlsx یا .xls پذیرفته می‌شوند",
        variant: "destructive",
      });
      setFile(null);
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      toast({
        title: "حجم فایل زیاد است",
        description: "حداکثر حجم مجاز فایل ۵ مگابایت است",
        variant: "destructive",
      });
      setFile(null);
      return;
    }

    setFile(selected);
    setSummary(null);
  };

  const handleImport = async () => {
    if (!file) {
      toast({
        title: "انتخاب فایل",
        description: "لطفاً ابتدا فایل اکسل محصولات را انتخاب کنید",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);
      const response = await productsApi.importFromExcel(file);
      const result = response.data?.summary;

      if (result) {
        setSummary(result);
        onImported();
        toast({
          title: "ورود اطلاعات موفق",
          description: `${result.createdCount} محصول جدید اضافه شد` + (result.skippedCount ? `، ${result.skippedCount} سطر رد شد` : ""),
        });
      } else {
        toast({
          title: "فایل بدون داده",
          description: "داده‌ای برای ورود یافت نشد",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "خطا در ورود محصولات",
        description: error?.message || "هنگام پردازش فایل خطایی رخ داد",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const resetState = () => {
    setFile(null);
    setSummary(null);
    setUploading(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          resetState();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="persian" size="sm">
          <Upload className="w-4 h-4 mr-2" />
          ورود از اکسل
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="persian">ورود گروهی محصولات</DialogTitle>
          <DialogDescription className="persian">
            فایل اکسل باید حاوی سطر عنوان و ستون‌های زیر باشد. هر سطر یک محصول جدید را تعریف می‌کند.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-dashed p-4">
            <FileSpreadsheet className="w-10 h-10 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium persian">انتخاب فایل اکسل</p>
              <p className="text-xs text-muted-foreground persian">
                فرمت قابل قبول: .xlsx یا .xls — حداکثر حجم ۵ مگابایت
              </p>
            </div>
            <label className="rounded-md border px-3 py-2 text-sm font-medium cursor-pointer hover:bg-muted persian">
              انتخاب فایل
              <Input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleSelectFile} />
            </label>
          </div>

          {file && (
            <div className="text-sm persian">
              <span className="font-medium">فایل انتخابی:</span> {file.name}
            </div>
          )}

          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
            <p className="text-sm font-medium persian">ستون‌های مورد نیاز</p>
            <div className="grid sm:grid-cols-2 gap-2 text-xs text-muted-foreground persian">
              <p><span className="font-medium text-foreground">name</span> (اجباری) — نام محصول</p>
              <p><span className="font-medium text-foreground">category</span> (اجباری) — یکی از مقادیر blackout, sheer, classic, modern</p>
              <p><span className="font-medium text-foreground">price</span> (اجباری) — قیمت به تومان</p>
              <p><span className="font-medium text-foreground">stock</span> (اختیاری) — موجودی عددی</p>
              <p><span className="font-medium text-foreground">status</span> (اختیاری) — active یا inactive</p>
              <p><span className="font-medium text-foreground">colors</span> (اختیاری) — لیست رنگ‌ها با جداکننده «,» یا «،»</p>
              <p><span className="font-medium text-foreground">material</span> (اختیاری) — جنس محصول</p>
              <p><span className="font-medium text-foreground">description</span> (اختیاری) — توضیحات</p>
              <p><span className="font-medium text-foreground">image_url</span> (اختیاری) — آدرس کامل تصویر</p>
              <p><span className="font-medium text-foreground">original_price</span> (اختیاری) — قیمت قبل از تخفیف</p>
            </div>
          </div>

          {summary && (
            <div className="rounded-md border border-primary/40 bg-primary/5 p-4 space-y-2 text-sm persian">
              <p className="font-medium">نتیجه پردازش فایل</p>
              <div className="grid gap-1 sm:grid-cols-2">
                <span>تعداد سطرها: {summary.totalRows}</span>
                <span>محصولات اضافه‌شده: {summary.createdCount}</span>
                <span>سطرهای رد شده: {summary.skippedCount}</span>
              </div>
              {summary.errors.length > 0 && (
                <div className="mt-2 space-y-1">
                  <Separator />
                  <div className="flex items-center gap-2 text-red-500">
                    <AlertTriangle className="w-4 h-4" />
                    <span>مشکلات یافت شده:</span>
                  </div>
                  <ul className="list-disc pr-6 text-xs text-red-500 space-y-1">
                    {summary.errors.map((error) => (
                      <li key={`${error.row}-${error.message}`}>
                        سطر {error.row}: {error.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            onClick={handleImport}
            disabled={uploading}
            className="persian"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                در حال پردازش...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                شروع ورود اطلاعات
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProductImportDialog;
