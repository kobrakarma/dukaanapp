import mongoose from "mongoose"
import { DEFAULT_LOW_STOCK_THRESHOLD } from "../lib/stock"


const ProductSchema = new mongoose.Schema({
    sku:{
        type: String,
        required: [true,"Product SKU is required"],
        unique: true,
        trim: true
    },
    name:{
        type: String,
        required: [true,"Product Name is required"],
        trim: true
    },
    price:{
        type: Number,
        required: [true,"Product Price is required"]
    },
    quantity:{
        type: Number,
        default: 0,
        min: [0, "Quantity cannot be negative"],
        validate: {
          validator: Number.isInteger,
          message: "Quantity must be a whole number",
        },
    },
    lowStockThreshold:{
        type: Number,
        default: DEFAULT_LOW_STOCK_THRESHOLD,
        min: [0, "Low stock threshold cannot be negative"],
        validate: {
          validator: Number.isInteger,
          message: "Low stock threshold must be a whole number",
        },
    },
    details:{
        type: String
    },
    images:{
        type: [String],
        default: []
    },
    cid:{
        type:String,
        required: [true,"Product Category is required"]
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

// Next.js dev keeps modules warm. Recompile the model so newly added schema
// paths (quantity / lowStockThreshold) are not silently stripped by Mongoose.
if (mongoose.models.Product) {
  mongoose.deleteModel("Product")
}

export default mongoose.model("Product", ProductSchema)
