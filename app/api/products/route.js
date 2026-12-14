import { NextResponse } from "next/server";
import Product from "@/models/Product";
import dbConnection from "@/lib/db";
import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  parseStockInput,
} from "@/lib/stock";

export async function GET() {
  try {
    await dbConnection();
    const products = await Product.find();
    return NextResponse.json(
      { success: true, data: products },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    await dbConnection();
    const body = await request.json();
    const newProduct = await Product.create({
      sku: body.sku,
      name: body.name,
      price: body.price,
      quantity: parseStockInput(body.quantity, 0),
      lowStockThreshold: parseStockInput(
        body.lowStockThreshold,
        DEFAULT_LOW_STOCK_THRESHOLD,
      ),
      details: body.details,
      images: body.images,
      cid: body.cid,
      status: body.status || "active",
    });
    return NextResponse.json(
      { success: true, data: newProduct },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}

export async function PUT(request) {
  try {
    await dbConnection();
    const body = await request.json();
    const {
      id,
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

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Product ID is required" },
        { status: 400 },
      );
    }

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

export async function DELETE(request) {
  try {
    await dbConnection();
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Product ID is required" },
        { status: 400 },
      );
    }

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
