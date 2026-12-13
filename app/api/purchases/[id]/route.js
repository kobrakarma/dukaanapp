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

export async function GET(request, { params }) {
  try {
    await dbConnection();
    const { id } = await params;
    const purchase = await Purchase.findById(id).populate(
      "items.productId",
      "sku name",
    );

    if (!purchase) {
      return NextResponse.json(
        { success: false, error: "Purchase not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: purchase });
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
    const { purchaseNo, supplier, items, total, paymentStatus, status, note } =
      body;

    const updateData = {};
    if (purchaseNo !== undefined) updateData.purchaseNo = purchaseNo;
    if (supplier !== undefined) updateData.supplier = supplier;
    if (items !== undefined) {
      const normalized = normalizeItems(items);
      updateData.items = normalized;
      updateData.total =
        total !== undefined && total !== ""
          ? Number(total)
          : normalized.reduce(
              (sum, item) => sum + item.qty * item.price,
              0,
            );
    } else if (total !== undefined) {
      updateData.total = Number(total);
    }
    if (paymentStatus !== undefined) updateData.paymentStatus = paymentStatus;
    if (status !== undefined) updateData.status = status;
    if (note !== undefined) updateData.note = note;

    const updatedPurchase = await Purchase.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedPurchase) {
      return NextResponse.json(
        { success: false, error: "Purchase not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, data: updatedPurchase },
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

    const deletedPurchase = await Purchase.findByIdAndDelete(id);

    if (!deletedPurchase) {
      return NextResponse.json(
        { success: false, error: "Purchase not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: deletedPurchase,
        message: "Purchase deleted successfully",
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
