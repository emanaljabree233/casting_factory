import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { materialsRouter } from "./routers/materials";
import { mixturesRouter } from "./routers/mixtures";
import { salesRouter } from "./routers/sales";
import { expensesRouter } from "./routers/expenses";
import { auditRouter } from "./routers/audit";

export const appRouter = router({
  system: systemRouter,
  audit: auditRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  materials: materialsRouter,
  mixtures: mixturesRouter,
  sales: salesRouter,
  expenses: expensesRouter,
});

export type AppRouter = typeof appRouter;
