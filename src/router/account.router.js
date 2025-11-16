import { Router } from "express";
import {
    getAccounts,
    createAccount,
    updateAccount,
    deleteAccount,
    getTotalBalance
} from "../controllers/account.controller.js";
import { requireAuthentication } from "../middlewares/auth.middleware.js";

const router = Router();

// Rutas de cuentas
router.get("/", requireAuthentication, getAccounts);
router.post("/", requireAuthentication, createAccount);
router.put("/:id", requireAuthentication, updateAccount);
router.delete("/:id", requireAuthentication, deleteAccount);
router.get("/balance/total", requireAuthentication, getTotalBalance);

export default router;
