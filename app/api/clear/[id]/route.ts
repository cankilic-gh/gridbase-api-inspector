import { NextRequest, NextResponse } from "next/server";
import { clearRequests } from "@/lib/store";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: endpointId } = await params;
  clearRequests(endpointId);
  return NextResponse.json({ success: true });
}
