import { NextResponse } from "next/server";
import Sale from "@/models/Sale";
import dbConnection from "@/lib/db";
import {
  applyStockChanges,
  assertValidSaleItems,
  decreaseStock,
  increaseStock,
} from "@/lib/salesStock";

function normalizeItems(items) {
  return (items || []).map((item) => ({
    productId: item.productId,
    name: item.name || "",
    qty: Number(item.qty),
    price: Number(item.price),
  }));
}

export async function GET(request, { params }) {
  try {
    await dbConnection();
    const { id } = await params;
    const sale = await Sale.findById(id)
      .populate("items.productId", "sku name")
      .populate("customerId", "name phone");

    if (!sale) {
      return NextResponse.json(
        { success: false, error: "Sale not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: sale });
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
    const { saleNo, customer, customerId, items, total, paymentStatus, status, note } =
      body;

    const existingSale = await Sale.findById(id);
    if (!existingSale) {
      return NextResponse.json(
        { success: false, error: "Sale not found" },
        { status: 404 },
      );
    }

    const updateData = {};
    if (saleNo !== undefined) updateData.saleNo = saleNo;
    if (customer !== undefined) updateData.customer = customer;
    if (customerId !== undefined) updateData.customerId = customerId || null;
    if (items !== undefined) {
      const normalized = normalizeItems(items);
      assertValidSaleItems(normalized);
      updateData.items = normalized;
      updateData.total =
        total !== undefined && total !== ""
          ? Number(total)
          : normalized.reduce((sum, item) => sum + item.qty * item.price, 0);
    } else if (total !== undefined) {
      updateData.total = Number(total);
    }
    if (paymentStatus !== undefined) updateData.paymentStatus = paymentStatus;
    if (status !== undefined) updateData.status = status;
    if (note !== undefined) updateData.note = note;

    const previousItems = existingSale.items || [];
    const nextItems = updateData.items || previousItems;

    await applyStockChanges(previousItems, nextItems);

    let updatedSale;
    try {
      updatedSale = await Sale.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });
    } catch (error) {
      await applyStockChanges(nextItems, previousItems).catch(() => {});
      throw error;
    }

    return NextResponse.json(
      { success: true, data: updatedSale },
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

    const sale = await Sale.findById(id);
    if (!sale) {
      return NextResponse.json(
        { success: false, error: "Sale not found" },
        { status: 404 },
      );
    }

    const items = sale.items || [];
    await increaseStock(items);

    let deletedSale;
    try {
      deletedSale = await Sale.findByIdAndDelete(id);
    } catch (error) {
      await decreaseStock(items).catch(() => {});
      throw error;
    }

    return NextResponse.json(
      {
        success: true,
        data: deletedSale,
        message: "Sale deleted successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}
