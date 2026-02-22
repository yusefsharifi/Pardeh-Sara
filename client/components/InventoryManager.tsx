import { useEffect, useMemo, useState } from "react";
import { Package, Plus, Minus, RefreshCw, History, AlertTriangle, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import { handleApiError, inventoryApi, InventoryItem, InventoryMovement } from "@/lib/api";

const reasons = [
  { value: "count_correction", label: "اصلاح شمارش" },
  { value: "damage", label: "خرابی / ضایعات" },
  { value: "return", label: "بازگشت کالا" },
  { value: "other", label: "سایر" },
];

const InventoryManager = () => {
  const [stock, setStock] = useState<InventoryItem[]>([]);
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<number | "all">("all");
  const [threshold, setThreshold] = useState<number>(5);
  const [adjustMap, setAdjustMap] = useState<Record<number, { qty: number; reason: string }>>({});
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, m, l] = await Promise.all([
        inventoryApi.getStock(),
        inventoryApi.getMovements({ limit: 50 }),
        inventoryApi.getLowStock(threshold),
      ]);
      setStock((s as any).data || []);
      setMovements((m as any).data || []);
      setLowStock((l as any).data || []);
    } catch (e) {
      toast({ title: "خطا", description: handleApiError(e), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchLow = async () => {
      try {
        const l = await inventoryApi.getLowStock(threshold);
        setLowStock((l as any).data || []);
      } catch (e) {
        // ignore
      }
    };
    fetchLow();
  }, [threshold]);

  const filteredMovements = useMemo(() => {
    if (selectedProduct === "all") return movements;
    return movements.filter((m) => m.product_id === selectedProduct);
  }, [movements, selectedProduct]);

  const applyAdjust = async (productId: number, sign: 1 | -1) => {
    const entry = adjustMap[productId] || { qty: 0, reason: "count_correction" };
    const qty = Math.abs(entry.qty);
    if (!qty || qty <= 0) {
      toast({ title: "خطا", description: "مقدار تغییر را وارد کنید", variant: "destructive" });
      return;
    }
    try {
      await inventoryApi.adjust({ product_id: productId, delta: sign * qty, reason: entry.reason });
      toast({ title: "موفق", description: "موجودی به‌روزرسانی شد" });
      setAdjustMap((prev) => ({ ...prev, [productId]: { qty: 0, reason: prev[productId]?.reason || "count_correction" } }));
      await loadAll();
    } catch (e) {
      toast({ title: "خطا", description: handleApiError(e), variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold persian">مدیریت انبار</h2>
          <p className="text-muted-foreground persian">موجودی تک‌انبار، اصلاحات و تاریخچه حرکات</p>
        </div>
        <Button variant="outline" onClick={loadAll} disabled={loading} className="persian">
          <RefreshCw className="w-4 h-4 mr-2" />
          بروزرسانی
        </Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="persian">نمای کلی</TabsTrigger>
          <TabsTrigger value="adjust" className="persian">اصلاح موجودی</TabsTrigger>
          <TabsTrigger value="history" className="persian">تاریخچه</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="persian flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-600"/> کمبود موجودی</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <span className="persian text-sm">آستانه:</span>
                  <Input type="number" value={threshold} onChange={(e) => setThreshold(parseInt(e.target.value) || 0)} className="w-24 persian" />
                </div>
                <div className="max-h-64 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="persian text-right">محصول</TableHead>
                        <TableHead className="persian text-right">موجودی</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lowStock.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="persian">{p.name}</TableCell>
                          <TableCell className="persian text-red-600">{p.stock}</TableCell>
                        </TableRow>
                      ))}
                      {lowStock.length === 0 && (
                        <TableRow><TableCell colSpan={2} className="persian text-center">موردی یافت نشد</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="persian flex items-center gap-2"><Package className="w-5 h-5"/> موجودی فعلی</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="persian text-right">محصول</TableHead>
                        <TableHead className="persian text-right">دسته</TableHead>
                        <TableHead className="persian text-right">موجودی</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stock.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="persian">{p.name}</TableCell>
                          <TableCell className="persian">{p.category}</TableCell>
                          <TableCell className={`persian ${p.stock <= 5 ? 'text-red-600' : ''}`}>{p.stock}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="adjust">
          <Card>
            <CardHeader>
              <CardTitle className="persian">اصلاح موجودی محصولات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="persian text-right">محصول</TableHead>
                      <TableHead className="persian text-right">موجودی</TableHead>
                      <TableHead className="persian text-right">علت</TableHead>
                      <TableHead className="persian text-right">مقدار</TableHead>
                      <TableHead className="persian text-right">عملیات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stock.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="persian">{p.name}</TableCell>
                        <TableCell className="persian">{p.stock}</TableCell>
                        <TableCell>
                          <Select
                            value={adjustMap[p.id]?.reason || 'count_correction'}
                            onValueChange={(v) => setAdjustMap((prev) => ({ ...prev, [p.id]: { qty: prev[p.id]?.qty || 0, reason: v } }))}
                          >
                            <SelectTrigger className="w-44 persian">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {reasons.map((r) => (
                                <SelectItem key={r.value} value={r.value} className="persian">{r.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            className="w-28 persian"
                            value={adjustMap[p.id]?.qty ?? 0}
                            onChange={(e) => setAdjustMap((prev) => ({ ...prev, [p.id]: { qty: parseInt(e.target.value) || 0, reason: prev[p.id]?.reason || 'count_correction' } }))}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => applyAdjust(p.id, 1)} className="persian">
                              <Plus className="w-4 h-4 mr-1"/> افزایش
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => applyAdjust(p.id, -1)} className="persian">
                              <Minus className="w-4 h-4 mr-1"/> کاهش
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
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="persian flex items-center gap-2"><History className="w-5 h-5"/> تاریخچه حرکات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <span className="persian text-sm">فیلتر محصول:</span>
                <Select value={String(selectedProduct)} onValueChange={(v) => setSelectedProduct(v === 'all' ? 'all' : Number(v))}>
                  <SelectTrigger className="w-56 persian">
                    <SelectValue placeholder="همه" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="persian">همه</SelectItem>
                    {stock.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)} className="persian">{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="persian text-right">محصول</TableHead>
                      <TableHead className="persian text-right">تغییر</TableHead>
                      <TableHead className="persian text-right">نوع</TableHead>
                      <TableHead className="persian text-right">علت</TableHead>
                      <TableHead className="persian text-right">ارجاع</TableHead>
                      <TableHead className="persian text-right">تاریخ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMovements.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="persian">{m.product_name || stock.find(s => s.id === m.product_id)?.name || m.product_id}</TableCell>
                        <TableCell className={`persian ${m.delta < 0 ? 'text-red-600' : 'text-green-600'}`}>{m.delta}</TableCell>
                        <TableCell className="persian">{m.type}</TableCell>
                        <TableCell className="persian">{m.reason || '-'}</TableCell>
                        <TableCell className="persian">{m.ref_type ? `${m.ref_type} #${m.ref_id}` : '-'}</TableCell>
                        <TableCell className="persian text-sm">{new Date(m.created_at).toLocaleString('fa-IR')}</TableCell>
                      </TableRow>
                    ))}
                    {filteredMovements.length === 0 && (
                      <TableRow><TableCell colSpan={6} className="persian text-center">رکوردی یافت نشد</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default InventoryManager;
