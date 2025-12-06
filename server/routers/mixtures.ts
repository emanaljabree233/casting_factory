import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getMixtures,
  getMixtureById,
  createMixture,
  updateMixture,
  createMixtureComponent,
  getMixtureComponents,
  getRawMaterialById,
  updateRawMaterial,
  createMaterialMovement,
} from "../db";
import { randomUUID } from "crypto";

export const mixturesRouter = router({
  // الحصول على قائمة الخلطات
  list: protectedProcedure.query(async () => {
    return await getMixtures();
  }),

  // الحصول على خلطة واحدة
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return await getMixtureById(input.id);
    }),

  // إنشاء خلطة جديدة
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "اسم الخلطة مطلوب"),
        description: z.string().optional(),
        productionDate: z.string(),
        outputQuantity: z.string(),
        outputUnit: z.string(),
        profitMarginPercent: z.string().default("20"),
        mixtureType: z.enum(["READY", "CUSTOM"]).default("READY"),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const mixtureCode = `MIX-${Date.now()}`;

      await createMixture({
        id,
        mixtureCode,
        name: input.name,
        description: input.description,
        productionDate: new Date(input.productionDate),
        outputQuantity: input.outputQuantity,
        outputUnit: input.outputUnit,
        profitMarginPercent: input.profitMarginPercent,
        totalInputCost: "0",
        status: "PLANNED",
      });

      return { id, mixtureCode, ...input };
    }),

  // تحديث خلطة
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        profitMarginPercent: z.string().optional(),
        status: z.enum(["PLANNED", "EXECUTED", "CANCELLED"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await updateMixture(id, updates);
      return { success: true };
    }),

  // إضافة مكون للخلطة
  addComponent: protectedProcedure
    .input(
      z.object({
        mixtureId: z.string(),
        materialId: z.string(),
        quantityRequired: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const id = randomUUID();
      const material = await getRawMaterialById(input.materialId);

      if (!material) {
        throw new Error("المادة الخام غير موجودة");
      }

      const unitCost = material.weightedAvgCost || "0";
      const totalCost = (
        parseFloat(input.quantityRequired) * parseFloat(unitCost)
      ).toString();

      await createMixtureComponent({
        id,
        mixtureId: input.mixtureId,
        materialId: input.materialId,
        quantityRequired: input.quantityRequired,
        unitCost,
        totalCost,
      });

      // تحديث إجمالي تكلفة الخلطة
      const components = await getMixtureComponents(input.mixtureId);
      const totalInputCost = components
        .reduce((sum, comp) => sum + parseFloat(comp.totalCost || "0"), 0)
        .toString();

      await updateMixture(input.mixtureId, { totalInputCost });

      return { success: true, id };
    }),

  // الحصول على مكونات الخلطة
  getComponents: protectedProcedure
    .input(z.object({ mixtureId: z.string() }))
    .query(async ({ input }) => {
      return await getMixtureComponents(input.mixtureId);
    }),

  // حذف خلطة
  delete: protectedProcedure
    .input(z.object({ mixtureId: z.string() }))
    .mutation(async ({ input }) => {
      const mixture = await getMixtureById(input.mixtureId);
      if (!mixture) throw new Error("الخلطة غير موجودة");
      await updateMixture(input.mixtureId, { status: "CANCELLED" });
      return { success: true };
    }),

  // تنفيذ الخلطة (خصم المواد من المخزون)
  execute: protectedProcedure
    .input(z.object({ mixtureId: z.string() }))
    .mutation(async ({ input }) => {
      const mixture = await getMixtureById(input.mixtureId);

      if (!mixture) {
        throw new Error("الخلطة غير موجودة");
      }

      if (mixture.status === "EXECUTED") {
        throw new Error("الخلطة تم تنفيذها بالفعل");
      }

      const components = await getMixtureComponents(input.mixtureId);

      // خصم كل مكون من المخزون
      for (const component of components) {
        const material = await getRawMaterialById(component.materialId);

        if (!material) {
          throw new Error(`المادة ${component.materialId} غير موجودة`);
        }

        const currentQty = parseFloat(material.currentQuantity || "0");
        const requiredQty = parseFloat(component.quantityRequired || "0");

        if (currentQty < requiredQty) {
          throw new Error(
            `الكمية المتاحة من ${material.name} غير كافية (المتاح: ${currentQty}, المطلوب: ${requiredQty})`
          );
        }

        // إنشاء حركة خصم
        const movementId = randomUUID();
        await createMaterialMovement({
          id: movementId,
          materialId: component.materialId,
          movementType: "OUT",
          quantity: component.quantityRequired,
          unitPrice: "0",
          totalCost: component.totalCost,
          referenceType: "MIXTURE_USE",
          referenceId: input.mixtureId,
        });

        // تحديث الكمية
        const newQty = (currentQty - requiredQty).toString();
        await updateRawMaterial(component.materialId, {
          currentQuantity: newQty,
        });
      }

      // تحديث حالة الخلطة
      await updateMixture(input.mixtureId, { status: "EXECUTED" });

      return { success: true };
    }),
});

