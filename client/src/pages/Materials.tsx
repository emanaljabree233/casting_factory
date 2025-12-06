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
import { Plus, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Materials() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isMovementOpen, setIsMovementOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);

  const { data: materials, refetch } = trpc.materials.list.useQuery();
  const createMaterial = trpc.materials.create.useMutation();
  const addMovement = trpc.materials.addMovement.useMutation();

  const handleCreateMaterial = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createMaterial.mutateAsync({
        name: formData.get("name") as string,
        unit: formData.get("unit") as string,
        minimumThreshold: formData.get("minimumThreshold") as string,
      });

      toast.success("تم إضافة المادة بنجاح");
      setIsCreateOpen(false);
      refetch();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في إضافة المادة");
    }
  };

  const handleAddMovement = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedMaterial) return;

    const formData = new FormData(e.currentTarget);

    try {
      await addMovement.mutateAsync({
        materialId: selectedMaterial,
        movementType: formData.get("movementType") as "IN" | "OUT",
        quantity: formData.get("quantity") as string,
        unitPrice: formData.get("unitPrice") as string,
        notes: formData.get("notes") as string,
      });

      toast.success("تم تسجيل الحركة بنجاح");
      setIsMovementOpen(false);
      refetch();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("حدث خطأ في تسجيل الحركة");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">المواد الخام</h1>
          <p className="text-muted-foreground mt-2">
            إدارة المواد الخام والمخزون
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة مادة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة مادة خام جديدة</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateMaterial} className="space-y-4">
              <div>
                <Label htmlFor="name">اسم المادة</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="مثال: الحديد الخام"
                  required
                />
              </div>
              <div>
                <Label htmlFor="unit">وحدة القياس</Label>
                <Input
                  id="unit"
                  name="unit"
                  placeholder="مثال: كجم"
                  required
                />
              </div>
              <div>
                <Label htmlFor="minimumThreshold">الحد الأدنى للتنبيه</Label>
                <Input
                  id="minimumThreshold"
                  name="minimumThreshold"
                  type="number"
                  placeholder="0"
                  defaultValue="0"
                />
              </div>
              <Button type="submit" className="w-full">
                إضافة المادة
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Materials Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة المواد الخام</CardTitle>
        </CardHeader>
        <CardContent>
          {materials && materials.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم المادة</TableHead>
                    <TableHead>الوحدة</TableHead>
                    <TableHead>الكمية الحالية</TableHead>
                    <TableHead>متوسط التكلفة</TableHead>
                    <TableHead>الحد الأدنى</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materials.map((material) => {
                    const isLowStock =
                      parseFloat(material.currentQuantity || "0") <
                      parseFloat(material.minimumThreshold || "0");

                    return (
                      <TableRow key={material.id}>
                        <TableCell className="font-medium">
                          {material.name}
                        </TableCell>
                        <TableCell>{material.unit}</TableCell>
                        <TableCell>{material.currentQuantity}</TableCell>
                        <TableCell>
                          {parseFloat(material.weightedAvgCost || "0").toFixed(
                            2
                          )}{" "}
                          د.ع
                        </TableCell>
                        <TableCell>{material.minimumThreshold}</TableCell>
                        <TableCell>
                          {isLowStock ? (
                            <div className="flex items-center gap-1 text-red-600">
                              <AlertCircle className="w-4 h-4" />
                              منخفض
                            </div>
                          ) : (
                            <span className="text-green-600">متوفر</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Dialog
                            open={
                              isMovementOpen && selectedMaterial === material.id
                            }
                            onOpenChange={(open) => {
                              if (open) {
                                setSelectedMaterial(material.id);
                              }
                              setIsMovementOpen(open);
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedMaterial(material.id)}
                              >
                                تسجيل حركة
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>
                                  تسجيل حركة مادة - {material.name}
                                </DialogTitle>
                              </DialogHeader>
                              <form
                                onSubmit={handleAddMovement}
                                className="space-y-4"
                              >
                                <div>
                                  <Label htmlFor="movementType">
                                    نوع الحركة
                                  </Label>
                                  <select
                                    id="movementType"
                                    name="movementType"
                                    className="w-full px-3 py-2 border rounded-md"
                                    required
                                  >
                                    <option value="IN">إضافة (IN)</option>
                                    <option value="OUT">خصم (OUT)</option>
                                  </select>
                                </div>
                                <div>
                                  <Label htmlFor="quantity">الكمية</Label>
                                  <Input
                                    id="quantity"
                                    name="quantity"
                                    type="number"
                                    step="0.01"
                                    placeholder="0"
                                    required
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="unitPrice">
                                    سعر الوحدة (عند الإضافة)
                                  </Label>
                                  <Input
                                    id="unitPrice"
                                    name="unitPrice"
                                    type="number"
                                    step="0.01"
                                    placeholder="0"
                                    defaultValue="0"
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
                                  تسجيل الحركة
                                </Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد مواد خام حالياً. قم بإضافة مادة جديدة.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

