import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true,
        index: true
    },
    type: {
        type: String,
        enum: ["income", "expense"],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: [
            "Salario",
            "Freelance",
            "Inversiones",
            "Otros Ingresos",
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
    description: {
        type: String,
        required: true,
        maxlength: 200
    },
    date: {
        type: Date,
        required: true,
        default: Date.now,
        index: true
    },
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "accounts",
        default: null
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Índice compuesto para consultas eficientes
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, type: 1, date: -1 });

const Transaction = mongoose.model("transactions", transactionSchema);

export default Transaction;
