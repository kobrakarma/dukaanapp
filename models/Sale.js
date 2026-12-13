import mongoose from "mongoose"


const SaleItemSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product is required"],
        },
        name: {
            type: String,
            trim: true,
        },
        qty: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [1, "Quantity must be at least 1"],
        },
        price: {
            type: Number,
            required: [true, "Sale price is required"],
            min: [0, "Price cannot be negative"],
        },
    },
    { _id: false }
)

const SaleSchema = new mongoose.Schema(
    {
        saleNo: {
            type: String,
            required: [true, "Sale number is required"],
            unique: true,
            trim: true,
        },
        customer: {
            type: String,
            trim: true,
            default: "",
        },
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            default: null,
        },
        items: {
            type: [SaleItemSchema],
            validate: {
                validator: (value) => Array.isArray(value) && value.length > 0,
                message: "At least one sale item is required",
            },
        },
        total: {
            type: Number,
            required: [true, "Total amount is required"],
            min: [0, "Total cannot be negative"],
        },
        paymentStatus: {
            type: String,
            enum: ["paid", "unpaid", "partial"],
            default: "paid",
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
        note: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
)

export default mongoose.models.Sale || mongoose.model("Sale", SaleSchema)
