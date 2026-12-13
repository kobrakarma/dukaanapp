import { NextResponse } from "next/server";
import Supplier from "@/models/Supplier";
import dbConnection from "@/lib/db";

export async function GET(request, { params }) {
  try {
    await dbConnection();
    const { id } = await params;
    const supplier = await Supplier.findById(id);

    if (!supplier) {
      return NextResponse.json(
        { success: false, error: "Supplier not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: supplier });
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
    const { name, phone, email, address, initialBalance, note, status } = body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (email !== undefined) updateData.email = email;
    if (address !== undefined) updateData.address = address;
    if (initialBalance !== undefined)
      updateData.initialBalance = Number(initialBalance);
    if (note !== undefined) updateData.note = note;
    if (status !== undefined) updateData.status = status;

    const updatedSupplier = await Supplier.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedSupplier) {
      return NextResponse.json(
        { success: false, error: "Supplier not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, data: updatedSupplier },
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

    const deletedSupplier = await Supplier.findByIdAndDelete(id);

    if (!deletedSupplier) {
      return NextResponse.json(
        { success: false, error: "Supplier not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: deletedSupplier,
        message: "Supplier deleted successfully",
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
