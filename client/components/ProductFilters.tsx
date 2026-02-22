import { useState } from "react";
import { Filter, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";

export interface FilterValues {
  categories: string[];
  priceRange: [number, number];
  colors: string[];
  materials: string[];
  inStock: boolean;
  onSale: boolean;
}

interface ProductFiltersProps {
  filters: FilterValues;
  onFiltersChange: (filters: FilterValues) => void;
  onClearFilters: () => void;
  productCount: number;
}

const ProductFilters = ({ filters, onFiltersChange, onClearFilters, productCount }: ProductFiltersProps) => {
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
    color: true,
    material: true,
    availability: true
  });

  const categories = [
    { value: "blackout", label: "پرده‌های تاریک", count: 12 },
    { value: "sheer", label: "پرده‌های شفاف", count: 8 },
    { value: "classic", label: "پرده‌های کلاسیک", count: 15 },
    { value: "modern", label: "پرده‌های مدرن", count: 10 }
  ];

  const colors = [
    { value: "سفید", label: "سفید", color: "#ffffff", count: 20 },
    { value: "مشکی", label: "مشکی", color: "#000000", count: 15 },
    { value: "طوسی", label: "طوسی", color: "#808080", count: 18 },
    { value: "سرمه‌ای", label: "سرمه‌ای", color: "#003366", count: 12 },
    { value: "کرم", label: "کرم", color: "#f5f5dc", count: 10 },
    { value: "قهوه‌ای", label: "قهوه‌ای", color: "#8b4513", count: 8 },
    { value: "طلایی", label: "طلایی", color: "#ffd700", count: 5 },
    { value: "آبی", label: "آبی", color: "#0066cc", count: 7 }
  ];

  const materials = [
    { value: "مخمل", label: "مخمل", count: 15 },
    { value: "ابریشم", label: "ابریشم", count: 12 },
    { value: "پنبه", label: "پنبه", count: 20 },
    { value: "جکارد", label: "جکارد", count: 8 },
    { value: "پلی‌استر", label: "پلی‌استر", count: 25 },
    { value: "لینن", label: "لینن", count: 6 }
  ];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, category]
      : filters.categories.filter(c => c !== category);
    
    onFiltersChange({
      ...filters,
      categories: newCategories
    });
  };

  const handleColorChange = (color: string, checked: boolean) => {
    const newColors = checked
      ? [...filters.colors, color]
      : filters.colors.filter(c => c !== color);
    
    onFiltersChange({
      ...filters,
      colors: newColors
    });
  };

  const handleMaterialChange = (material: string, checked: boolean) => {
    const newMaterials = checked
      ? [...filters.materials, material]
      : filters.materials.filter(m => m !== material);
    
    onFiltersChange({
      ...filters,
      materials: newMaterials
    });
  };

  const handlePriceRangeChange = (value: number[]) => {
    onFiltersChange({
      ...filters,
      priceRange: [value[0], value[1]] as [number, number]
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.categories.length > 0) count++;
    if (filters.colors.length > 0) count++;
    if (filters.materials.length > 0) count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 2000000) count++;
    if (filters.inStock) count++;
    if (filters.onSale) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <div className="w-full max-w-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <h3 className="font-semibold persian">فیلترها</h3>
          {activeFiltersCount > 0 && (
            <Badge variant="secondary">{activeFiltersCount}</Badge>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="persian">
            پاک کردن
          </Button>
        )}
      </div>

      <div className="text-sm text-muted-foreground persian">
        {productCount} محصول یافت شد
      </div>

      {/* Category Filter */}
      <Collapsible open={openSections.category} onOpenChange={() => toggleSection('category')}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded-md">
          <span className="font-medium persian">دسته‌بندی</span>
          {openSections.category ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 pt-3">
          {categories.map((category) => (
            <div key={category.value} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={category.value}
                  checked={filters.categories.includes(category.value)}
                  onCheckedChange={(checked) => handleCategoryChange(category.value, checked as boolean)}
                />
                <Label htmlFor={category.value} className="persian text-sm cursor-pointer">
                  {category.label}
                </Label>
              </div>
              <span className="text-xs text-muted-foreground">({category.count})</span>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>

      <Separator />

      {/* Price Range Filter */}
      <Collapsible open={openSections.price} onOpenChange={() => toggleSection('price')}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded-md">
          <span className="font-medium persian">محدوده قیمت</span>
          {openSections.price ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 pt-3">
          <div className="px-2">
            <Slider
              value={filters.priceRange}
              onValueChange={handlePriceRangeChange}
              max={2000000}
              min={0}
              step={50000}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground mt-2 persian">
              <span>{formatPrice(filters.priceRange[0])} تومان</span>
              <span>{formatPrice(filters.priceRange[1])} تومان</span>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Separator />

      {/* Color Filter */}
      <Collapsible open={openSections.color} onOpenChange={() => toggleSection('color')}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded-md">
          <span className="font-medium persian">رنگ</span>
          {openSections.color ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 pt-3">
          {colors.map((color) => (
            <div key={color.value} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={color.value}
                  checked={filters.colors.includes(color.value)}
                  onCheckedChange={(checked) => handleColorChange(color.value, checked as boolean)}
                />
                <Label htmlFor={color.value} className="flex items-center space-x-2 persian text-sm cursor-pointer">
                  <div 
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: color.color }}
                  />
                  <span>{color.label}</span>
                </Label>
              </div>
              <span className="text-xs text-muted-foreground">({color.count})</span>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>

      <Separator />

      {/* Material Filter */}
      <Collapsible open={openSections.material} onOpenChange={() => toggleSection('material')}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded-md">
          <span className="font-medium persian">جنس</span>
          {openSections.material ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 pt-3">
          {materials.map((material) => (
            <div key={material.value} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={material.value}
                  checked={filters.materials.includes(material.value)}
                  onCheckedChange={(checked) => handleMaterialChange(material.value, checked as boolean)}
                />
                <Label htmlFor={material.value} className="persian text-sm cursor-pointer">
                  {material.label}
                </Label>
              </div>
              <span className="text-xs text-muted-foreground">({material.count})</span>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>

      <Separator />

      {/* Availability Filter */}
      <Collapsible open={openSections.availability} onOpenChange={() => toggleSection('availability')}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded-md">
          <span className="font-medium persian">دسترسی</span>
          {openSections.availability ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 pt-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="inStock"
              checked={filters.inStock}
              onCheckedChange={(checked) => onFiltersChange({
                ...filters,
                inStock: checked as boolean
              })}
            />
            <Label htmlFor="inStock" className="persian text-sm cursor-pointer">
              فقط کالاهای موجود
            </Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="onSale"
              checked={filters.onSale}
              onCheckedChange={(checked) => onFiltersChange({
                ...filters,
                onSale: checked as boolean
              })}
            />
            <Label htmlFor="onSale" className="persian text-sm cursor-pointer">
              فقط کالاهای تخفیف‌دار
            </Label>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Active Filters */}
      {activeFiltersCount > 0 && (
        <>
          <Separator />
          <div className="space-y-3">
            <h4 className="font-medium persian">فیلترهای فعال:</h4>
            <div className="flex flex-wrap gap-2">
              {filters.categories.map(category => (
                <Badge key={category} variant="secondary" className="persian">
                  {categories.find(c => c.value === category)?.label}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-1"
                    onClick={() => handleCategoryChange(category, false)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
              
              {filters.colors.map(color => (
                <Badge key={color} variant="secondary" className="persian">
                  {color}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-1"
                    onClick={() => handleColorChange(color, false)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
              
              {filters.materials.map(material => (
                <Badge key={material} variant="secondary" className="persian">
                  {material}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-1"
                    onClick={() => handleMaterialChange(material, false)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ProductFilters;
