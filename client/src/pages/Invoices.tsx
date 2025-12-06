import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, Download } from "lucide-react";

export default function Invoices() {
  const { data: invoices } = trpc.sales.listInvoices.useQuery();
  const { data: sales } = trpc.sales.listSales.useQuery();
  const { data: customers } = trpc.sales.listCustomers.useQuery();

  const handleDownloadPDF = (invoiceId: string) => {
    // TODO: تطبيق تصدير الفاتورة كـ PDF
    console.log("Download PDF for invoice:", invoiceId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">الفواتير</h1>
        <p className="text-muted-foreground mt-2">
          عرض وإدارة الفواتير والدفعات
        </p>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الفواتير</CardTitle>
        </CardHeader>
        <CardContent>
          {invoices && invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>الزبون</TableHead>
                    <TableHead>تاريخ الفاتورة</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>الضريبة</TableHead>
                    <TableHead>المجموع</TableHead>
                    <TableHead>حالة الدفع</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => {
                    const sale = sales?.find((s) => s.id === invoice.saleId);
                    const customer = customers?.find(
                      (c) => c.id === sale?.customerId
                    );

                    return (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">
                          {invoice.invoiceNumber}
                        </TableCell>
                        <TableCell>{customer?.name || "-"}</TableCell>
                        <TableCell>
                          {new Date(invoice.invoiceDate).toLocaleDateString(
                            "ar-SA"
                          )}
                        </TableCell>
                        <TableCell>
                          {parseFloat(invoice.subtotal || "0").toFixed(2)} د.ع
                        </TableCell>
                        <TableCell>
                          {parseFloat(invoice.taxAmount || "0").toFixed(2)} د.ع
                        </TableCell>
                        <TableCell>
                          {parseFloat(invoice.totalAmount || "0").toFixed(2)}{" "}
                          د.ع
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              invoice.paymentStatus === "PAID"
                                ? "bg-green-100 text-green-800"
                                : invoice.paymentStatus === "PARTIAL"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {invoice.paymentStatus === "PAID"
                              ? "مدفوعة"
                              : invoice.paymentStatus === "PARTIAL"
                              ? "مدفوعة جزئياً"
                              : "غير مدفوعة"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1"
                            onClick={() => handleDownloadPDF(invoice.id)}
                          >
                            <Download className="w-4 h-4" />
                            تحميل
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>لا توجد فواتير حالياً</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

