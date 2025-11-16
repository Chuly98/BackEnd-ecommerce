import Account from "../dao/model/Account.js";

// Obtener cuentas del usuario
export const getAccounts = async (req, res) => {
    try {
        const userId = req.session.userId;

        const accounts = await Account.find({
            user: userId,
            isDeleted: false
        }).sort({ createdAt: -1 });

        res.json({ success: true, data: accounts });
    } catch (error) {
        console.error("Error getting accounts:", error);
        res.status(500).json({ success: false, message: "Error al obtener cuentas" });
    }
};

// Crear nueva cuenta
export const createAccount = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { name, type, balance, currency, color, icon } = req.body;

        if (!name || !type) {
            return res.status(400).json({ 
                success: false, 
                message: "Nombre y tipo son requeridos" 
            });
        }

        const account = new Account({
            user: userId,
            name,
            type,
            balance: balance ? parseFloat(balance) : 0,
            currency: currency || "USD",
            color: color || "#3b82f6",
            icon: icon || "💳"
        });

        await account.save();

        res.status(201).json({ success: true, data: account });
    } catch (error) {
        console.error("Error creating account:", error);
        res.status(500).json({ success: false, message: "Error al crear cuenta" });
    }
};

// Actualizar cuenta
export const updateAccount = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;
        const { name, type, balance, currency, color, icon, isActive } = req.body;

        const account = await Account.findOne({ _id: id, user: userId, isDeleted: false });
        
        if (!account) {
            return res.status(404).json({ success: false, message: "Cuenta no encontrada" });
        }

        if (name) account.name = name;
        if (type) account.type = type;
        if (balance !== undefined) account.balance = parseFloat(balance);
        if (currency) account.currency = currency;
        if (color) account.color = color;
        if (icon) account.icon = icon;
        if (isActive !== undefined) account.isActive = isActive;

        await account.save();

        res.json({ success: true, data: account });
    } catch (error) {
        console.error("Error updating account:", error);
        res.status(500).json({ success: false, message: "Error al actualizar cuenta" });
    }
};

// Eliminar cuenta (soft delete)
export const deleteAccount = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;

        const account = await Account.findOne({ _id: id, user: userId, isDeleted: false });
        
        if (!account) {
            return res.status(404).json({ success: false, message: "Cuenta no encontrada" });
        }

        account.isDeleted = true;
        await account.save();

        res.json({ success: true, message: "Cuenta eliminada" });
    } catch (error) {
        console.error("Error deleting account:", error);
        res.status(500).json({ success: false, message: "Error al eliminar cuenta" });
    }
};

// Obtener balance total
export const getTotalBalance = async (req, res) => {
    try {
        const userId = req.session.userId;

        const accounts = await Account.find({
            user: userId,
            isDeleted: false,
            isActive: true
        });

        const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);

        res.json({ 
            success: true, 
            data: { 
                totalBalance,
                accounts: accounts.length
            } 
        });
    } catch (error) {
        console.error("Error getting total balance:", error);
        res.status(500).json({ success: false, message: "Error al obtener balance total" });
    }
};
