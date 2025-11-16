import { Router } from "express";
import {
    getGoals,
    createGoal,
    updateGoal,
    addProgressToGoal,
    deleteGoal
} from "../controllers/goal.controller.js";
import { requireAuthentication } from "../middlewares/auth.middleware.js";

const router = Router();

// Rutas de metas financieras
router.get("/", requireAuthentication, getGoals);
router.post("/", requireAuthentication, createGoal);
router.put("/:id", requireAuthentication, updateGoal);
router.post("/:id/progress", requireAuthentication, addProgressToGoal);
router.delete("/:id", requireAuthentication, deleteGoal);

export default router;
