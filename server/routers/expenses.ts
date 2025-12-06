import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getExpenses,
  getExpenseById,
  createExpense,
  getExpenseCategories,
  createExpenseCategory,
} from "../db";
import { randomUUID } from "crypto";

export const expensesRouter = router({
  // الحصول على قائمة المصروفات
  list: protectedProcedure.query(async () => {
    return await getExpenses();
  }),

  // الحصول على مصروف واحد
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await getExpenseById(input.id);
    }),

  // إنشاء مصروف جديد
  create: protectedProcedure
    .input(
      z.object({
        categoryId: z.string(),
        amount: z.string(),
        expenseDate: z.string(),
        description: z.string().optional(),
        paymentMethod: z.string().default("CASH"),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const expenseCode = `EXP-${Date.now()}`;

      await createExpense({
        id,
        expenseCode,
        categoryId: input.categoryId,
        amount: input.amount,
        expenseDate: new Date(input.expenseDate),
        description: input.description,
        paymentMethod: input.paymentMethod,
        notes: input.notes,
      });

      return { id, expenseCode, ...input };
    }),

  // الحصول على فئات المصروفات
  listCategories: protectedProcedure.query(async () => {
    return await getExpenseCategories();
  }),

  // إنشاء فئة مصروف جديدة
  createCategory: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "اسم الفئة مطلوب"),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();

      await createExpenseCategory({
        id,
        name: input.name,
        description: input.description,
        isActive: true,
      });

      return { id, ...input };
    }),
});

