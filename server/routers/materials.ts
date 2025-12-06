import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getRawMaterials,
  getRawMaterialById,
  createRawMaterial,
  updateRawMaterial,
  createMaterialMovement,
  getMaterialMovements,
} from "../db";
import { randomUUID } from "crypto";

export const materialsRouter = router({
  // الحصول على قائمة المواد الخام
  list: protectedProcedure.query(async () => {
    return await getRawMaterials();
  }),

  // الحصول على مادة واحدة
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await getRawMaterialById(input.id);
    }),

  // إنشاء مادة خام جديدة
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "اسم المادة مطلوب"),
        unit: z.string().min(1, "وحدة القياس مطلوبة"),
        minimumThreshold: z.string().default("0"),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      await createRawMaterial({
        id,
        name: input.name,
        unit: input.unit,
        minimumThreshold: input.minimumThreshold,
        currentQuantity: "0",
        unitPrice: "0",
        weightedAvgCost: "0",
        isActive: true,
      });
      return { id, ...input };
    }),

  // تحديث مادة خام
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        unit: z.string().optional(),
        minimumThreshold: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await updateRawMaterial(id, updates);
      return { success: true };
    }),

  // إضافة حركة مادة (إضافة أو خصم)
  addMovement: protectedProcedure
    .input(
      z.object({
        materialId: z.string(),
        movementType: z.enum(["IN", "OUT"]),
        quantity: z.string(),
        unitPrice: z.string().default("0"),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const totalCost = (
        parseFloat(input.quantity) * parseFloat(input.unitPrice)
      ).toString();

      await createMaterialMovement({
        id,
        materialId: input.materialId,
        movementType: input.movementType,
        quantity: input.quantity,
        unitPrice: input.unitPrice,
        totalCost,
        referenceType: "MANUAL",
        referenceId: undefined,
        notes: input.notes,
      });

      // تحديث الكمية الحالية والـ WAC
      const material = await getRawMaterialById(input.materialId);
      if (material) {
        const currentQty = parseFloat(material.currentQuantity || "0");
        const newQty = parseFloat(input.quantity);
        const currentWAC = parseFloat(material.weightedAvgCost || "0");
        const newUnitPrice = parseFloat(input.unitPrice);

        let updatedQuantity = currentQty;
        let updatedWAC = currentWAC;

        if (input.movementType === "IN") {
          // حساب متوسط التكلفة المرجح
          const totalCostBefore = currentQty * currentWAC;
          const totalCostAfter = totalCostBefore + newQty * newUnitPrice;
          updatedQuantity = currentQty + newQty;
          updatedWAC = updatedQuantity > 0 ? totalCostAfter / updatedQuantity : 0;
        } else {
          // خصم من المخزون
          updatedQuantity = Math.max(0, currentQty - newQty);
        }

        await updateRawMaterial(input.materialId, {
          currentQuantity: updatedQuantity.toString(),
          weightedAvgCost: updatedWAC.toString(),
          unitPrice: newUnitPrice.toString(),
        });
      }

      return { success: true, id };
    }),

  // الحصول على حركات المادة
  getMovements: protectedProcedure
    .input(z.object({ materialId: z.string() }))
    .query(async ({ input }) => {
      return await getMaterialMovements(input.materialId);
    }),
});

