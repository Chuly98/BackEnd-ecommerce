import { Router } from "express";
import {
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    getDashboardStats
} from "../controllers/finance.controller.js";
import { requireAuthentication } from "../middlewares/auth.middleware.js";

const router = Router();

// Rutas de transacciones
router.get("/transactions", requireAuthentication, getTransactions);
router.post("/transactions", requireAuthentication, createTransaction);
router.put("/transactions/:id", requireAuthentication, updateTransaction);
router.delete("/transactions/:id", requireAuthentication, deleteTransaction);

// Ruta de estadísticas del dashboard
router.get("/dashboard", requireAuthentication, getDashboardStats);

export default router;
