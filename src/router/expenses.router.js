import { Router } from 'express';
import { downloadExpensesExcel, generateExpensesFile } from '../controllers/expenses.controller.js';

const router = Router();

/**
 * @route GET /api/expenses/download
 * @description Descarga la planilla de gastos personales en formato Excel
 * @access Public
 */
router.get('/download', downloadExpensesExcel);

/**
 * @route GET /api/expenses/generate
 * @description Genera la planilla de gastos personales y la guarda en el servidor
 * @access Public
 */
router.get('/generate', generateExpensesFile);

export default router;
