import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/const";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Eye, Download, Printer, TrendingUp, FileText } from "lucide-react";
import { generateSalesPDF } from "@/lib/pdfGenerator";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

export default function CustomerSales() {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // الحصول على قائمة الزبائن
  const { data: customers = [] } = trpc.sales.listCustomers.useQuery();

  // الحصول على المبيعات
  const { data: sales = [] } = trpc.sales.listSales.useQuery();

  // تصفية الزبائن حسب البحث
  const filteredCustomers = customers.filter((customer: any) =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.customerCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // تصفية المبيعات حسب الزبون
  const customerSales = selectedCustomerId
    ? sales.filter((sale: any) => sale.customerId === selectedCustomerId)
    : [];

  // حساب الإحصائيات
  const totalSales = customerSales.reduce(
    (sum: number, sale: any) => sum + parseFloat(sale.finalTotal || "0"),
    0
  );
  const totalOrders = customerSales.length;
  const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
  const totalItems = customerSales.reduce(
    (sum: number, sale: any) => sum + (sale.saleItems?.length || 0),
    0
  );

  // بيانات الرسم البياني - تطور المبيعات
  const chartData = customerSales.map((sale: any) => ({
    date: new Date(sale.saleDate).toLocaleDateString("ar-IQ"),
    amount: parseFloat(sale.finalTotal || "0"),
    items: sale.saleItems?.length || 0,
  }));

  // بيانات الرسم البياني - توزيع الخلطات
  const mixtureDistribution = customerSales.reduce((acc: any[], sale: any) => {
    sale.saleItems?.forEach((item: any) => {
      const existing = acc.find((m) => m.name === item.mixtureName);
      if (existing) {
        existing.value += parseFloat(item.quantity || "0");
      } else {
        acc.push({
          name: item.mixtureName || "خلطة غير معروفة",
          value: parseFloat(item.quantity || "0"),
        });
      }
    });
    return acc;
  }, []);

  // إحصائيات الزبائن
  const customerStats = customers.map((customer: any) => {
    const custSales = sales.filter((sale: any) => sale.customerId === customer.id);
    const custTotal = custSales.reduce(
      (sum: number, sale: any) => sum + parseFloat(sale.finalTotal || "0"),
      0
    );
    return {
      ...customer,
      totalSales: custTotal,
      orderCount: custSales.length,
      lastOrder: custSales.length > 0 ? new Date(custSales[custSales.length - 1].saleDate) : null,
    };
  });

  // ترتيب الزبائن حسب إجمالي المبيعات
  const topCustomers = [...customerStats]
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // إنشاء ملف CSV
    const headers = ["رقم الطلب", "التاريخ", "الخلطة", "الكمية", "السعر للوحدة", "الإجمالي"];
    const rows = customerSales.flatMap((sale: any) =>
      sale.saleItems?.map((item: any) => [
        sale.saleCode,
        new Date(sale.saleDate).toLocaleDateString("ar-IQ"),
        item.mixtureName || "غير معروف",
        item.quantity,
        item.unitPrice,
        parseFloat(item.quantity || "0") * parseFloat(item.unitPrice || "0"),
      ]) || []
    );

    const csv = [headers, ...rows]
      .map((row: any) => row.map((cell: any) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `مبيعات_${selectedCustomer?.name || "الزبون"}.csv`);
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">مبيعات الزبائن</h1>
        <p className="text-muted-foreground mt-2">
          عرض مفصل لمبيعات كل زبون مع إحصائيات وتقارير
        </p>
      </div>

      {/* Top Customers */}
      <Card>
        <CardHeader>
          <CardTitle>أفضل الزبائن</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {topCustomers.map((customer: any) => (
              <div
                key={customer.id}
                className="p-4 border rounded-lg hover:bg-accent cursor-pointer transition"
                onClick={() => setSelectedCustomerId(customer.id)}
              >
                <div className="font-medium text-sm">{customer.name}</div>
                <div className="text-2xl font-bold mt-2">{formatCurrency(customer.totalSales)}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {customer.orderCount} طلب
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Search and Select Customer */}
      <Card>
        <CardHeader>
          <CardTitle>اختر الزبون</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="ابحث عن الزبون..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
            {filteredCustomers.map((customer: any) => {
              const custSales = sales.filter((s: any) => s.customerId === customer.id);
              const custTotal = custSales.reduce(
                (sum: number, s: any) => sum + parseFloat(s.finalTotal || "0"),
                0
              );
              return (
                <button
                  key={customer.id}
                  onClick={() => setSelectedCustomerId(customer.id)}
                  className={`p-3 border rounded-lg text-left transition ${
                    selectedCustomerId === customer.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "hover:border-primary"
                  }`}
                >
                  <div className="font-medium">{customer.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {customer.phone || "بدون هاتف"}
                  </div>
                  <div className="text-sm mt-1">
                    {custSales.length} طلب • {formatCurrency(custTotal)}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Customer Details */}
      {selectedCustomerId && selectedCustomer && (
        <>
          {/* Customer Info and Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">الزبون</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{selectedCustomer.name}</div>
                <p className="text-xs text-muted-foreground mt-1">{selectedCustomer.phone}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">إجمالي المبيعات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalSales)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  <TrendingUp className="w-3 h-3 inline ml-1" />
                  إجمالي الإيرادات
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">عدد الطلبات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalOrders}</div>
                <p className="text-xs text-muted-foreground mt-1">طلب مسجل</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">متوسط الطلب</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(averageOrderValue)}</div>
                <p className="text-xs text-muted-foreground mt-1">متوسط القيمة</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Line Chart - Sales Over Time */}
            <Card>
              <CardHeader>
                <CardTitle>تطور المبيعات</CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="amount"
                        stroke="#3b82f6"
                        name="المبلغ"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    لا توجد بيانات
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pie Chart - Mixture Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>توزيع الخلطات</CardTitle>
              </CardHeader>
              <CardContent>
                {mixtureDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={mixtureDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {mixtureDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    لا توجد بيانات
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Orders Table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>تفاصيل الطلبات</CardTitle>
              <div className="space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    generateSalesPDF(selectedCustomer, customerSales, {
                      totalSales,
                      totalOrders,
                      averageOrderValue,
                      totalItems,
                    })
                  }
                >
                  <FileText className="w-4 h-4 ml-2" />
                  PDF
                </Button>
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-4 h-4 ml-2" />
                  طباعة
                </Button>
                <Button size="sm" variant="outline" onClick={handleDownload}>
                  <Download className="w-4 h-4 ml-2" />
                  تحميل
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>رقم الطلب</TableHead>
                      <TableHead>التاريخ</TableHead>
                      <TableHead>الخلطة</TableHead>
                      <TableHead>الكمية</TableHead>
                      <TableHead>السعر للوحدة</TableHead>
                      <TableHead>الإجمالي</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customerSales.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          لا توجد طلبات لهذا الزبون
                        </TableCell>
                      </TableRow>
                    ) : (
                      customerSales.flatMap((sale: any) =>
                        sale.saleItems?.map((item: any, idx: number) => (
                          <TableRow key={`${sale.id}-${idx}`}>
                            <TableCell className="font-medium">{sale.saleCode}</TableCell>
                            <TableCell>
                              {new Date(sale.saleDate).toLocaleDateString("ar-IQ")}
                            </TableCell>
                            <TableCell>{item.mixtureName || "غير معروف"}</TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                            <TableCell className="font-medium">
                              {formatCurrency(
                                parseFloat(item.quantity || "0") * parseFloat(item.unitPrice || "0")
                              )}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`px-2 py-1 rounded text-xs font-medium ${
                                  sale.status === "COMPLETED"
                                    ? "bg-green-100 text-green-800"
                                    : sale.status === "PENDING"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {sale.status === "COMPLETED"
                                  ? "مكتمل"
                                  : sale.status === "PENDING"
                                  ? "قيد الانتظار"
                                  : "ملغى"}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Button size="sm" variant="ghost">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )) || []
                      )
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>ملخص المبيعات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي الطلبات</p>
                  <p className="text-2xl font-bold">{totalOrders}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي الخلطات</p>
                  <p className="text-2xl font-bold">{totalItems}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي المبيعات</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(totalSales)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">متوسط الطلب</p>
                  <p className="text-2xl font-bold">{formatCurrency(averageOrderValue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

