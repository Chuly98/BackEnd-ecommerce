import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true,
        index: true
    },
    category: {
        type: String,
        required: true,
        enum: [
            "Alimentación",
            "Transporte",
            "Vivienda",
            "Servicios",
            "Entretenimiento",
            "Salud",
            "Educación",
            "Compras",
            "Viajes",
            "Otros Gastos"
        ]
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    month: {
        type: Number,
        required: true,
        min: 1,
        max: 12
    },
    year: {
        type: Number,
        required: true,
        min: 2020
    },
    spent: {
        type: Number,
        default: 0,
        min: 0
    },
    alertThreshold: {
        type: Number,
        default: 80,
        min: 0,
        max: 100
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Índice único para evitar duplicados de categoría por mes/año
budgetSchema.index({ user: 1, category: 1, month: 1, year: 1 }, { unique: true });

const Budget = mongoose.model("budgets", budgetSchema);

export default Budget;
