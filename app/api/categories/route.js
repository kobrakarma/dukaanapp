import { NextResponse } from "next/server";
import Category from "@/models/Category";
import dbConnection from "@/lib/db";

export async function GET() {
  try {
    await dbConnection();
    const categories = await Category.find({}).sort({ id: 1 });
    return NextResponse.json(
      { success: true, data: categories },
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
    const newCategory = await Category.create({
      id: body.id,
      name: body.name,
      status: body.status || "active",
    });
    return NextResponse.json(
      { success: true, data: newCategory },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }
}
