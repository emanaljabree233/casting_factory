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
import { Plus, Zap, ShoppingCart, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/const";

export default function Mixtures() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedMixture, setSelectedMixture] = useState<string | null>(null);
  const [isAddComponentOpen, setIsAddComponentOpen] = useState(false);
  const [isSellOpen, setIsSellOpen] = useState(false);
  const [sellMixtureId, setSellMixtureId] = useState<string | null>(null);
  const [mixtureType, setMixtureType] = useState<"READY" | "CUSTOM">("READY");

  const { data: mixtures, refetch } = trpc.mixtures.list.useQuery();
  const { data: materials } = trpc.materials.list.useQuery();
  const { data: customers } = trpc.sales.listCustomers.useQuery();
  const { data: components } = trpc.mixtures.getComponents.useQuery(
    { mixtureId: selectedMixture || "" },
    { enabled: !!selectedMixture }
  );

  const createMixture = trpc.mixtures.create.useMutation();
  const addComponent = trpc.mixtures.addComponent.useMutation();
  const executeMixture = trpc.mixtures.execute.useMutation();
  const deleteMixture = trpc.mixtures.delete.useMutation();
  const createSale = trpc.sales.create.useMutation();

  const handleCreateMixture = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createMixture.mutateAsync({
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        productionDate: formData.get("productionDate") as string,
        outputQuantity: formData.get("outputQuantity") as string,
        outputUnit: formData.get("outputUnit") as string,
        profitMarginPercent: formData.get("profitMarginPercent") as string,
        mixtureType: mixtureType,
      });

      toast.success("تم إنشاء الخلطة بنجاح");
      setIsCreateOpen(false);
      refetch();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في إنشاء الخلطة");
    }
  };

  const handleAddComponent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedMixture) return;

    const formData = new FormData(e.currentTarget);

    try {
      await addComponent.mutateAsync({
        mixtureId: selectedMixture,
        materialId: formData.get("materialId") as string,
        quantityRequired: formData.get("quantityRequired") as string,
      });

      toast.success("تم إضافة المكون بنجاح");
      setIsAddComponentOpen(false);
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في إضافة المكون");
    }
  };

  const handleExecuteMixture = async (mixtureId: string) => {
    try {
      await executeMixture.mutateAsync({ mixtureId });
      toast.success("تم تنفيذ الخلطة بنجاح وخصم المواد من المخزون");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ في تنفيذ الخلطة");
    }
  };

  const handleDeleteMixture = async (mixtureId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الخلطة؟")) return;

    try {
      await deleteMixture.mutateAsync({ mixtureId });
      toast.success("تم حذف الخلطة بنجاح");
      refetch();
    } catch (error) {
      toast.error("حدث خطأ في حذف الخلطة");
    }
  };

  const handleSellMixture = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!sellMixtureId) return;

    const formData = new FormData(e.currentTarget);
    const mixture = mixtures?.find((m) => m.id === sellMixtureId);

    try {
      await createSale.mutateAsync({
        customerId: formData.get("customerId") as string,
        saleDate: new Date().toISOString(),
        totalPrice: formData.get("totalPrice") as string,
        taxAmount: "0",
        finalTotal: formData.get("totalPrice") as string,
        paymentStatus: "PENDING",
        mixtures: [
          {
            mixtureId: sellMixtureId,
            quantity: formData.get("quantity") as string,
            unitPrice: formData.get("unitPrice") as string,
          },
        ],
      });

      toast.success("تم البيع بنجاح");
      setIsSellOpen(false);
      setSellMixtureId(null);
      refetch();
      (e.target as HTMLFormElement).reset();
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ في البيع");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">الخلطات</h1>
          <p className="text-muted-foreground mt-2">
            إدارة الخلطات الجاهزة والخلطات حسب الطلب
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              خلطة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إنشاء خلطة جديدة</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateMixture} className="space-y-4">
              <div>
                <Label>نوع الخلطة</Label>
                <select
                  value={mixtureType}
                  onChange={(e) => setMixtureType(e.target.value as "READY" | "CUSTOM")}
                  className="w-full px-3 py-2 border border-input rounded-md"
                >
                  <option value="READY">خلطة جاهزة</option>
                  <option value="CUSTOM">خلطة حسب الطلب</option>
                </select>
              </div>
              <div>
                <Label htmlFor="name">اسم الخلطة</Label>
                <Input id="name" name="name" required />
              </div>
              <div>
                <Label htmlFor="description">الوصف</Label>
                <Input id="description" name="description" />
              </div>
              <div>
                <Label htmlFor="productionDate">تاريخ الإنتاج</Label>
                <Input id="productionDate" name="productionDate" type="date" required />
              </div>
              <div>
                <Label htmlFor="outputQuantity">كمية المنتج</Label>
                <Input id="outputQuantity" name="outputQuantity" type="number" step="0.01" required />
              </div>
              <div>
                <Label htmlFor="outputUnit">وحدة القياس</Label>
                <Input id="outputUnit" name="outputUnit" placeholder="كغ، لتر، إلخ" required />
              </div>
              <div>
                <Label htmlFor="profitMarginPercent">نسبة الربح %</Label>
                <Input id="profitMarginPercent" name="profitMarginPercent" type="number" step="0.01" defaultValue="20" />
              </div>
              <Button type="submit" className="w-full">
                إنشاء
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Mixtures Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الخلطات ({mixtures?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>الكمية</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!mixtures || mixtures.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      لا توجد خلطات
                    </TableCell>
                  </TableRow>
                ) : (
                  mixtures.map((mixture: any) => (
                    <TableRow key={mixture.id}>
                      <TableCell className="font-medium">{mixture.name}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          mixture.mixtureType === "READY"
                            ? "bg-green-100 text-green-800"
                            : "bg-blue-100 text-blue-800"
                        }`}>
                          {mixture.mixtureType === "READY" ? "جاهزة" : "حسب الطلب"}
                        </span>
                      </TableCell>
                      <TableCell>{mixture.outputQuantity} {mixture.outputUnit}</TableCell>
                      <TableCell>{new Date(mixture.productionDate).toLocaleDateString("ar-IQ")}</TableCell>
                      <TableCell className="space-x-2">
                        <Dialog open={isSellOpen && sellMixtureId === mixture.id} onOpenChange={(open) => {
                          if (open) {
                            setSellMixtureId(mixture.id);
                            setIsSellOpen(true);
                          } else {
                            setIsSellOpen(false);
                            setSellMixtureId(null);
                          }
                        }}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <ShoppingCart className="w-4 h-4 ml-1" />
                              بيع
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>بيع الخلطة: {mixture.name}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSellMixture} className="space-y-4">
                              <div>
                                <Label htmlFor="customerId">الزبون</Label>
                                <select
                                  id="customerId"
                                  name="customerId"
                                  className="w-full px-3 py-2 border border-input rounded-md"
                                  required
                                >
                                  <option value="">اختر الزبون</option>
                                  {customers?.map((customer: any) => (
                                    <option key={customer.id} value={customer.id}>
                                      {customer.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <Label htmlFor="quantity">الكمية</Label>
                                <Input
                                  id="quantity"
                                  name="quantity"
                                  type="number"
                                  step="0.01"
                                  defaultValue={mixture.outputQuantity}
                                  required
                                />
                              </div>
                              <div>
                                <Label htmlFor="unitPrice">السعر للوحدة</Label>
                                <Input
                                  id="unitPrice"
                                  name="unitPrice"
                                  type="number"
                                  step="0.01"
                                  required
                                />
                              </div>
                              <div>
                                <Label htmlFor="totalPrice">المبلغ الكلي</Label>
                                <Input
                                  id="totalPrice"
                                  name="totalPrice"
                                  type="number"
                                  step="0.01"
                                  required
                                />
                              </div>
                              <Button type="submit" className="w-full">
                                تأكيد البيع
                              </Button>
                            </form>
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedMixture(mixture.id);
                            setIsAddComponentOpen(true);
                          }}
                        >
                          <Plus className="w-4 h-4 ml-1" />
                          مكون
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleExecuteMixture(mixture.id)}
                        >
                          <Zap className="w-4 h-4 ml-1" />
                          تنفيذ
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteMixture(mixture.id)}
                        >
                          <Trash2 className="w-4 h-4 ml-1" />
                          حذف
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Component Dialog */}
      <Dialog open={isAddComponentOpen} onOpenChange={setIsAddComponentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إضافة مكون</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddComponent} className="space-y-4">
            <div>
              <Label htmlFor="materialId">المادة الخام</Label>
              <select
                id="materialId"
                name="materialId"
                className="w-full px-3 py-2 border border-input rounded-md"
                required
              >
                <option value="">اختر مادة</option>
                {materials?.map((material: any) => (
                  <option key={material.id} value={material.id}>
                    {material.name} ({material.unit})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="quantityRequired">الكمية المطلوبة</Label>
              <Input id="quantityRequired" name="quantityRequired" type="number" step="0.01" required />
            </div>
            <Button type="submit" className="w-full">
              إضافة
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

