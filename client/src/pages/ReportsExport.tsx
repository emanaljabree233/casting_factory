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
import { formatCurrency } from "@/const";
import { generateSalesPDF } from "@/lib/pdfGenerator";
import { FileText, Download, CheckCircle } from "lucide-react";

export default function ReportsExport() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCustomers, setSelectedCustomers] = useState<Set<string>>(new Set());
  const [isExporting, setIsExporting] = useState(false);

  // الحصول على قائمة الزبائن
  const { data: customers = [] } = trpc.sales.listCustomers.useQuery();

  // الحصول على المبيعات
  const { data: sales = [] } = trpc.sales.listSales.useQuery();

  // تصفية الزبائن حسب البحث
  const filteredCustomers = customers.filter((customer: any) =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.customerCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // حساب إحصائيات الزبون
  const getCustomerStats = (customerId: string) => {
    const custSales = sales.filter((s: any) => s.customerId === customerId);
    const totalSales = custSales.reduce(
      (sum: number, s: any) => sum + parseFloat(s.finalTotal || "0"),
      0
    );
    const totalItems = custSales.reduce(
      (sum: number, s: any) => sum + (s.saleItems?.length || 0),
      0
    );
    const averageOrderValue = custSales.length > 0 ? totalSales / custSales.length : 0;

    return {
      totalSales,
      totalOrders: custSales.length,
      totalItems,
      averageOrderValue,
      sales: custSales,
    };
  };

  // تبديل اختيار الزبون
  const toggleCustomer = (customerId: string) => {
    const newSelected = new Set(selectedCustomers);
    if (newSelected.has(customerId)) {
      newSelected.delete(customerId);
    } else {
      newSelected.add(customerId);
    }
    setSelectedCustomers(newSelected);
  };

  // اختيار جميع الزبائن
  const selectAll = () => {
    if (selectedCustomers.size === filteredCustomers.length) {
      setSelectedCustomers(new Set());
    } else {
      setSelectedCustomers(new Set(filteredCustomers.map((c: any) => c.id)));
    }
  };

  // تصدير PDF لزبون واحد
  const exportSinglePDF = (customer: any) => {
    const stats = getCustomerStats(customer.id);
    generateSalesPDF(customer, stats.sales, {
      totalSales: stats.totalSales,
      totalOrders: stats.totalOrders,
      totalItems: stats.totalItems,
      averageOrderValue: stats.averageOrderValue,
    });
  };

  // تصدير PDF لعدة زبائن
  const exportMultiplePDF = async () => {
    setIsExporting(true);
    try {
      const selectedCustomersArray = Array.from(selectedCustomers);
      for (const customerId of selectedCustomersArray) {
        const customer = customers.find((c: any) => c.id === customerId);
        if (customer) {
          const stats = getCustomerStats(customer.id);
          generateSalesPDF(customer, stats.sales, {
            totalSales: stats.totalSales,
            totalOrders: stats.totalOrders,
            totalItems: stats.totalItems,
            averageOrderValue: stats.averageOrderValue,
          });
          // تأخير صغير بين التصديرات
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    } finally {
      setIsExporting(false);
    }
  };

  // تصدير CSV شامل
  const exportCSV = () => {
    const headers = [
      "اسم الزبون",
      "رمز الزبون",
      "إجمالي المبيعات",
      "عدد الطلبات",
      "متوسط الطلب",
      "إجمالي الخلطات",
    ];

    const rows = filteredCustomers.map((customer: any) => {
      const stats = getCustomerStats(customer.id);
      return [
        customer.name,
        customer.customerCode,
        stats.totalSales.toFixed(2),
        stats.totalOrders,
        stats.averageOrderValue.toFixed(2),
        stats.totalItems,
      ];
    });

    const csv = [headers, ...rows]
      .map((row: any) => row.map((cell: any) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `تقرير_الزبائن_${new Date().toISOString().split("T")[0]}.csv`);
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">تصدير التقارير</h1>
        <p className="text-muted-foreground mt-2">
          تصدير تقارير مبيعات الزبائن بصيغة PDF أو CSV
        </p>
      </div>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>خيارات التصدير</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={exportCSV}
              disabled={filteredCustomers.length === 0}
            >
              <Download className="w-4 h-4 ml-2" />
              تصدير CSV
            </Button>
            <Button
              onClick={exportMultiplePDF}
              disabled={selectedCustomers.size === 0 || isExporting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <FileText className="w-4 h-4 ml-2" />
              {isExporting ? "جاري التصدير..." : `تصدير PDF (${selectedCustomers.size})`}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search and Select */}
      <Card>
        <CardHeader>
          <CardTitle>اختر الزبائن</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="ابحث عن الزبون..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={selectAll}
            >
              {selectedCustomers.size === filteredCustomers.length && filteredCustomers.length > 0
                ? "إلغاء التحديد"
                : "تحديد الكل"}
            </Button>
            <span className="text-sm text-muted-foreground">
              {selectedCustomers.size} من {filteredCustomers.length} مختار
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الزبائن</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <input
                      type="checkbox"
                      checked={
                        selectedCustomers.size === filteredCustomers.length &&
                        filteredCustomers.length > 0
                      }
                      onChange={selectAll}
                      className="rounded"
                    />
                  </TableHead>
                  <TableHead>اسم الزبون</TableHead>
                  <TableHead>الرمز</TableHead>
                  <TableHead>الهاتف</TableHead>
                  <TableHead>إجمالي المبيعات</TableHead>
                  <TableHead>عدد الطلبات</TableHead>
                  <TableHead>متوسط الطلب</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      لا توجد زبائن
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCustomers.map((customer: any) => {
                    const stats = getCustomerStats(customer.id);
                    const isSelected = selectedCustomers.has(customer.id);

                    return (
                      <TableRow
                        key={customer.id}
                        className={isSelected ? "bg-blue-50" : ""}
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleCustomer(customer.id)}
                            className="rounded"
                          />
                        </TableCell>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.customerCode}</TableCell>
                        <TableCell>{customer.phone || "-"}</TableCell>
                        <TableCell className="text-green-600 font-medium">
                          {formatCurrency(stats.totalSales)}
                        </TableCell>
                        <TableCell>{stats.totalOrders}</TableCell>
                        <TableCell>{formatCurrency(stats.averageOrderValue)}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => exportSinglePDF(customer)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <FileText className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>ملخص التصدير</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">إجمالي الزبائن</p>
              <p className="text-2xl font-bold">{customers.length}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">الزبائن المختارين</p>
              <p className="text-2xl font-bold text-blue-600">{selectedCustomers.size}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">إجمالي المبيعات</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(
                  Array.from(selectedCustomers).reduce((sum, customerId) => {
                    const stats = getCustomerStats(customerId);
                    return sum + stats.totalSales;
                  }, 0)
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">إجمالي الطلبات</p>
              <p className="text-2xl font-bold">
                {Array.from(selectedCustomers).reduce((sum, customerId) => {
                  const stats = getCustomerStats(customerId);
                  return sum + stats.totalOrders;
                }, 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

