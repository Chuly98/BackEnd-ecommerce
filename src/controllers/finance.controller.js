import Transaction from "../dao/model/Transaction.js";
import Budget from "../dao/model/Budget.js";
import Account from "../dao/model/Account.js";

// Obtener todas las transacciones del usuario
export const getTransactions = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { type, category, startDate, endDate, limit = 50 } = req.query;

        const filter = { user: userId, isDeleted: false };

        if (type) filter.type = type;
        if (category) filter.category = category;
        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }

        const transactions = await Transaction.find(filter)
            .populate("account", "name type")
            .sort({ date: -1 })
            .limit(parseInt(limit));

        res.json({ success: true, data: transactions });
    } catch (error) {
        console.error("Error getting transactions:", error);
        res.status(500).json({ success: false, message: "Error al obtener transacciones" });
    }
};

// Crear nueva transacción
export const createTransaction = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { type, amount, category, description, date, account } = req.body;

        if (!type || !amount || !category || !description) {
            return res.status(400).json({ 
                success: false, 
                message: "Todos los campos son requeridos" 
            });
        }

        const transaction = new Transaction({
            user: userId,
            type,
            amount: parseFloat(amount),
            category,
            description,
            date: date || new Date(),
            account: account || null
        });

        await transaction.save();

        // Actualizar balance de cuenta si existe
        if (account) {
            const accountDoc = await Account.findById(account);
            if (accountDoc) {
                accountDoc.balance += type === "income" ? parseFloat(amount) : -parseFloat(amount);
                await accountDoc.save();
            }
        }

        // Actualizar presupuesto si es gasto
        if (type === "expense") {
            const transactionDate = new Date(date || new Date());
            const month = transactionDate.getMonth() + 1;
            const year = transactionDate.getFullYear();

            await Budget.findOneAndUpdate(
                { user: userId, category, month, year },
                { $inc: { spent: parseFloat(amount) } }
            );
        }

        res.status(201).json({ success: true, data: transaction });
    } catch (error) {
        console.error("Error creating transaction:", error);
        res.status(500).json({ success: false, message: "Error al crear transacción" });
    }
};

// Actualizar transacción
export const updateTransaction = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;
        const { type, amount, category, description, date, account } = req.body;

        const transaction = await Transaction.findOne({ _id: id, user: userId, isDeleted: false });
        
        if (!transaction) {
            return res.status(404).json({ success: false, message: "Transacción no encontrada" });
        }

        // Revertir cambios en cuenta anterior
        if (transaction.account) {
            const oldAccount = await Account.findById(transaction.account);
            if (oldAccount) {
                oldAccount.balance -= transaction.type === "income" ? transaction.amount : -transaction.amount;
                await oldAccount.save();
            }
        }

        // Revertir cambios en presupuesto anterior
        if (transaction.type === "expense") {
            const oldDate = new Date(transaction.date);
            await Budget.findOneAndUpdate(
                { 
                    user: userId, 
                    category: transaction.category, 
                    month: oldDate.getMonth() + 1, 
                    year: oldDate.getFullYear() 
                },
                { $inc: { spent: -transaction.amount } }
            );
        }

        // Actualizar transacción
        transaction.type = type || transaction.type;
        transaction.amount = amount ? parseFloat(amount) : transaction.amount;
        transaction.category = category || transaction.category;
        transaction.description = description || transaction.description;
        transaction.date = date || transaction.date;
        transaction.account = account !== undefined ? account : transaction.account;

        await transaction.save();

        // Aplicar cambios en nueva cuenta
        if (transaction.account) {
            const newAccount = await Account.findById(transaction.account);
            if (newAccount) {
                newAccount.balance += transaction.type === "income" ? transaction.amount : -transaction.amount;
                await newAccount.save();
            }
        }

        // Aplicar cambios en nuevo presupuesto
        if (transaction.type === "expense") {
            const newDate = new Date(transaction.date);
            await Budget.findOneAndUpdate(
                { 
                    user: userId, 
                    category: transaction.category, 
                    month: newDate.getMonth() + 1, 
                    year: newDate.getFullYear() 
                },
                { $inc: { spent: transaction.amount } }
            );
        }

        res.json({ success: true, data: transaction });
    } catch (error) {
        console.error("Error updating transaction:", error);
        res.status(500).json({ success: false, message: "Error al actualizar transacción" });
    }
};

// Eliminar transacción (soft delete)
export const deleteTransaction = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;

        const transaction = await Transaction.findOne({ _id: id, user: userId, isDeleted: false });
        
        if (!transaction) {
            return res.status(404).json({ success: false, message: "Transacción no encontrada" });
        }

        // Revertir cambios en cuenta
        if (transaction.account) {
            const account = await Account.findById(transaction.account);
            if (account) {
                account.balance -= transaction.type === "income" ? transaction.amount : -transaction.amount;
                await account.save();
            }
        }

        // Revertir cambios en presupuesto
        if (transaction.type === "expense") {
            const transactionDate = new Date(transaction.date);
            await Budget.findOneAndUpdate(
                { 
                    user: userId, 
                    category: transaction.category, 
                    month: transactionDate.getMonth() + 1, 
                    year: transactionDate.getFullYear() 
                },
                { $inc: { spent: -transaction.amount } }
            );
        }

        transaction.isDeleted = true;
        await transaction.save();

        res.json({ success: true, message: "Transacción eliminada" });
    } catch (error) {
        console.error("Error deleting transaction:", error);
        res.status(500).json({ success: false, message: "Error al eliminar transacción" });
    }
};

// Obtener estadísticas del dashboard
export const getDashboardStats = async (req, res) => {
    try {
        const userId = req.session.userId;
        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        // Fecha de inicio y fin del mes actual
        const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
        const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59);

        // Ingresos y gastos del mes actual
        const monthlyStats = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    isDeleted: false,
                    date: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            {
                $group: {
                    _id: "$type",
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const income = monthlyStats.find(s => s._id === "income")?.total || 0;
        const expenses = monthlyStats.find(s => s._id === "expense")?.total || 0;
        const balance = income - expenses;

        // Gastos por categoría del mes actual
        const expensesByCategory = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    type: "expense",
                    isDeleted: false,
                    date: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            },
            {
                $sort: { total: -1 }
            }
        ]);

        // Transacciones recientes
        const recentTransactions = await Transaction.find({
            user: userId,
            isDeleted: false
        })
        .populate("account", "name type")
        .sort({ date: -1 })
        .limit(5);

        // Presupuestos del mes actual
        const budgets = await Budget.find({
            user: userId,
            month: currentMonth,
            year: currentYear,
            isActive: true
        });

        // Tendencia de los últimos 6 meses
        const sixMonthsAgo = new Date(currentYear, currentMonth - 7, 1);
        const monthlyTrend = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    isDeleted: false,
                    date: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$date" },
                        month: { $month: "$date" },
                        type: "$type"
                    },
                    total: { $sum: "$amount" }
                }
            },
            {
                $sort: { "_id.year": 1, "_id.month": 1 }
            }
        ]);

        res.json({
            success: true,
            data: {
                currentMonth: {
                    income,
                    expenses,
                    balance
                },
                expensesByCategory,
                recentTransactions,
                budgets,
                monthlyTrend
            }
        });
    } catch (error) {
        console.error("Error getting dashboard stats:", error);
        res.status(500).json({ success: false, message: "Error al obtener estadísticas" });
    }
};
