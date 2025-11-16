import { Router } from "express";
import {
    getBudgets,
    createOrUpdateBudget,
    deleteBudget,
    getBudgetAlerts
} from "../controllers/budget.controller.js";
import { requireAuthentication } from "../middlewares/auth.middleware.js";

const router = Router();

// Rutas de presupuestos
router.get("/", requireAuthentication, getBudgets);
router.post("/", requireAuthentication, createOrUpdateBudget);
router.delete("/:id", requireAuthentication, deleteBudget);
router.get("/alerts", requireAuthentication, getBudgetAlerts);

export default router;
