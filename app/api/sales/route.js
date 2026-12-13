import { NextResponse } from "next/server";
import Sale from "@/models/Sale";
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
    const sales = await Sale.find()
      .sort({ createdAt: -1 })
      .populate("items.productId", "sku name")
      .populate("customerId", "name phone");
    return NextResponse.json({ success: true, data: sales }, { status: 200 });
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

    const newSale = await Sale.create({
      saleNo: body.saleNo || `SAL-${Date.now()}`,
      customer: body.customer,
      customerId: body.customerId || null,
      items,
      total:
        body.total !== undefined && body.total !== ""
          ? Number(body.total)
          : computeTotal(items),
      paymentStatus: body.paymentStatus || "paid",
      status: body.status || "active",
      note: body.note,
    });

    return NextResponse.json({ success: true, data: newSale }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}
