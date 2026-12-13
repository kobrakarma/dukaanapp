import { NextResponse } from "next/server";
import Purchase from "@/models/Purchase";
import dbConnection from "@/lib/db";

function normalizeItems(items) {
  return (items || []).map((item) => ({
    productId: item.productId,
    name: item.name || "",
    qty: Number(item.qty),
    price: Number(item.price),
  }));
}

function computeTotal(items) {
  return items.reduce((sum, item) => sum + item.qty * item.price, 0);
}

export async function GET() {
  try {
    await dbConnection();
    const purchases = await Purchase.find()
      .sort({ createdAt: -1 })
      .populate("items.productId", "sku name");
    return NextResponse.json(
      { success: true, data: purchases },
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
    const items = normalizeItems(body.items);

    const newPurchase = await Purchase.create({
      purchaseNo: body.purchaseNo || `PUR-${Date.now()}`,
      supplier: body.supplier,
      items,
      total:
        body.total !== undefined && body.total !== ""
          ? Number(body.total)
          : computeTotal(items),
      paymentStatus: body.paymentStatus || "unpaid",
      status: body.status || "active",
      note: body.note,
    });

    return NextResponse.json(
      { success: true, data: newPurchase },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}
