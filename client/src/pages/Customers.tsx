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

export default function Customers() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: customers, refetch } = trpc.sales.listCustomers.useQuery();
  const createCustomer = trpc.sales.createCustomer.useMutation();

  const handleCreateCustomer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createCustomer.mutateAsync({
        name: formData.get("name") as string,
        phone: formData.get("phone") as string,
        email: formData.get("email") as string,
        address: formData.get("address") as string,
        city: formData.get("city") as string,
        country: formData.get("country") as string,
        taxId: formData.get("taxId") as string,
        notes: formData.get("notes") as string,
      });

      toast.success("تم إضافة الزبون بنجاح");
      setIsCreateOpen(false);
      refetch();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في إضافة الزبون");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">الزبائن</h1>
          <p className="text-muted-foreground mt-2">
            إدارة بيانات الزبائن والعملاء
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة زبون جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة زبون جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateCustomer} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">اسم الزبون</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="مثال: شركة الصناعة"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input
                    id="phone"
                    name="phone"
                    placeholder="+966501234567"
                  />
                </div>
                <div>
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="example@company.com"
                  />
                </div>
                <div>
                  <Label htmlFor="city">المدينة</Label>
                  <Input id="city" name="city" placeholder="الرياض" />
                </div>
                <div>
                  <Label htmlFor="country">الدولة</Label>
                  <Input
                    id="country"
                    name="country"
                    placeholder="السعودية"
                  />
                </div>
                <div>
                  <Label htmlFor="taxId">رقم الضريبة</Label>
                  <Input id="taxId" name="taxId" placeholder="300000000000003" />
                </div>
              </div>
              <div>
                <Label htmlFor="address">العنوان</Label>
                <Input
                  id="address"
                  name="address"
                  placeholder="شارع الملك فهد، الرياض"
                />
              </div>
              <div>
                <Label htmlFor="notes">ملاحظات</Label>
                <Input
                  id="notes"
                  name="notes"
                  placeholder="ملاحظات إضافية عن الزبون"
                />
              </div>
              <Button type="submit" className="w-full">
                إضافة الزبون
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الزبائن</CardTitle>
        </CardHeader>
        <CardContent>
          {customers && customers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم الزبون</TableHead>
                    <TableHead>رقم الهاتف</TableHead>
                    <TableHead>البريد الإلكتروني</TableHead>
                    <TableHead>المدينة</TableHead>
                    <TableHead>الدولة</TableHead>
                    <TableHead>رقم الضريبة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">
                        {customer.name}
                      </TableCell>
                      <TableCell>{customer.phone || "-"}</TableCell>
                      <TableCell>{customer.email || "-"}</TableCell>
                      <TableCell>{customer.city || "-"}</TableCell>
                      <TableCell>{customer.country || "-"}</TableCell>
                      <TableCell>{customer.taxId || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد زبائن حالياً. قم بإضافة زبون جديد.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

