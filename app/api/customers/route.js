import { NextResponse } from "next/server";
import Customer from "@/models/Customer";
import dbConnection from "@/lib/db";

export async function GET() {
  try {
    await dbConnection();
    const customers = await Customer.find().sort({ createdAt: -1 });
    return NextResponse.json(
      { success: true, data: customers },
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
    const newCustomer = await Customer.create({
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
      { success: true, data: newCustomer },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}
