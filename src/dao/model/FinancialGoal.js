import mongoose from "mongoose";

const financialGoalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        maxlength: 100
    },
    description: {
        type: String,
        maxlength: 300
    },
    targetAmount: {
        type: Number,
        required: true,
        min: 0
    },
    currentAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    targetDate: {
        type: Date,
        required: true
    },
    category: {
        type: String,
        enum: [
            "Ahorro",
            "Inversión",
            "Viaje",
            "Compra",
            "Emergencia",
            "Educación",
            "Otro"
        ],
        default: "Ahorro"
    },
    status: {
        type: String,
        enum: ["active", "completed", "cancelled"],
        default: "active"
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Virtual para calcular el progreso
financialGoalSchema.virtual("progress").get(function() {
    if (this.targetAmount === 0) return 0;
    return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

financialGoalSchema.set("toJSON", { virtuals: true });
financialGoalSchema.set("toObject", { virtuals: true });

const FinancialGoal = mongoose.model("financialgoals", financialGoalSchema);

export default FinancialGoal;
