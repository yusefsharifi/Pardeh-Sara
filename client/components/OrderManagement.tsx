import { useState, useEffect } from "react";
import { Package, Eye, Edit, Truck, CheckCircle, Clock, AlertCircle, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { toast } from "@/components/ui/use-toast";

interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total_amount: number;
  status: string;
  payment_status: string;
  created_at: string;
  item_count: number;
  product_names: string;
  tracking_number?: string;
}

const OrderManagement = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Mock orders data
  const mockOrders: Order[] = [
    {
      id: 1,
      customer_name: "احمد محمدی",
      customer_email: "ahmad@example.com",
      customer_phone: "09123456789",
      total_amount: 1250000,
      status: "pending",
      payment_status: "paid",
      created_at: "2024-01-15T10:30:00Z",
      item_count: 2,
      product_names: "پرده تاریک مخمل، پرده شفاف ساده",
      tracking_number: "CS1642351234567"
    },
    {
      id: 2,
      customer_name: "فاطمه رضایی",
      customer_email: "fatemeh@example.com",
      customer_phone: "09187654321",
      total_amount: 850000,
      status: "confirmed",
      payment_status: "paid",
      created_at: "2024-01-14T15:45:00Z",
      item_count: 1,
      product_names: "پرده کلاسیک طلایی",
      tracking_number: "CS1642351234568"
    },
    {
      id: 3,
      customer_name: "علی احمدی",
      customer_email: "ali@example.com",
      customer_phone: "09198765432",
      total_amount: 680000,
      status: "shipped",
      payment_status: "paid",
      created_at: "2024-01-13T09:20:00Z",
      item_count: 1,
      product_names: "پرده مدرن هندسی",
      tracking_number: "CS1642351234569"
    },
    {
      id: 4,
      customer_name: "زهرا کریمی",
      customer_email: "zahra@example.com",
      customer_phone: "09167891234",
      total_amount: 420000,
      status: "delivered",
      payment_status: "paid",
      created_at: "2024-01-12T14:10:00Z",
      item_count: 1,
      product_names: "پرده شفاف گلدار",
      tracking_number: "CS1642351234570"
    },
    {
      id: 5,
      customer_name: "حسن اکبری",
      customer_email: "hasan@example.com",
      customer_phone: "09156781234",
      total_amount: 1800000,
      status: "cancelled",
      payment_status: "refunded",
      created_at: "2024-01-11T11:30:00Z",
      item_count: 3,
      product_names: "پرده تاریک کودک، پرده مخمل، پرده کلاسیک",
      tracking_number: "CS1642351234571"
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setOrders(mockOrders);
      setLoading(false);
    }, 1000);
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: "در انتظار", variant: "secondary" as const, icon: Clock },
      confirmed: { label: "تایید شده", variant: "default" as const, icon: CheckCircle },
      processing: { label: "در حال آماده‌سازی", variant: "default" as const, icon: Package },
      shipped: { label: "ارسال شده", variant: "default" as const, icon: Truck },
      delivered: { label: "تحویل شده", variant: "default" as const, icon: CheckCircle },
      cancelled: { label: "لغو شده", variant: "destructive" as const, icon: AlertCircle }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="persian flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: "در انتظار", variant: "secondary" as const },
      paid: { label: "پرداخت شده", variant: "default" as const },
      failed: { label: "ناموفق", variant: "destructive" as const },
      refunded: { label: "بازگشت داده شده", variant: "outline" as const }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

    return (
      <Badge variant={config.variant} className="persian">
        {config.label}
      </Badge>
    );
  };

  const updateOrderStatus = (orderId: number, newStatus: string) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
    
    toast({
      title: "وضعیت سفارش تغییر کرد",
      description: `سفارش #${orderId} به "${newStatus}" تغییر ��افت`,
    });
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toString().includes(searchTerm) ||
      (order.tracking_number && order.tracking_number.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Package className="w-12 h-12 animate-pulse mx-auto mb-4 text-muted-foreground" />
          <p className="persian">در حال بارگذاری سفارشات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <Card key={status} className={`cursor-pointer transition-colors ${statusFilter === status ? 'ring-2 ring-primary' : ''}`}>
            <CardContent className="p-4 text-center" onClick={() => setStatusFilter(status)}>
              <div className="text-2xl font-bold">{count}</div>
              <div className="text-sm text-muted-foreground persian">
                {status === 'all' ? 'همه سفارشات' :
                 status === 'pending' ? 'در انتظار' :
                 status === 'confirmed' ? 'تایید شده' :
                 status === 'shipped' ? 'ارسال شده' :
                 status === 'delivered' ? 'تحویل شده' :
                 'لغو شده'}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="جستجو در سفارشات (نام، ایمیل، شماره سفارش، کد رهگیری)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 persian"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48 persian">
                <SelectValue placeholder="وضعیت" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="persian">همه وضعیت‌ها</SelectItem>
                <SelectItem value="pending" className="persian">در انتظار</SelectItem>
                <SelectItem value="confirmed" className="persian">تایید شده</SelectItem>
                <SelectItem value="shipped" className="persian">ارسال شده</SelectItem>
                <SelectItem value="delivered" className="persian">تحویل شده</SelectItem>
                <SelectItem value="cancelled" className="persian">لغو شده</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle className="persian">سفارشات ({filteredOrders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="persian text-right">شماره سفارش</TableHead>
                  <TableHead className="persian text-right">مشتری</TableHead>
                  <TableHead className="persian text-right">محصولات</TableHead>
                  <TableHead className="persian text-right">مبلغ</TableHead>
                  <TableHead className="persian text-right">وضعیت</TableHead>
                  <TableHead className="persian text-right">پرداخت</TableHead>
                  <TableHead className="persian text-right">تاریخ</TableHead>
                  <TableHead className="persian text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.id}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium persian">{order.customer_name}</div>
                        <div className="text-sm text-muted-foreground">{order.customer_email}</div>
                        <div className="text-sm text-muted-foreground">{order.customer_phone}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm persian">{order.item_count} محصول</div>
                        <div className="text-xs text-muted-foreground line-clamp-2 persian">
                          {order.product_names}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="persian font-medium">
                      {formatPrice(order.total_amount)} تومان
                    </TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>{getPaymentStatusBadge(order.payment_status)}</TableCell>
                    <TableCell className="text-sm persian">
                      {formatDate(order.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="icon" variant="ghost" onClick={() => setSelectedOrder(order)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="persian">جزئیات سفارش #{order.id}</DialogTitle>
                              <DialogDescription className="persian">
                                مشاهده و ویرایش اطلاعات سفارش
                              </DialogDescription>
                            </DialogHeader>
                            
                            {selectedOrder && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="font-medium persian">اطلاعات مشتری</h4>
                                    <div className="text-sm space-y-1 mt-2">
                                      <p className="persian">نام: {selectedOrder.customer_name}</p>
                                      <p>ایمیل: {selectedOrder.customer_email}</p>
                                      <p>تلفن: {selectedOrder.customer_phone}</p>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-medium persian">اطلاعات سفارش</h4>
                                    <div className="text-sm space-y-1 mt-2">
                                      <p className="persian">تاریخ: {formatDate(selectedOrder.created_at)}</p>
                                      <p className="persian">مبلغ: {formatPrice(selectedOrder.total_amount)} تومان</p>
                                      {selectedOrder.tracking_number && (
                                        <p>کد رهگیری: {selectedOrder.tracking_number}</p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium persian">تغییر وضعیت</h4>
                                  <div className="flex gap-2 mt-2 flex-wrap">
                                    {['pending', 'confirmed', 'processing', 'shipped', 'delivered'].map((status) => (
                                      <Button
                                        key={status}
                                        size="sm"
                                        variant={selectedOrder.status === status ? "default" : "outline"}
                                        onClick={() => updateOrderStatus(selectedOrder.id, status)}
                                        className="persian"
                                      >
                                        {status === 'pending' ? 'در انتظار' :
                                         status === 'confirmed' ? 'تایید' :
                                         status === 'processing' ? 'آماده‌سازی' :
                                         status === 'shipped' ? 'ارسال' :
                                         'تحویل'}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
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
  );
};

export default OrderManagement;
