import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  getSales,
  getSaleById,
  createSale,
  updateSale,
  createSaleItem,
  getSaleItems,
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  getMixtureById,
  getSystemSetting,
} from "../db";
import { randomUUID } from "crypto";

export const salesRouter = router({
  // ============ Customers ============

  listCustomers: protectedProcedure.query(async () => {
    return await getCustomers();
  }),

  getCustomer: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await getCustomerById(input.id);
    }),

  createCustomer: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "اسم الزبون مطلوب"),
        phone: z.string().optional(),
        email: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
        taxId: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const customerCode = `CUST-${Date.now()}`;

      await createCustomer({
        id,
        customerCode,
        name: input.name,
        phone: input.phone,
        email: input.email,
        address: input.address,
        city: input.city,
        country: input.country,
        taxId: input.taxId,
        notes: input.notes,
        isActive: true,
      });

      return { id, customerCode, ...input };
    }),

  updateCustomer: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
        taxId: z.string().optional(),
        notes: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await updateCustomer(id, updates);
      return { success: true };
    }),

  // ============ Sales ============

  listSales: protectedProcedure.query(async () => {
    return await getSales();
  }),

  getSale: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await getSaleById(input.id);
    }),

  create: protectedProcedure
    .input(
      z.object({
        customerId: z.string(),
        saleDate: z.string(),
        totalPrice: z.string(),
        taxAmount: z.string(),
        finalTotal: z.string(),
        paymentStatus: z.enum(["COMPLETED", "PENDING", "CANCELLED"]),
        mixtures: z.array(
          z.object({
            mixtureId: z.string(),
            quantity: z.string(),
            unitPrice: z.string(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const saleCode = `SALE-${Date.now()}`;

      await createSale({
        id,
        saleCode,
        customerId: input.customerId,
        saleDate: new Date(input.saleDate),
        totalPrice: input.totalPrice,
        taxAmount: input.taxAmount,
        finalTotal: input.finalTotal,
        status: input.paymentStatus as "COMPLETED" | "PENDING" | "CANCELLED",
      });

      // إضافة عناصر المبيعة
      for (const mixture of input.mixtures) {
        const itemId = randomUUID();
        await createSaleItem({
          id: itemId,
          saleId: id,
          mixtureId: mixture.mixtureId,
          quantity: mixture.quantity,
          unitPrice: mixture.unitPrice,
          totalPrice: (parseFloat(mixture.quantity) * parseFloat(mixture.unitPrice)).toString(),
        });
      }

      return { id, saleCode, ...input };
    }),

  createSale: protectedProcedure
    .input(
      z.object({
        customerId: z.string(),
        saleDate: z.string(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const saleCode = `SALE-${Date.now()}`;

      await createSale({
        id,
        saleCode,
        customerId: input.customerId,
        saleDate: new Date(input.saleDate),
        totalCost: "0",
        totalPrice: "0",
        taxAmount: "0",
        finalTotal: "0",
        status: "PENDING",
        notes: input.notes,
      });

      return { id, saleCode, ...input };
    }),

  // إضافة بند للمبيعة
  addSaleItem: protectedProcedure
    .input(
      z.object({
        saleId: z.string(),
        mixtureId: z.string(),
        quantity: z.string(),
        unitPrice: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const totalPrice = (
        parseFloat(input.quantity) * parseFloat(input.unitPrice)
      ).toString();

      await createSaleItem({
        id,
        saleId: input.saleId,
        mixtureId: input.mixtureId,
        quantity: input.quantity,
        unitPrice: input.unitPrice,
        totalPrice,
      });

      // تحديث إجمالي المبيعة
      const saleItems = await getSaleItems(input.saleId);
      const totalPrice_sum = saleItems
        .reduce((sum, item) => sum + parseFloat(item.totalPrice || "0"), 0)
        .toString();

      const taxRate = parseFloat(
        (await getSystemSetting("tax_rate")) || "15"
      );
      const taxAmount = (
        parseFloat(totalPrice_sum) * (taxRate / 100)
      ).toString();
      const finalTotal = (
        parseFloat(totalPrice_sum) + parseFloat(taxAmount)
      ).toString();

      await updateSale(input.saleId, {
        totalPrice: totalPrice_sum,
        taxAmount,
        finalTotal,
      });

      return { success: true, id };
    }),

  getSaleItems: protectedProcedure
    .input(z.object({ saleId: z.string() }))
    .query(async ({ input }) => {
      return await getSaleItems(input.saleId);
    }),

  // إكمال المبيعة وإنشاء فاتورة
  completeSale: protectedProcedure
    .input(z.object({ saleId: z.string() }))
    .mutation(async ({ input }) => {
      const sale = await getSaleById(input.saleId);

      if (!sale) {
        throw new Error("المبيعة غير موجودة");
      }

      if (sale.status === "COMPLETED") {
        throw new Error("المبيعة تم إكمالها بالفعل");
      }

      // تحديث حالة المبيعة
      await updateSale(input.saleId, { status: "COMPLETED" });

      // إنشاء فاتورة
      const invoiceId = randomUUID();
      const invoiceNumber = `INV-${Date.now()}`;
      const taxRate = parseFloat(
        (await getSystemSetting("tax_rate")) || "15"
      );

      await createInvoice({
        id: invoiceId,
        invoiceNumber,
        saleId: input.saleId,
        invoiceDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        subtotal: sale.totalPrice || "0",
        taxRate: taxRate.toString(),
        taxAmount: sale.taxAmount || "0",
        totalAmount: sale.finalTotal || "0",
        paymentStatus: "UNPAID",
      });

      return { success: true, invoiceId, invoiceNumber };
    }),

  // ============ Invoices ============

  listInvoices: protectedProcedure.query(async () => {
    return await getInvoices();
  }),

  getInvoice: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await getInvoiceById(input.id);
    }),

  updateInvoiceStatus: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID"]),
      })
    )
    .mutation(async ({ input }) => {
      await updateInvoice(input.id, { paymentStatus: input.paymentStatus });
      return { success: true };
    }),
});

