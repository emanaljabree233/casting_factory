import { jsPDF } from "jspdf";
import "jspdf-autotable";

interface SaleItem {
  mixtureName: string;
  quantity: string;
  unitPrice: string;
}

interface Sale {
  saleCode: string;
  saleDate: string | Date;
  finalTotal: string | null;
  status: string | null;
  saleItems?: SaleItem[];
}

interface Customer {
  name: string;
  phone?: string | null;
  address?: string | null;
  customerCode: string;
}

export const generateSalesPDF = (
  customer: Customer,
  sales: Sale[],
  stats: {
    totalSales: number;
    totalOrders: number;
    averageOrderValue: number;
    totalItems: number;
  }
) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Set Arabic font
  doc.setFont("Arial", "normal");

  // Header
  doc.setFontSize(20);
  doc.setTextColor(0, 102, 204);
  doc.text("تقرير مبيعات الزبون", 190, 20, { align: "right" });

  // Company Info
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("نظام إدارة مصنع الصب", 190, 28, { align: "right" });
  doc.text(`التاريخ: ${new Date().toLocaleDateString("ar-IQ")}`, 190, 34, { align: "right" });

  // Customer Info Section
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.setFont("Arial", "bold");
  doc.text("بيانات الزبون", 190, 45, { align: "right" });

  doc.setFont("Arial", "normal");
  doc.setFontSize(10);
  doc.text(`الاسم: ${customer.name}`, 190, 52, { align: "right" });
  doc.text(`الرمز: ${customer.customerCode}`, 190, 58, { align: "right" });
  if (customer.phone) {
    doc.text(`الهاتف: ${customer.phone}`, 190, 64, { align: "right" });
  }
  if (customer.address) {
    doc.text(`العنوان: ${customer.address}`, 190, 70, { align: "right" });
  }

  // Statistics Section
  doc.setFont("Arial", "bold");
  doc.setFontSize(12);
  doc.text("الإحصائيات", 190, 80, { align: "right" });

  doc.setFont("Arial", "normal");
  doc.setFontSize(10);
  const statsY = 88;
  doc.text(
    `إجمالي المبيعات: ${formatCurrencyArabic(stats.totalSales)}`,
    190,
    statsY,
    { align: "right" }
  );
  doc.text(`عدد الطلبات: ${stats.totalOrders}`, 190, statsY + 6, { align: "right" });
  doc.text(
    `متوسط الطلب: ${formatCurrencyArabic(stats.averageOrderValue)}`,
    190,
    statsY + 12,
    { align: "right" }
  );
  doc.text(`إجمالي الخلطات: ${stats.totalItems}`, 190, statsY + 18, { align: "right" });

  // Sales Table
  doc.setFont("Arial", "bold");
  doc.setFontSize(12);
  doc.text("تفاصيل الطلبات", 190, statsY + 30, { align: "right" });

  const tableData = sales.flatMap((sale) =>
    sale.saleItems?.map((item) => [
      sale.saleCode,
      new Date(sale.saleDate).toLocaleDateString("ar-IQ"),
      item.mixtureName || "غير معروف",
      item.quantity,
      formatCurrencyArabic(item.unitPrice),
      formatCurrencyArabic(
        (parseFloat(item.quantity || "0") * parseFloat(item.unitPrice || "0")).toString()
      ),
      getStatusArabic(sale.status || ""),
    ]) || []
  );

  (doc as any).autoTable({
    head: [
      [
        "رقم الطلب",
        "التاريخ",
        "الخلطة",
        "الكمية",
        "السعر للوحدة",
        "الإجمالي",
        "الحالة",
      ],
    ],
    body: tableData,
    startY: statsY + 38,
    margin: { right: 10, left: 10 },
    styles: {
      font: "Arial",
      fontSize: 9,
      textColor: [0, 0, 0],
      halign: "right",
    },
    headStyles: {
      fillColor: [0, 102, 204],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [240, 240, 240],
    },
  });

  // Summary Section
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFont("Arial", "bold");
  doc.setFontSize(11);
  doc.text("ملخص المبيعات", 190, finalY, { align: "right" });

  doc.setFont("Arial", "normal");
  doc.setFontSize(10);
  doc.text(
    `إجمالي المبيعات: ${formatCurrencyArabic(stats.totalSales)}`,
    190,
    finalY + 8,
    { align: "right" }
  );

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    "تم إنشاء هذا التقرير بواسطة نظام إدارة مصنع الصب",
    190,
    doc.internal.pageSize.height - 10,
    { align: "right" }
  );

  // Save PDF
  doc.save(`مبيعات_${customer.name}_${new Date().toISOString().split("T")[0]}.pdf`);
};

function formatCurrencyArabic(value: string | number | null | undefined): string {
  if (!value) return "0.00 د.ع";
  const num = parseFloat(value as string);
  return `${num.toFixed(2)} د.ع`;
}

function getStatusArabic(status: string): string {
  const statusMap: { [key: string]: string } = {
    COMPLETED: "مكتمل",
    PENDING: "قيد الانتظار",
    CANCELLED: "ملغى",
  };
  return statusMap[status] || status;
}

