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
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function Expenses() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  const { data: expenses, refetch } = trpc.expenses.list.useQuery();
  const { data: categories, refetch: refetchCategories } =
    trpc.expenses.listCategories.useQuery();

  const createExpense = trpc.expenses.create.useMutation();
  const createCategory = trpc.expenses.createCategory.useMutation();

  const handleCreateExpense = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createExpense.mutateAsync({
        categoryId: formData.get("categoryId") as string,
        amount: formData.get("amount") as string,
        expenseDate: formData.get("expenseDate") as string,
        description: formData.get("description") as string,
        paymentMethod: formData.get("paymentMethod") as string,
        notes: formData.get("notes") as string,
      });

      toast.success("تم إضافة المصروف بنجاح");
      setIsCreateOpen(false);
      refetch();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في إضافة المصروف");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createCategory.mutateAsync({
        name: formData.get("name") as string,
        description: formData.get("description") as string,
      });

      toast.success("تم إضافة الفئة بنجاح");
      setIsCategoryOpen(false);
      refetchCategories();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في إضافة الفئة");
    }
  };

  const totalExpenses = expenses?.reduce(
    (sum, exp) => sum + parseFloat(exp.amount || "0"),
    0
  ) || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">المصروفات</h1>
          <p className="text-muted-foreground mt-2">
            إدارة مصروفات المصنع اليومية
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                فئة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة فئة مصروف جديدة</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateCategory} className="space-y-4">
                <div>
                  <Label htmlFor="name">اسم الفئة</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="مثال: الرواتب"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">الوصف</Label>
                  <Input
                    id="description"
                    name="description"
                    placeholder="وصف الفئة"
                  />
                </div>
                <Button type="submit" className="w-full">
                  إضافة الفئة
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                مصروف جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة مصروف جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateExpense} className="space-y-4">
                <div>
                  <Label htmlFor="categoryId">الفئة</Label>
                  <select
                    id="categoryId"
                    name="categoryId"
                    className="w-full px-3 py-2 border rounded-md"
                    required
                  >
                    <option value="">اختر فئة</option>
                    {categories?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="amount">المبلغ</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="expenseDate">التاريخ</Label>
                  <Input
                    id="expenseDate"
                    name="expenseDate"
                    type="date"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">الوصف</Label>
                  <Input
                    id="description"
                    name="description"
                    placeholder="وصف المصروف"
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">طريقة الدفع</Label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    className="w-full px-3 py-2 border rounded-md"
                    defaultValue="CASH"
                  >
                    <option value="CASH">نقداً</option>
                    <option value="CHECK">شيك</option>
                    <option value="BANK">تحويل بنكي</option>
                  </select>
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
                  إضافة المصروف
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Card */}
      <Card className="border-l-4 border-l-red-500">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            إجمالي المصروفات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-red-600">
            {totalExpenses.toFixed(2)} د.ع
          </div>
        </CardContent>
      </Card>

      {/* Expenses Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة المصروفات</CardTitle>
        </CardHeader>
        <CardContent>
          {expenses && expenses.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم المصروف</TableHead>
                    <TableHead>الفئة</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>الوصف</TableHead>
                    <TableHead>طريقة الدفع</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.map((expense) => {
                    const category = categories?.find(
                      (c) => c.id === expense.categoryId
                    );

                    return (
                      <TableRow key={expense.id}>
                        <TableCell className="font-medium">
                          {expense.expenseCode}
                        </TableCell>
                        <TableCell>{category?.name || "-"}</TableCell>
                        <TableCell>
                          {parseFloat(expense.amount || "0").toFixed(2)} د.ع
                        </TableCell>
                        <TableCell>
                          {new Date(expense.expenseDate).toLocaleDateString(
                            "ar-SA"
                          )}
                        </TableCell>
                        <TableCell>{expense.description || "-"}</TableCell>
                        <TableCell>
                          {expense.paymentMethod === "CASH"
                            ? "نقداً"
                            : expense.paymentMethod === "CHECK"
                            ? "شيك"
                            : "تحويل بنكي"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد مصروفات حالياً. قم بإضافة مصروف جديد.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

