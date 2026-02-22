import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, TrendingDown, Users, Package, ShoppingCart, Calendar, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueGrowth: number;
  ordersGrowth: number;
  topProducts: Array<{
    name: string;
    sales: number;
    revenue: number;
  }>;
  topCategories: Array<{
    name: string;
    percentage: number;
    revenue: number;
  }>;
  recentSales: Array<{
    id: number;
    customer: string;
    amount: number;
    date: string;
  }>;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
  }>;
}

const AnalyticsDashboard = () => {
  const [timeRange, setTimeRange] = useState("30d");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);

  // Mock analytics data
  const mockData: AnalyticsData = {
    totalRevenue: 125800000,
    totalOrders: 342,
    totalCustomers: 156,
    totalProducts: 89,
    revenueGrowth: 12.5,
    ordersGrowth: 8.3,
    topProducts: [
      { name: "پرده تاریک مخمل سرمه‌ای", sales: 45, revenue: 38250000 },
      { name: "پرده شفاف ساده سفید", sales: 38, revenue: 12160000 },
      { name: "پرده کلاسیک طلایی", sales: 22, revenue: 26400000 },
      { name: "پرده مدرن هندسی", sales: 35, revenue: 23800000 },
      { name: "پرده کودک رنگی", sales: 28, revenue: 12600000 }
    ],
    topCategories: [
      { name: "پرده‌های تاریک", percentage: 45, revenue: 56610000 },
      { name: "پرده‌های مدرن", percentage: 28, revenue: 35224000 },
      { name: "پرده‌های کلاسیک", percentage: 18, revenue: 22644000 },
      { name: "پرده‌های شفاف", percentage: 9, revenue: 11322000 }
    ],
    recentSales: [
      { id: 1, customer: "احمد محمدی", amount: 1250000, date: "2024-01-15" },
      { id: 2, customer: "فاطمه رضایی", amount: 850000, date: "2024-01-14" },
      { id: 3, customer: "علی احمدی", amount: 680000, date: "2024-01-13" },
      { id: 4, customer: "زهرا کریمی", amount: 420000, date: "2024-01-12" },
      { id: 5, customer: "حسن اکبری", amount: 1800000, date: "2024-01-11" }
    ],
    monthlyRevenue: [
      { month: "فروردین", revenue: 95000000 },
      { month: "اردیبهشت", revenue: 105000000 },
      { month: "خرداد", revenue: 115000000 },
      { month: "تیر", revenue: 125000000 },
      { month: "مرداد", revenue: 135000000 },
      { month: "شهریور", revenue: 125800000 }
    ]
  };

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, [timeRange]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <BarChart3 className="w-12 h-12 animate-pulse mx-auto mb-4 text-muted-foreground" />
          <p className="persian">در حال بارگذاری گزارشات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold persian">داشبورد آنالیتیکس</h2>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-48 persian">
            <SelectValue placeholder="بازه زمانی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d" className="persian">۷ روز اخیر</SelectItem>
            <SelectItem value="30d" className="persian">۳۰ روز اخیر</SelectItem>
            <SelectItem value="90d" className="persian">۳ ماه اخیر</SelectItem>
            <SelectItem value="1y" className="persian">سال اخیر</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground persian">کل درآمد</p>
                <p className="text-2xl font-bold persian">{formatPrice(data.totalRevenue)} ت</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600 persian">
                    +{data.revenueGrowth}% از ماه قبل
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground persian">تعداد سفارشات</p>
                <p className="text-2xl font-bold persian">{data.totalOrders}</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-600 persian">
                    +{data.ordersGrowth}% از ماه قبل
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground persian">مشتریان</p>
                <p className="text-2xl font-bold persian">{data.totalCustomers}</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                  <span className="text-sm text-purple-600 persian">+15% از ماه قبل</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground persian">محصولات</p>
                <p className="text-2xl font-bold persian">{data.totalProducts}</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-4 h-4 text-orange-600" />
                  <span className="text-sm text-orange-600 persian">+3% از ماه قبل</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle className="persian">محبوب‌ترین محصولات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.topProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <span className="text-sm font-medium">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium persian">{product.name}</p>
                      <p className="text-sm text-muted-foreground persian">
                        {product.sales} فروش
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium persian">{formatPrice(product.revenue)} ت</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="persian">فروش بر اساس دسته‌بندی</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.topCategories.map((category, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium persian">{category.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {category.percentage}%
                    </span>
                  </div>
                  <div className="space-y-1">
                    <Progress value={category.percentage} className="h-2" />
                    <p className="text-sm text-muted-foreground persian">
                      درآمد: {formatPrice(category.revenue)} تومان
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales */}
        <Card>
          <CardHeader>
            <CardTitle className="persian">فروش‌های اخیر</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium persian">{sale.customer}</p>
                    <p className="text-sm text-muted-foreground persian">
                      سفارش #{sale.id} • {formatDate(sale.date)}
                    </p>
                  </div>
                  <Badge variant="outline" className="persian">
                    {formatPrice(sale.amount)} ت
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Monthly Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="persian">درآمد ماهانه</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.monthlyRevenue.map((month, index) => {
                const maxRevenue = Math.max(...data.monthlyRevenue.map(m => m.revenue));
                const percentage = (month.revenue / maxRevenue) * 100;
                
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium persian">{month.month}</span>
                      <span className="text-sm font-medium persian">
                        {formatPrice(month.revenue)} ت
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="persian">خلاصه عملکرد</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600 persian">
                {formatPrice(Math.round(data.totalRevenue / data.totalOrders))} ت
              </div>
              <p className="text-sm text-muted-foreground persian">میانگین ارزش سفارش</p>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600 persian">
                {Math.round(data.totalOrders / 30)}
              </div>
              <p className="text-sm text-muted-foreground persian">میانگین سفارش روزانه</p>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-purple-600 persian">
                {Math.round((data.totalOrders / data.totalCustomers) * 10) / 10}
              </div>
              <p className="text-sm text-muted-foreground persian">میانگین سفارش هر مشتری</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;
