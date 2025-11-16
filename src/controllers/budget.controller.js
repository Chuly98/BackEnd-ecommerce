import Budget from "../dao/model/Budget.js";

// Obtener presupuestos del usuario
export const getBudgets = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { month, year } = req.query;

        const now = new Date();
        const filterMonth = month ? parseInt(month) : now.getMonth() + 1;
        const filterYear = year ? parseInt(year) : now.getFullYear();

        const budgets = await Budget.find({
            user: userId,
            month: filterMonth,
            year: filterYear,
            isActive: true
        }).sort({ category: 1 });

        res.json({ success: true, data: budgets });
    } catch (error) {
        console.error("Error getting budgets:", error);
        res.status(500).json({ success: false, message: "Error al obtener presupuestos" });
    }
};

// Crear o actualizar presupuesto
export const createOrUpdateBudget = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { category, amount, month, year, alertThreshold } = req.body;

        if (!category || !amount || !month || !year) {
            return res.status(400).json({ 
                success: false, 
                message: "Categoría, monto, mes y año son requeridos" 
            });
        }

        const budget = await Budget.findOneAndUpdate(
            { user: userId, category, month: parseInt(month), year: parseInt(year) },
            {
                amount: parseFloat(amount),
                alertThreshold: alertThreshold || 80,
                isActive: true
            },
            { upsert: true, new: true }
        );

        res.json({ success: true, data: budget });
    } catch (error) {
        console.error("Error creating/updating budget:", error);
        res.status(500).json({ success: false, message: "Error al guardar presupuesto" });
    }
};

// Eliminar presupuesto
export const deleteBudget = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;

        const budget = await Budget.findOneAndUpdate(
            { _id: id, user: userId },
            { isActive: false },
            { new: true }
        );

        if (!budget) {
            return res.status(404).json({ success: false, message: "Presupuesto no encontrado" });
        }

        res.json({ success: true, message: "Presupuesto eliminado" });
    } catch (error) {
        console.error("Error deleting budget:", error);
        res.status(500).json({ success: false, message: "Error al eliminar presupuesto" });
    }
};

// Obtener alertas de presupuestos excedidos
export const getBudgetAlerts = async (req, res) => {
    try {
        const userId = req.session.userId;
        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        const budgets = await Budget.find({
            user: userId,
            month: currentMonth,
            year: currentYear,
            isActive: true
        });

        const alerts = budgets
            .filter(budget => {
                const percentage = (budget.spent / budget.amount) * 100;
                return percentage >= budget.alertThreshold;
            })
            .map(budget => ({
                category: budget.category,
                amount: budget.amount,
                spent: budget.spent,
                percentage: ((budget.spent / budget.amount) * 100).toFixed(1),
                exceeded: budget.spent > budget.amount
            }));

        res.json({ success: true, data: alerts });
    } catch (error) {
        console.error("Error getting budget alerts:", error);
        res.status(500).json({ success: false, message: "Error al obtener alertas" });
    }
};
