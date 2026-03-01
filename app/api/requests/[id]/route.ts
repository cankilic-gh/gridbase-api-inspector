import { NextRequest, NextResponse } from "next/server";
import { getRequests } from "@/lib/store";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: endpointId } = await params;
  const since = req.nextUrl.searchParams.get("since") || undefined;
  const requests = getRequests(endpointId, since);

  return NextResponse.json(requests, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    },
  });
}
