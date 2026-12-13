import mongoose from "mongoose"


const SupplierSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Supplier name is required"],
            trim: true,
        },
        phone: {
            type: String,
            required: [true, "Supplier phone is required"],
            trim: true,
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },
        address: {
            type: String,
            trim: true,
            default: "",
        },
        initialBalance: {
            type: Number,
            required: [true, "Supplier initial balance is required"],
            default: 0,
        },
        note: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
    },
    {
        timestamps: true,
    }
)

export default mongoose.models.Supplier ||
    mongoose.model("Supplier", SupplierSchema)
