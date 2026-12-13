export async function GET(request, { params }) {
  const { id } = await params;
  return Response.json({ id, message: `Student ${id} login route` });
}

export async function POST(request, { params }) {
  const { id } = await params;
  const body = await request.json();
  return Response.json({ id, ...body, message: "Login attempted" });
}
