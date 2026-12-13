import { NextResponse } from "next/server";
import Supplier from "@/models/Supplier";
import dbConnection from "@/lib/db";

export async function GET() {
  try {
    await dbConnection();
    const suppliers = await Supplier.find().sort({ createdAt: -1 });
    return NextResponse.json(
      { success: true, data: suppliers },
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
    const newSupplier = await Supplier.create({
      name: body.name,
      phone: body.phone,
      email: body.email,
      address: body.address,
      initialBalance:
        body.initialBalance !== undefined && body.initialBalance !== ""
          ? Number(body.initialBalance)
          : 0,
      note: body.note,
      status: body.status || "active",
    });
    return NextResponse.json(
      { success: true, data: newSupplier },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}
