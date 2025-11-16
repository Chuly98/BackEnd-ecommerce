import FinancialGoal from "../dao/model/FinancialGoal.js";

// Obtener metas del usuario
export const getGoals = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { status } = req.query;

        const filter = { user: userId, isDeleted: false };
        if (status) filter.status = status;

        const goals = await FinancialGoal.find(filter).sort({ targetDate: 1 });

        res.json({ success: true, data: goals });
    } catch (error) {
        console.error("Error getting goals:", error);
        res.status(500).json({ success: false, message: "Error al obtener metas" });
    }
};

// Crear nueva meta
export const createGoal = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { name, description, targetAmount, targetDate, category } = req.body;

        if (!name || !targetAmount || !targetDate) {
            return res.status(400).json({ 
                success: false, 
                message: "Nombre, monto objetivo y fecha son requeridos" 
            });
        }

        const goal = new FinancialGoal({
            user: userId,
            name,
            description,
            targetAmount: parseFloat(targetAmount),
            targetDate: new Date(targetDate),
            category: category || "Ahorro",
            currentAmount: 0
        });

        await goal.save();

        res.status(201).json({ success: true, data: goal });
    } catch (error) {
        console.error("Error creating goal:", error);
        res.status(500).json({ success: false, message: "Error al crear meta" });
    }
};

// Actualizar meta
export const updateGoal = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;
        const { name, description, targetAmount, currentAmount, targetDate, category, status } = req.body;

        const goal = await FinancialGoal.findOne({ _id: id, user: userId, isDeleted: false });
        
        if (!goal) {
            return res.status(404).json({ success: false, message: "Meta no encontrada" });
        }

        if (name) goal.name = name;
        if (description !== undefined) goal.description = description;
        if (targetAmount) goal.targetAmount = parseFloat(targetAmount);
        if (currentAmount !== undefined) goal.currentAmount = parseFloat(currentAmount);
        if (targetDate) goal.targetDate = new Date(targetDate);
        if (category) goal.category = category;
        if (status) goal.status = status;

        // Auto-completar si se alcanza el objetivo
        if (goal.currentAmount >= goal.targetAmount && goal.status === "active") {
            goal.status = "completed";
        }

        await goal.save();

        res.json({ success: true, data: goal });
    } catch (error) {
        console.error("Error updating goal:", error);
        res.status(500).json({ success: false, message: "Error al actualizar meta" });
    }
};

// Agregar progreso a una meta
export const addProgressToGoal = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ 
                success: false, 
                message: "El monto debe ser mayor a 0" 
            });
        }

        const goal = await FinancialGoal.findOne({ _id: id, user: userId, isDeleted: false });
        
        if (!goal) {
            return res.status(404).json({ success: false, message: "Meta no encontrada" });
        }

        goal.currentAmount += parseFloat(amount);

        // Auto-completar si se alcanza el objetivo
        if (goal.currentAmount >= goal.targetAmount && goal.status === "active") {
            goal.status = "completed";
        }

        await goal.save();

        res.json({ success: true, data: goal });
    } catch (error) {
        console.error("Error adding progress to goal:", error);
        res.status(500).json({ success: false, message: "Error al agregar progreso" });
    }
};

// Eliminar meta (soft delete)
export const deleteGoal = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;

        const goal = await FinancialGoal.findOne({ _id: id, user: userId, isDeleted: false });
        
        if (!goal) {
            return res.status(404).json({ success: false, message: "Meta no encontrada" });
        }

        goal.isDeleted = true;
        await goal.save();

        res.json({ success: true, message: "Meta eliminada" });
    } catch (error) {
        console.error("Error deleting goal:", error);
        res.status(500).json({ success: false, message: "Error al eliminar meta" });
    }
};
