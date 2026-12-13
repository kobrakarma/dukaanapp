import mongoose from "mongoose"


const PurchaseItemSchema = new mongoose.Schema(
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
            required: [true, "Purchase price is required"],
            min: [0, "Price cannot be negative"],
        },
    },
    { _id: false }
)

const PurchaseSchema = new mongoose.Schema(
    {
        purchaseNo: {
            type: String,
            required: [true, "Purchase number is required"],
            unique: true,
            trim: true,
        },
        supplier: {
            type: String,
            trim: true,
            default: "",
        },
        items: {
            type: [PurchaseItemSchema],
            validate: {
                validator: (value) => Array.isArray(value) && value.length > 0,
                message: "At least one purchase item is required",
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
            default: "unpaid",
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

export default mongoose.models.Purchase ||
    mongoose.model("Purchase", PurchaseSchema)
