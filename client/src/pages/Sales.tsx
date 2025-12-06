import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Check } from "lucide-react";
import { toast } from "sonner";

export default function Sales() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<string | null>(null);

  const { data: sales, refetch } = trpc.sales.listSales.useQuery();
  const { data: customers } = trpc.sales.listCustomers.useQuery();
  const { data: mixtures } = trpc.mixtures.list.useQuery();

  const createSale = trpc.sales.createSale.useMutation();
  const addSaleItem = trpc.sales.addSaleItem.useMutation();
  const completeSale = trpc.sales.completeSale.useMutation();

  const handleCreateSale = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createSale.mutateAsync({
        customerId: formData.get("customerId") as string,
        saleDate: formData.get("saleDate") as string,
        notes: formData.get("notes") as string,
      });

      toast.success("تم إنشاء المبيعة بنجاح");
      setIsCreateOpen(false);
      refetch();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في إنشاء المبيعة");
    }
  };

  const handleCompleteSale = async (saleId: string) => {
    try {
      await completeSale.mutateAsync({ saleId });
      toast.success("تم إكمال المبيعة وإنشاء الفاتورة");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">المبيعات</h1>
          <p className="text-muted-foreground mt-2">
            إدارة المبيعات والطلبات
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              مبيعة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إنشاء مبيعة جديدة</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSale} className="space-y-4">
              <div>
                <Label htmlFor="customerId">الزبون</Label>
                <select
                  id="customerId"
                  name="customerId"
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="">اختر زبون</option>
                  {customers?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="saleDate">تاريخ المبيعة</Label>
                <Input
                  id="saleDate"
                  name="saleDate"
                  type="date"
                  required
                />
              </div>
              <div>
                <Label htmlFor="notes">ملاحظات</Label>
                <Input
                  id="notes"
                  name="notes"
                  placeholder="ملاحظات اختيارية"
                />
              </div>
              <Button type="submit" className="w-full">
                إنشاء المبيعة
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Sales Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة المبيعات</CardTitle>
        </CardHeader>
        <CardContent>
          {sales && sales.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم المبيعة</TableHead>
                    <TableHead>الزبون</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>المجموع</TableHead>
                    <TableHead>الضريبة</TableHead>
                    <TableHead>المجموع النهائي</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">
                        {sale.saleCode}
                      </TableCell>
                      <TableCell>
                        {customers?.find((c) => c.id === sale.customerId)
                          ?.name || "-"}
                      </TableCell>
                      <TableCell>
                        {new Date(sale.saleDate).toLocaleDateString("ar-SA")}
                      </TableCell>
                      <TableCell>
                        {parseFloat(sale.totalPrice || "0").toFixed(2)} د.ع
                      </TableCell>
                      <TableCell>
                        {parseFloat(sale.taxAmount || "0").toFixed(2)} د.ع
                      </TableCell>
                      <TableCell>
                        {parseFloat(sale.finalTotal || "0").toFixed(2)} د.ع
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            sale.status === "COMPLETED"
                              ? "bg-green-100 text-green-800"
                              : sale.status === "CANCELLED"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {sale.status === "COMPLETED"
                            ? "مكتملة"
                            : sale.status === "CANCELLED"
                            ? "ملغاة"
                            : "قيد الانتظار"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {sale.status === "PENDING" && (
                          <Button
                            variant="default"
                            size="sm"
                            className="gap-1"
                            onClick={() => handleCompleteSale(sale.id)}
                          >
                            <Check className="w-4 h-4" />
                            إكمال
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد مبيعات حالياً. قم بإنشاء مبيعة جديدة.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

