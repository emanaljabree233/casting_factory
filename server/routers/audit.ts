import { z } from "zod";
import { protectedProcedure, router, adminProcedure } from "../_core/trpc";
import {
  getAuditLogs,
  getAuditLogsByUser,
  getAuditLogsByTable,
  createAuditLog,
} from "../db";
import { randomUUID } from "crypto";

export const auditRouter = router({
  // الحصول على جميع سجلات التدقيق (للمسؤول فقط)
  getAllLogs: adminProcedure.query(async () => {
    return await getAuditLogs();
  }),

  // الحصول على سجلات تدقيق مستخدم معين
  getUserLogs: adminProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input }) => {
      return await getAuditLogsByUser(input.userId);
    }),

  // الحصول على سجلات تدقيق جدول معين
  getTableLogs: adminProcedure
    .input(z.object({ tableName: z.string() }))
    .query(async ({ input }) => {
      return await getAuditLogsByTable(input.tableName);
    }),

  // تسجيل عملية حذف
  logDelete: protectedProcedure
    .input(
      z.object({
        tableName: z.string(),
        recordId: z.string(),
        oldData: z.record(z.string(), z.any()),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await createAuditLog({
        id: randomUUID(),
        userId: ctx.user?.openId || "unknown",
        action: "DELETE",
        tableName: input.tableName,
        recordId: input.recordId,
        oldData: JSON.stringify(input.oldData),
        newData: undefined,
        description: input.description || `تم حذف سجل من جدول ${input.tableName}`,
        ipAddress: ctx.req?.ip,
      });

      return { success: true };
    }),

  // تسجيل عملية تعديل
  logUpdate: protectedProcedure
    .input(
      z.object({
        tableName: z.string(),
        recordId: z.string(),
        oldData: z.record(z.string(), z.any()),
        newData: z.record(z.string(), z.any()),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await createAuditLog({
        id: randomUUID(),
        userId: ctx.user?.openId || "unknown",
        action: "UPDATE",
        tableName: input.tableName,
        recordId: input.recordId,
        oldData: JSON.stringify(input.oldData),
        newData: JSON.stringify(input.newData),
        description: input.description || `تم تعديل سجل في جدول ${input.tableName}`,
        ipAddress: ctx.req?.ip || undefined,
      });

      return { success: true };
    }),

  // تسجيل عملية إنشاء
  logCreate: protectedProcedure
    .input(
      z.object({
        tableName: z.string(),
        recordId: z.string(),
        newData: z.record(z.string(), z.any()),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await createAuditLog({
        id: randomUUID(),
        userId: ctx.user?.openId || "unknown",
        action: "CREATE",
        tableName: input.tableName,
        recordId: input.recordId,
        oldData: undefined,
        newData: JSON.stringify(input.newData),
        description: input.description || `تم إنشاء سجل جديد في جدول ${input.tableName}`,
        ipAddress: ctx.req?.ip || undefined,
      });

      return { success: true };
    }),
});

