import mongoose from "mongoose";

const accountSchema = new mongoose.Schema({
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
    type: {
        type: String,
        enum: ["bank", "cash", "credit", "savings", "investment"],
        required: true
    },
    balance: {
        type: Number,
        default: 0
    },
    currency: {
        type: String,
        default: "USD",
        maxlength: 3
    },
    color: {
        type: String,
        default: "#3b82f6"
    },
    icon: {
        type: String,
        default: "💳"
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

const Account = mongoose.model("accounts", accountSchema);

export default Account;
