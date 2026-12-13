import mongoose from "mongoose"


const CustomerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true,
        },
        phone: {
            type: String,
            required: [true, "Customer phone is required"],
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
            required: [true, "Customer initial balance is required"],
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

export default mongoose.models.Customer ||
    mongoose.model("Customer", CustomerSchema)
