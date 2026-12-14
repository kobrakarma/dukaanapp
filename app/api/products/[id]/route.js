import { NextResponse } from "next/server";
import Product from "@/models/Product";
import dbConnection from "@/lib/db";
import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  parseStockInput,
} from "@/lib/stock";

export async function GET(request, { params }) {
  try {
    await dbConnection();
    const { id } = await params;
    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await dbConnection();
    const { id } = await params;
    const body = await request.json();
    const {
      sku,
      name,
      price,
      quantity,
      lowStockThreshold,
      details,
      images,
      cid,
      status,
    } = body;

    const updateData = {};
    if (sku !== undefined) updateData.sku = sku;
    if (name !== undefined) updateData.name = name;
    if (price !== undefined) updateData.price = price;
    if (quantity !== undefined) {
      updateData.quantity = parseStockInput(quantity, 0);
    }
    if (lowStockThreshold !== undefined) {
      updateData.lowStockThreshold = parseStockInput(
        lowStockThreshold,
        DEFAULT_LOW_STOCK_THRESHOLD,
      );
    }
    if (details !== undefined) updateData.details = details;
    if (images !== undefined) updateData.images = images;
    if (cid !== undefined) updateData.cid = cid;
    if (status !== undefined) updateData.status = status;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true },
    );

    if (!updatedProduct) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, data: updatedProduct },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnection();
    const { id } = await params;

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, data: deletedProduct, message: "Product deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}
